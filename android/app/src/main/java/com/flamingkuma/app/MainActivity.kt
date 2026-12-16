package com.flamingkuma.app

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.browser.customtabs.CustomTabsIntent
import androidx.core.content.ContextCompat
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import org.json.JSONObject

class MainActivity : AppCompatActivity() {

    companion object {
        private const val APP_URL = "https://tktktktkdoit.github.io/flaming-kuma-merged-preview/"
        private const val ALLOWED_HOST = "tktktktkdoit.github.io"
        private const val ALLOWED_PATH_PREFIX = "/flaming-kuma-merged-preview"
        private const val ALLOWED_AUTH_URL_PREFIX =
            "https://xrzwymbhirajdusrjfxv.supabase.co/auth/v1/authorize"
        private const val CALLBACK_SCHEME = "com.flamingkuma.app"
        private const val CALLBACK_HOST = "auth-callback"
    }

    private lateinit var webView: WebView
    private lateinit var errorOverlay: LinearLayout

    private var keepSplash = true
    private var pageLoaded = false
    private var pendingAuthCallback: Pair<String, String>? = null
    private var pendingWebPermissionRequest: PermissionRequest? = null

    private val cameraPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        val req = pendingWebPermissionRequest
        pendingWebPermissionRequest = null
        if (req != null) {
            if (granted) {
                req.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE))
            } else {
                req.deny()
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        val splashScreen = installSplashScreen()
        splashScreen.setKeepOnScreenCondition { keepSplash }
        super.onCreate(savedInstanceState)

        // Safety timeout so splash never blocks indefinitely on slow/offline networks
        Handler(Looper.getMainLooper()).postDelayed({ keepSplash = false }, 2200)

        val root = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#FAF6F0"))
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        webView = createHardenedWebView()
        errorOverlay = createOfflineOverlay()

        root.addView(
            webView,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )
        root.addView(
            errorOverlay,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )
        setContentView(root)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })

        handleAuthIntent(intent)
        webView.loadUrl(APP_URL)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleAuthIntent(intent)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun createHardenedWebView(): WebView {
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
        return WebView(this).apply {
            setBackgroundColor(Color.parseColor("#FAF6F0"))
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                // WebView security hardening
                allowFileAccess = false
                allowContentAccess = false
                @Suppress("DEPRECATION")
                allowFileAccessFromFileURLs = false
                @Suppress("DEPRECATION")
                allowUniversalAccessFromFileURLs = false
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    safeBrowsingEnabled = true
                }
                mediaPlaybackRequiresUserGesture = false
                cacheMode = WebSettings.LOAD_DEFAULT
            }

            // Minimal JS bridge: strictly limited to launching Supabase Google OAuth in Custom Tabs
            addJavascriptInterface(KumaAuthBridge(), "KumaAndroid")

            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView?,
                    request: WebResourceRequest?
                ): Boolean {
                    val uri = request?.url ?: return true
                    val scheme = uri.scheme?.lowercase() ?: return true

                    // Block file://, content://, javascript:, http:// (cleartext), etc.
                    if (scheme != "https") return true

                    // Allow only our trusted app origin + path inside WebView
                    val host = uri.host?.lowercase() ?: ""
                    val path = uri.path ?: ""
                    if (host == ALLOWED_HOST && path.startsWith(ALLOWED_PATH_PREFIX)) {
                        return false
                    }

                    // Any other HTTPS link opens safely in Chrome Custom Tabs outside WebView
                    openInCustomTab(uri)
                    return true
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    pageLoaded = true
                    keepSplash = false
                    errorOverlay.visibility = View.GONE
                    flushPendingAuthCallback()
                }

                override fun onReceivedError(
                    view: WebView?,
                    request: WebResourceRequest?,
                    error: WebResourceError?
                ) {
                    super.onReceivedError(view, request, error)
                    if (request?.isForMainFrame == true) {
                        keepSplash = false
                        errorOverlay.visibility = View.VISIBLE
                    }
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onPermissionRequest(request: PermissionRequest?) {
                    if (request == null) return
                    val origin = request.origin
                    val isTrustedOrigin = origin?.scheme.equals("https", ignoreCase = true) &&
                        origin?.host.equals(ALLOWED_HOST, ignoreCase = true)
                    val wantsCamera = request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)

                    if (!isTrustedOrigin || !wantsCamera) {
                        request.deny()
                        return
                    }

                    runOnUiThread {
                        if (ContextCompat.checkSelfPermission(
                                this@MainActivity,
                                Manifest.permission.CAMERA
                            ) == PackageManager.PERMISSION_GRANTED
                        ) {
                            request.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE))
                        } else {
                            // Request CAMERA permission strictly on-demand when user initiates scan
                            pendingWebPermissionRequest?.deny()
                            pendingWebPermissionRequest = request
                            cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
                        }
                    }
                }
            }
        }
    }

    private fun createOfflineOverlay(): LinearLayout {
        return LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(64, 64, 64, 64)
            setBackgroundColor(Color.parseColor("#FAF6F0"))
            visibility = View.GONE

            val title = TextView(this@MainActivity).apply {
                text = "Flaming Kuma"
                textSize = 22f
                setTextColor(Color.parseColor("#18181B"))
                gravity = Gravity.CENTER
            }
            val msg = TextView(this@MainActivity).apply {
                text = "네트워크 연결을 확인한 뒤 다시 시도해 주세요.\nPlease check your internet connection and retry."
                textSize = 14f
                setTextColor(Color.parseColor("#57534E"))
                gravity = Gravity.CENTER
                setPadding(0, 24, 0, 40)
            }
            val retryBtn = Button(this@MainActivity).apply {
                text = "다시 시도 / Retry"
                setOnClickListener {
                    visibility = View.GONE
                    webView.loadUrl(APP_URL)
                }
            }
            addView(title)
            addView(msg)
            addView(retryBtn)
        }
    }

    private fun openInCustomTab(uri: Uri) {
        try {
            val customTabsIntent = CustomTabsIntent.Builder()
                .setShowTitle(true)
                .build()
            customTabsIntent.launchUrl(this, uri)
        } catch (_: Exception) {
            try {
                startActivity(Intent(Intent.ACTION_VIEW, uri))
            } catch (_: Exception) {
                // Ignore if no browser is available
            }
        }
    }

    private fun handleAuthIntent(intent: Intent?) {
        val data = intent?.data ?: return
        if (data.scheme != CALLBACK_SCHEME || data.host != CALLBACK_HOST) return

        val code = data.getQueryParameter("code").orEmpty()
        val error = data.getQueryParameter("error_description")
            ?: data.getQueryParameter("error")
            ?: ""

        if (code.isEmpty() && error.isEmpty()) return

        pendingAuthCallback = Pair(code, error)
        if (pageLoaded) {
            flushPendingAuthCallback()
        }
    }

    private fun flushPendingAuthCallback() {
        val cb = pendingAuthCallback ?: return
        pendingAuthCallback = null
        val jsCode = "window.__kumaHandleNativeAuthCallback && " +
            "window.__kumaHandleNativeAuthCallback(${JSONObject.quote(cb.first)}, ${JSONObject.quote(cb.second)});"
        runOnUiThread {
            webView.evaluateJavascript(jsCode, null)
        }
    }

    inner class KumaAuthBridge {
        @JavascriptInterface
        fun openAuthUrl(url: String?) {
            if (url.isNullOrBlank()) return
            // Strictly allow ONLY our Supabase OAuth authorize URL
            if (!url.startsWith(ALLOWED_AUTH_URL_PREFIX)) return
            val uri = Uri.parse(url)
            runOnUiThread {
                openInCustomTab(uri)
            }
        }
    }

    override fun onDestroy() {
        pendingWebPermissionRequest?.deny()
        pendingWebPermissionRequest = null
        webView.destroy()
        super.onDestroy()
    }
}
