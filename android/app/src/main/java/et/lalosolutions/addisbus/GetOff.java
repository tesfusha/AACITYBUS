package et.lalosolutions.addisbus;

/** When to tell the passenger to get off. The same rule as GetOff in alarm.js; android/test/check.sh rides the same trips through both. */
final class GetOff {
  static final class Point {
    final double lat, lon, gap; final boolean one;
    Point(double lat, double lon, double gap, boolean one) { this.lat = lat; this.lon = lon; this.gap = gap; this.one = one; }
    double reach() { return one ? Math.min(.9, gap * .6) : Math.max(.3, Math.min(.9, gap * .85)); }
  }
  private final Point[] points; private int i = 0; private boolean told = false; private double near = Double.POSITIVE_INFINITY, last = -1;
  GetOff(Point[] points) { this.points = points; }

  static double km(double a, double b, double c, double d) { return Math.hypot((a - c) * 111.32, (b - d) * 111.32 * Math.cos(9 * Math.PI / 180)); }
  int at() { return i; }
  boolean told() { return told; }
  double left(double lat, double lon) { Point p = points[Math.min(i, points.length - 1)]; return km(lat, lon, p.lat, p.lon); }

  /** "soon" once when the next stop is the one, "there" when it is reached and another ride follows, "done" at the last. */
  String move(double lat, double lon, double accuracy, double now) {
    if (i >= points.length || accuracy > 500) return "";
    boolean lost = last >= 0 && now - last > 150; last = now;
    // after a long stretch without a position a later stop may already be the near one
    if (lost) for (int j = points.length - 1; j > i; j--)
      if (km(lat, lon, points[j].lat, points[j].lon) <= points[j].reach() && km(lat, lon, points[i].lat, points[i].lon) > 1.5) { i = j; told = false; near = Double.POSITIVE_INFINITY; break; }
    Point p = points[i]; double d = km(lat, lon, p.lat, p.lon);
    if (!told) { if (d > p.reach()) return ""; told = true; near = d; return "soon"; }
    near = Math.min(near, d);
    if (d > .1 && !(near < .3 && d > near + .15) && d < near + 1) return "";
    i++; told = false; near = Double.POSITIVE_INFINITY; return i == points.length ? "done" : "there";
  }
}
