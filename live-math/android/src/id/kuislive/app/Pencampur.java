package id.kuislive.app;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Mencampur musik latar dan efek suara menjadi satu aliran PCM mono. Tidak memakai kelas Android, jadi bisa diuji di komputer. */
final class Pencampur {
  static final int LAJU = 32000;
  private static final float EFEK = 1.8f, KELUAR = .85f, BATAS = .8f;
  private static final class Bunyi { final short[] pcm; int di; Bunyi(short[] p) { pcm = p; } }

  private final short[] musik;
  private final Map<String, short[]> efek;
  private final List<Bunyi> main = new ArrayList<>();
  private int diMusik;
  private long redamSampai, waktu;
  private float keras, tujuan, redam = 1, tekan = 1;

  Pencampur(short[] musik, Map<String, short[]> efek) { this.musik = musik; this.efek = efek; }

  synchronized void keras(float k) { tujuan = Math.max(0, Math.min(1, k)); }

  synchronized void muat(String nama, short[] pcm) { efek.put(nama, pcm); }

  synchronized boolean putar(String nama, float redamDetik) {
    short[] p = efek.get(nama); if (p == null) return false;
    if (main.size() >= 24) main.remove(0);
    main.add(new Bunyi(p)); redamSampai = Math.max(redamSampai, waktu + (long) (redamDetik * LAJU));
    return true;
  }

  synchronized void isi(short[] keluar, int n) {
    for (int i = 0; i < n; i++, waktu++) {
      keras += (tujuan - keras) * .00012f;                                     // sekitar seperempat detik
      boolean kecil = waktu < redamSampai;
      redam += ((kecil ? .35f : 1f) - redam) * (kecil ? .0008f : .0001f);
      float x = 0;
      if (musik.length > 0) { x = musik[diMusik] / 32768f * keras * redam; if (++diMusik == musik.length) diMusik = 0; }
      for (int j = main.size() - 1; j >= 0; j--) { Bunyi b = main.get(j); x += b.pcm[b.di] / 32768f * EFEK; if (++b.di == b.pcm.length) main.remove(j); }
      x *= KELUAR;
      float a = Math.abs(x) * tekan;                                            // pembatas: turun seketika, naik pelan
      if (a > BATAS) tekan *= BATAS / a; else tekan += (1 - tekan) * .0002f;
      keluar[i] = (short) (Math.max(-1f, Math.min(1f, x * tekan)) * 32767);
    }
  }
}
