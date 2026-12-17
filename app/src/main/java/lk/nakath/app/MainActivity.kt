package lk.nakath.app

import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.webkit.WebView
import android.webkit.WebViewClient

class MainActivity : Activity() {
    private lateinit var web: WebView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.parseColor("#12101c")
        window.navigationBarColor = Color.parseColor("#0d0b15")
        web = WebView(this)
        web.setBackgroundColor(Color.parseColor("#12101c"))
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true   // saves birth details on the phone
        web.webViewClient = WebViewClient()
        setContentView(web)
        web.loadUrl("file:///android_asset/index.html")
    }

    override fun onResume() {
        super.onResume()
        web.evaluateJavascript("try{renderToday()}catch(e){}", null)
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (web.canGoBack()) web.goBack() else super.onBackPressed()
    }
}
