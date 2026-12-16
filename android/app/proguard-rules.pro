# Preserve @JavascriptInterface methods for the minimal KumaAndroid auth bridge
-keepclassmembers class com.flamingkuma.app.MainActivity$KumaAuthBridge {
    @android.webkit.JavascriptInterface <methods>;
}
