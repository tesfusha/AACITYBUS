package et.lalosolutions.addisbus;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.location.*;
import android.media.AudioAttributes;
import android.os.*;
import android.speech.tts.TextToSpeech;
import java.util.Locale;
import org.json.*;

/** Follows the passenger's own phone along one trip, also while it is locked, and says when to get off. Nothing leaves the phone. */
public class RideService extends Service implements LocationListener {
  static final String STOP = "stop", JOB = "job";
  private static final int RIDE = 1, CALL = 2;
  private static final long[] SHAKE = { 0, 600, 250, 600, 250, 900 }, TAP = { 0, 400 };
  /** what the page shows; null when no trip is followed */
  static volatile JSONObject state;
  private static JSONObject job;
  static Runnable changed;

  private GetOff rule; private JSONArray points; private JSONObject say; private TextToSpeech voice; private boolean canSpeak; private PowerManager.WakeLock awake; private long fine;

  @Override public IBinder onBind(Intent i) { return null; }

  @Override public int onStartCommand(Intent in, int flags, int id) {
    if (in == null || STOP.equals(in.getAction())) { end(null); return START_NOT_STICKY; }
    try {
      channels();
      job = new JSONObject(in.getStringExtra(JOB)); points = job.getJSONArray("points"); say = job.getJSONObject("say");
      GetOff.Point[] p = new GetOff.Point[points.length()];
      for (int k = 0; k < p.length; k++) { JSONObject o = points.getJSONObject(k); p[k] = new GetOff.Point(o.getDouble("lat"), o.getDouble("lon"), o.getDouble("gap"), o.optBoolean("one")); }
      rule = new GetOff(p); fine = 0;
      Notification n = ride(say.getString("wait"));
      if (Build.VERSION.SDK_INT >= 29) startForeground(RIDE, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION); else startForeground(RIDE, n);
      manager().cancel(CALL);
      LocationManager m = getSystemService(LocationManager.class); m.removeUpdates(this); boolean any = false;
      for (String s : new String[] { LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER })
        if (m.getAllProviders().contains(s)) try { m.requestLocationUpdates(s, 3000, 0, this, Looper.getMainLooper()); any |= m.isProviderEnabled(s); } catch (SecurityException e) { /* only the rough position is allowed */ }
      if (!any) { end(new JSONObject().put("fail", "off")); return START_NOT_STICKY; }
      if (awake == null) awake = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "addisbus:ride");
      if (!awake.isHeld()) awake.acquire(4 * 3600 * 1000L);
      if (voice == null) voice = new TextToSpeech(this, ok -> { if (ok == TextToSpeech.SUCCESS && voice != null) canSpeak = voice.setLanguage(new Locale(job == null ? "am" : job.optString("lang", "am"))) >= TextToSpeech.LANG_AVAILABLE; });
      tell(new JSONObject().put("i", 0).put("wait", true));
    } catch (Exception e) { fail(); }
    return START_NOT_STICKY;
  }

  @Override public void onLocationChanged(Location g) {
    if (rule == null) return;
    long now = SystemClock.elapsedRealtime();
    // the rough position of the mobile network is used only while there is no GPS
    if (LocationManager.GPS_PROVIDER.equals(g.getProvider())) fine = now; else if (fine > 0 && now - fine < 30000) return;
    try {
      double a = g.getLatitude(), b = g.getLongitude(); String e = rule.move(a, b, g.hasAccuracy() ? g.getAccuracy() : 50, now / 1000.0);
      // reached: a short second shake, in case the first was slept through
      if (e.equals("there") || e.equals("done")) { JSONObject was = points.getJSONObject(rule.at() - 1); call(say.getString("done").replace("{n}", was.getString("name")), e.equals("done") ? "" : was.getString("then"), TAP); }
      if (e.equals("done")) { end(new JSONObject().put("done", true)); return; }
      JSONObject p = points.getJSONObject(rule.at()); double d = rule.left(a, b);
      if (e.equals("soon")) call(p.getString("soon"), p.getString("then"), SHAKE);
      String far = d < 1 ? Math.max(10, Math.round(d * 100) * 10) + " " + say.getString("m") : String.format(Locale.US, "%.1f ", d) + say.getString("km");
      manager().notify(RIDE, ride(rule.told() ? p.getString("soon") : say.getString("left").replace("{n}", p.getString("name")).replace("{d}", far)));
      tell(new JSONObject().put("i", rule.at()).put("km", d).put("soon", rule.told()));
    } catch (JSONException x) { fail(); }
  }
  @Override public void onProviderEnabled(String p) { }
  @Override public void onProviderDisabled(String p) { }
  @Override public void onStatusChanged(String p, int s, Bundle b) { }

  private NotificationManager manager() { return getSystemService(NotificationManager.class); }

  private void channels() throws JSONException {
    if (Build.VERSION.SDK_INT < 26) return;
    NotificationChannel r = new NotificationChannel("ride", "ጉዞ / Ride", NotificationManager.IMPORTANCE_LOW), c = new NotificationChannel("call", "ውረድ / Get off", NotificationManager.IMPORTANCE_HIGH);
    c.enableVibration(true); c.setVibrationPattern(SHAKE); c.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
    manager().createNotificationChannel(r); manager().createNotificationChannel(c);
  }
  private Notification.Builder builder(String channel) {
    Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, channel) : new Notification.Builder(this);
    Intent open = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
    PendingIntent stop = PendingIntent.getService(this, 1, new Intent(this, RideService.class).setAction(STOP), PendingIntent.FLAG_IMMUTABLE);
    return b.setSmallIcon(R.drawable.ic_note).setColor(0xFF15181C).setVisibility(Notification.VISIBILITY_PUBLIC).setContentIntent(PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_IMMUTABLE))
        .addAction(new Notification.Action.Builder(null, say.optString("stop"), stop).build());
  }
  private Notification ride(String text) {
    Notification.Builder b = builder("ride").setContentTitle(text).setContentText(job.optString("title")).setOngoing(true).setOnlyAlertOnce(true).setCategory(Notification.CATEGORY_NAVIGATION);
    if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
    return b.build();
  }
  /** shake, sound and voice: the passenger may be asleep or have the phone in a pocket */
  @SuppressWarnings("deprecation") private void call(String text, String then, long[] shake) {
    Notification.Builder b = builder("call").setContentTitle(text).setContentText(then).setAutoCancel(true).setOnlyAlertOnce(shake == TAP).setCategory(Notification.CATEGORY_ALARM).setPriority(Notification.PRIORITY_MAX);
    if (Build.VERSION.SDK_INT < 26) b.setDefaults(Notification.DEFAULT_SOUND);
    manager().notify(CALL, b.build());
    AudioAttributes alarm = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build();
    Vibrator v = getSystemService(Vibrator.class);
    if (v != null) { if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(shake, -1), alarm); else v.vibrate(shake, -1, alarm); }
    if (canSpeak) { voice.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()); voice.playSilentUtterance(1500, TextToSpeech.QUEUE_FLUSH, null); voice.speak(text, TextToSpeech.QUEUE_ADD, null, "soon"); }
  }

  private void tell(JSONObject s) throws JSONException { state = s == null ? null : s.put("job", job); if (changed != null) changed.run(); }
  private void fail() { try { end(new JSONObject().put("fail", "none")); } catch (JSONException e) { stopSelf(); } }
  private void end(JSONObject last) {
    rule = null;
    try { tell(last == null ? new JSONObject().put("off", true) : last); } catch (JSONException e) { /* nothing to show */ }
    state = null; job = null; getSystemService(LocationManager.class).removeUpdates(this);
    if (awake != null && awake.isHeld()) awake.release();
    if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE);
    stopSelf();
  }
  @Override public void onDestroy() { if (rule != null) end(null); if (voice != null) { voice.shutdown(); voice = null; } super.onDestroy(); }
}
