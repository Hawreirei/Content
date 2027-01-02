package id.kuislive.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

/** Menampilkan game dari situsnya satu layar penuh. Suaranya diputar oleh aplikasi ini sendiri, bukan oleh browser. */
public class MainActivity extends Activity {
  static final String SITUS = "https://live-math.arifhariri2.workers.dev/";
  private WebView web;
  private Suara suara;
  private boolean diminta;
  private long kembali;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
    try { suara = new Suara(getAssets()); } catch (java.io.IOException e) { suara = null; }
    web = new WebView(this);
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setTextZoom(100); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false);
    web.setBackgroundColor(0xFF8FD3F0); web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.addJavascriptInterface(new Jembatan(), "HP");
    web.setWebViewClient(new WebViewClient() {
      // Hanya situs game yang dibuka di sini. Tautan lain dibuka di browser.
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (milikGame(r.getUrl())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (RuntimeException e) { /* tidak ada aplikasi yang cocok */ }
        return true;
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (r.isForMainFrame()) v.loadDataWithBaseURL(null, "<body style='font:20px sans-serif;text-align:center;padding:40vh 24px;background:#8FD3F0'>Tidak ada internet.<br><br><a href='" + SITUS + "'>Coba lagi</a>", "text/html", "utf-8", null);
      }
    });
    setContentView(web); penuh(); web.loadUrl(alamat(getIntent()));
  }

  static boolean milikGame(Uri u) { return "https".equals(u.getScheme()) && Uri.parse(SITUS).getHost().equals(u.getHost()); }

  static String alamat(Intent i) {
    Uri u = i == null ? null : i.getData(); String k = u != null && "kuislive".equals(u.getScheme()) ? u.getLastPathSegment() : null;
    return k != null && k.matches("[\\w-]{1,64}") ? SITUS + "?t=" + System.currentTimeMillis() + "#host-" + k : SITUS;
  }

  private void penuh() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override public void onWindowFocusChanged(boolean ada) { super.onWindowFocusChanged(ada); if (ada) penuh(); }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (i.getData() != null) web.loadUrl(alamat(i)); }
  @Override protected void onStart() { super.onStart(); if (diminta && suara != null) suara.mulai(); }
  @Override protected void onStop() { if (suara != null) suara.berhenti(); super.onStop(); }
  @Override protected void onDestroy() { if (suara != null) suara.berhenti(); web.destroy(); super.onDestroy(); }

  // Sekali tekan tidak langsung menutup game di tengah live.
  @Override public void onBackPressed() {
    long kini = System.currentTimeMillis(); if (kini - kembali < 2000) { super.onBackPressed(); return; }
    kembali = kini; Toast.makeText(this, "Tekan sekali lagi untuk keluar", Toast.LENGTH_SHORT).show();
  }

  /** Dipanggil dari app/suara.js sebagai HP.… */
  final class Jembatan {
    @JavascriptInterface public void mulai() { runOnUiThread(() -> { diminta = true; if (suara != null) suara.mulai(); }); }
    @JavascriptInterface public void musik(float keras) { if (suara != null) suara.keras(keras); }
    @JavascriptInterface public void putar(String nama, float redam) { if (suara != null) suara.putar(nama, redam); }
    /** Suara baru dari situs: PCM 16 bit, mono, 32 kHz, dalam base64. Suara tambahan tidak memerlukan pemasangan ulang. */
    @JavascriptInterface public void muat(String nama, String pcm) { if (suara != null) suara.muat(nama, android.util.Base64.decode(pcm, android.util.Base64.DEFAULT)); }
    @JavascriptInterface public void jalur(String j) { runOnUiThread(() -> { if (suara != null) suara.jalur(j); }); }
  }
}
