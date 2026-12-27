package et.lalosolutions.addisbus;

import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.location.LocationManager;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.util.*;

/** The page, shown from the files inside the app. It needs no internet. */
public class MainActivity extends Activity {
  // a name that Google keeps free for files inside apps; nothing is ever fetched from it
  private static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/";
  private static final Map<String, String> TYPES = new HashMap<>();
  static { String[] t = { "html", "text/html", "js", "text/javascript", "css", "text/css", "svg", "image/svg+xml", "png", "image/png", "woff2", "font/woff2" }; for (int i = 0; i < t.length; i += 2) TYPES.put(t[i], t[i + 1]); }
  private static final int ASK_RIDE = 1, ASK_PAGE = 2;
  private static long crashed = -60000; private WebView web; private String wanted; private GeolocationPermissions.Callback page; private String pageOrigin;

  @Override protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    FrameLayout box = new FrameLayout(this); web = new WebView(this); web.setBackgroundColor(getColor(R.color.ground)); box.setBackgroundColor(getColor(R.color.ground)); box.addView(web); setContentView(box);
    if (Build.VERSION.SDK_INT >= 30) {
      getWindow().setDecorFitsSystemWindows(false);
      box.setOnApplyWindowInsetsListener((v, w) -> { Insets i = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(i.left, i.top, i.right, i.bottom); return WindowInsets.CONSUMED; });
    }
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setGeolocationEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
    web.addJavascriptInterface(new Bridge(), "AddisApp");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return HOST.equals(r.getUrl().getHost()) ? file(r.getUrl().getPath()) : null; }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (HOST.equals(r.getUrl().getHost())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { /* no app for it */ }
        return true;
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { long now = SystemClock.elapsedRealtime(); if (now - crashed < 60000) finish(); else { crashed = now; recreate(); } return true; }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback c) {
        if (allowed()) { c.invoke(origin, true, false); return; }
        page = c; pageOrigin = origin; requestPermissions(places(), ASK_PAGE);
      }
    });
    String at = saved == null ? null : saved.getString("at"); web.loadUrl(at != null && at.startsWith(HOME) ? at : HOME + "index.html");
  }
  private WebResourceResponse file(String path) {
    String name = path == null || path.equals("/") ? "index.html" : path.substring(1);
    try { String t = TYPES.get(name.substring(name.lastIndexOf('.') + 1)); return new WebResourceResponse(t == null ? "application/octet-stream" : t, t != null && (t.startsWith("text") || t.endsWith("xml")) ? "utf-8" : null, getAssets().open(name)); }
    catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", new HashMap<>(), new ByteArrayInputStream(new byte[0])); }
  }

  private static String[] places() { return new String[] { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION }; }
  private boolean has(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }
  private boolean allowed() { return has(Manifest.permission.ACCESS_FINE_LOCATION) || has(Manifest.permission.ACCESS_COARSE_LOCATION); }
  private void page(String js) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); }); }
  private void show() { org.json.JSONObject s = RideService.state; if (s != null) page("onWatch(" + s + ")"); }

  /** what the page may ask of the phone (alarm.js) */
  private final class Bridge {
    @JavascriptInterface public String watch(String job) {
      runOnUiThread(() -> {
        wanted = job; List<String> ask = new ArrayList<>();
        // the exact position is needed to tell one stop from the next
        if (!has(Manifest.permission.ACCESS_FINE_LOCATION)) ask.addAll(Arrays.asList(places()));
        if (Build.VERSION.SDK_INT >= 33 && !has(Manifest.permission.POST_NOTIFICATIONS)) ask.add(Manifest.permission.POST_NOTIFICATIONS);
        if (ask.isEmpty()) ride(); else requestPermissions(ask.toArray(new String[0]), ASK_RIDE);
      });
      return "";
    }
    @JavascriptInterface public void stop() { runOnUiThread(() -> stopService(new Intent(MainActivity.this, RideService.class))); }
    @JavascriptInterface public String state() { org.json.JSONObject s = RideService.state; return s == null ? "" : s.toString(); }
  }
  private void ride() {
    if (wanted == null) return;
    String job = wanted; wanted = null;
    if (!has(Manifest.permission.ACCESS_FINE_LOCATION)) { page("onWatch({fail:'denied'})"); return; }
    LocationManager m = getSystemService(LocationManager.class);
    if (Build.VERSION.SDK_INT >= 28 && !m.isLocationEnabled()) { page("onWatch({fail:'off'})"); startActivity(new Intent(android.provider.Settings.ACTION_LOCATION_SOURCE_SETTINGS)); return; }
    Intent i = new Intent(this, RideService.class).putExtra(RideService.JOB, job);
    if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
  }
  @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
    if (code == ASK_RIDE) ride();
    if (code == ASK_PAGE && page != null) { page.invoke(pageOrigin, allowed(), false); page = null; }
  }

  @Override protected void onStart() { super.onStart(); RideService.changed = this::show; web.onResume(); show(); if (RideService.state == null) page("window.onWatch&&Alarm.on&&onWatch({off:true})"); }
  @Override protected void onStop() { RideService.changed = null; web.onPause(); super.onStop(); }
  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putString("at", web.getUrl()); }
  @SuppressWarnings("deprecation") @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onDestroy() { WebView w = web; web = null; w.destroy(); super.onDestroy(); }
}
