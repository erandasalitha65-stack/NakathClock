package lk.nakath.app

import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.print.PrintAttributes
import android.print.PrintManager
import android.webkit.JavascriptInterface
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
        web.addJavascriptInterface(Bridge(), "AndroidBridge")
        setContentView(web)
        web.loadUrl("file:///android_asset/index.html")
    }

    inner class Bridge {
        @JavascriptInterface
        fun printReport(name: String) {
            runOnUiThread {
                val pm = getSystemService(PRINT_SERVICE) as PrintManager
                val attrs = PrintAttributes.Builder()
                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                    .build()
                pm.print(name, web.createPrintDocumentAdapter(name), attrs)
            }
        }
    }

    override fun onResume() {
        super.onResume()
        web.evaluateJavascript("try{renderToday()}catch(e){}", null)
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        web.evaluateJavascript("(function(){var o=document.getElementById('reportOverlay');if(o&&o.style.display==='block'){closeReport();return 1}return 0})()") { r -> if (r != "1") { if (web.canGoBack()) web.goBack() else finish() } }
    }
}
