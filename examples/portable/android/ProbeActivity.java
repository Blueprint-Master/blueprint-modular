package org.blueprint.modular.probe;

import android.app.Activity;
import android.os.Bundle;
import android.util.Log;
import android.webkit.*;

public class ProbeActivity extends Activity {
    private WebView page;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        page = new WebView(this);
        page.getSettings().setJavaScriptEnabled(true);
        page.getSettings().setAllowFileAccess(false);
        page.getSettings().setAllowContentAccess(false);
        page.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                return true;
            }
        });
        page.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage line) {
                if (line.message().startsWith("MODULAR_QA ") ||
                    line.messageLevel()==ConsoleMessage.MessageLevel.ERROR)
                    Log.i("ModularTest",line.message());
                return true;
            }
        });
        setContentView(page);
        page.loadUrl("file:///android_asset/index.html" +
            (getIntent().getBooleanExtra("check",false) ? "?check=1" : ""));
    }

    @Override protected void onDestroy() {
        page.destroy();
        super.onDestroy();
    }
}
