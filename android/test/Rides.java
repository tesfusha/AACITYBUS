package et.lalosolutions.addisbus;
import java.nio.file.*;
/** Rides the trips written by tests/alarm.test.cjs and expects the same words at the same places. */
class Rides {
  public static void main(String[] a) throws Exception {
    int n = 0;
    for (String line : Files.readAllLines(Path.of(a[0]))) {
      String[] part = line.split("\\|"), ps = part[0].split(";"); GetOff.Point[] p = new GetOff.Point[ps.length];
      for (int i = 0; i < p.length; i++) { String[] v = ps[i].split(" "); p[i] = new GetOff.Point(Double.parseDouble(v[0]), Double.parseDouble(v[1]), Double.parseDouble(v[2]), v[3].equals("1")); }
      GetOff g = new GetOff(p); StringBuilder log = new StringBuilder(); int k = 0;
      for (String t : part[1].split(";")) { String[] v = t.split(" "); String e = g.move(Double.parseDouble(v[0]), Double.parseDouble(v[1]), 20, k++ * 6); if (!e.isEmpty()) log.append(log.length() > 0 ? "," : "").append(k).append(e); }
      if (!log.toString().equals(part[2])) throw new AssertionError("trip " + n + ": " + log + " / " + part[2]);
      n++;
    }
    System.out.println(n + " trips: the app and the page say the same");
  }
}
