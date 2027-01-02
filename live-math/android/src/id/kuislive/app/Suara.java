package id.kuislive.app;

import android.content.res.AssetManager;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import java.io.DataInputStream;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.HashMap;
import java.util.Map;

/** Memutar hasil Pencampur lewat satu AudioTrack yang boleh direkam aplikasi lain. */
final class Suara {
  private final Pencampur campur;
  private volatile Thread jalan;
  private volatile int guna = AudioAttributes.USAGE_GAME;

  Suara(AssetManager a) throws IOException {
    Map<String, short[]> efek = new HashMap<>(); short[] musik = new short[0];
    for (String f : a.list("suara")) { short[] p = baca(a, "suara/" + f); String n = f.substring(0, f.length() - 4); if (n.equals("musik")) musik = p; else efek.put(n, p); }
    campur = new Pencampur(musik, efek);
  }

  private static short[] baca(AssetManager a, String f) throws IOException {
    try (DataInputStream d = new DataInputStream(a.open(f))) {
      java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(1 << 16); byte[] b = new byte[1 << 16]; int n; while ((n = d.read(b)) > 0) o.write(b, 0, n);
      return pendek(o.toByteArray());
    }
  }
  private static short[] pendek(byte[] b) { short[] s = new short[b.length / 2]; ByteBuffer.wrap(b).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer().get(s); return s; }

  void muat(String nama, byte[] pcm) { if (pcm.length > 1) campur.muat(nama, pendek(pcm)); }

  void keras(float k) { campur.keras(k); }
  void putar(String nama, float redam) { if (jalan != null) campur.putar(nama, redam); }

  synchronized void jalur(String j) {
    int g = "media".equals(j) ? AudioAttributes.USAGE_MEDIA : AudioAttributes.USAGE_GAME;
    if (g == guna) return; guna = g; if (jalan != null) { berhenti(); mulai(); }
  }

  synchronized void mulai() {
    if (jalan != null) return;
    Thread t = new Thread(this::putarTerus, "suara"); jalan = t; t.start();
  }

  synchronized void berhenti() {
    Thread t = jalan; jalan = null; if (t == null) return;
    try { t.join(800); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
  }

  private void putarTerus() {
    android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_AUDIO);
    int min = AudioTrack.getMinBufferSize(Pencampur.LAJU, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT);
    AudioTrack t = new AudioTrack.Builder()
      .setAudioAttributes(new AudioAttributes.Builder().setUsage(guna).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).setAllowedCapturePolicy(AudioAttributes.ALLOW_CAPTURE_BY_ALL).build())
      .setAudioFormat(new AudioFormat.Builder().setSampleRate(Pencampur.LAJU).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).setEncoding(AudioFormat.ENCODING_PCM_16BIT).build())
      .setBufferSizeInBytes(Math.max(min * 2, 6400)).setTransferMode(AudioTrack.MODE_STREAM).build();
    short[] b = new short[640];
    try {
      t.play();
      while (jalan == Thread.currentThread()) { campur.isi(b, b.length); if (t.write(b, 0, b.length) < 0) break; }
    } finally { t.release(); }
  }
}
