// Dimuat di halaman game oleh buat-musik.cjs. Ubah KORD, URUT, atau LAGU untuk mengganti musiknya.
{
const { hz, nada, desis, marimba, lonceng, tepuk } = Suara.alat, KETUK = .5, BIRAMA = 24, LAMA = Suara.LAMA, LAJU = 48000;
// Lagu: 24 birama (A, A dengan variasi, B), sekitar 48 detik lalu berulang tanpa putus
const KORD = { C: [48, 64, 67, 72], G: [43, 62, 67, 71], Am: [45, 64, 69, 72], F: [41, 65, 69, 72], Em: [40, 64, 67, 71] };
const URUT = 'C G Am F C G F G C G Am F C G F C F G Em Am F G C G'.split(' ');
// 8 langkah per birama, 0 = diam
const LAGU = [
  [76, 0, 79, 0, 76, 74, 72, 0], [74, 0, 0, 71, 74, 0, 67, 0], [72, 0, 76, 0, 72, 71, 69, 0], [72, 0, 69, 0, 72, 0, 0, 0],
  [76, 0, 79, 0, 81, 79, 76, 0], [74, 0, 76, 0, 74, 0, 71, 0], [69, 72, 0, 77, 0, 76, 74, 0], [74, 0, 71, 0, 74, 0, 79, 0],
  [76, 76, 79, 0, 76, 74, 72, 0], [74, 74, 0, 71, 74, 0, 79, 0], [81, 0, 79, 0, 76, 74, 72, 0], [69, 0, 72, 0, 77, 0, 76, 0],
  [76, 0, 79, 0, 81, 79, 84, 0], [83, 0, 79, 0, 74, 0, 71, 0], [72, 0, 77, 76, 0, 74, 71, 0], [72, 0, 67, 0, 72, 0, 0, 0],
  [81, 0, 0, 0, 79, 0, 77, 0], [79, 0, 0, 0, 74, 0, 0, 0], [79, 0, 0, 0, 76, 0, 74, 0], [72, 0, 0, 0, 76, 0, 0, 0],
  [77, 0, 0, 0, 76, 0, 72, 0], [74, 0, 0, 0, 79, 0, 0, 0], [76, 0, 79, 0, 84, 0, 0, 0], [83, 0, 79, 0, 74, 0, 71, 0],
];
async function buatLagu() {
  const c = new OfflineAudioContext(1, Math.ceil((LAMA + 2) * LAJU), LAJU), ke = c.createGain(); ke.connect(c.destination);
  const petik = c.createBiquadFilter(); petik.type = 'lowpass'; petik.frequency.value = 2600; petik.connect(ke);
  URUT.forEach((nama, b) => {
    const [bas, ...kord] = KORD[nama], t0 = b * 4 * KETUK, bagianB = b >= 16;
    for (const [k, m] of [[0, bas], [1.5, bas], [2, bas + 7], [3, bas + 12]]) nada(c, ke, hz(m), t0 + k * KETUK, .42, { jenis: 'triangle', keras: .3, naik: .008 });
    for (const k of [.5, 1.5, 2.5, 3, 3.5]) kord.forEach((m, i) => nada(c, petik, hz(m), t0 + k * KETUK + i * .009, .2, { jenis: 'sawtooth', keras: .05 }));
    for (let i = 0; i < 8; i++) desis(c, ke, t0 + i * KETUK / 2, .05, { f: 7500, keras: i % 2 ? .05 : .028 });
    for (const k of [0, 2]) nada(c, ke, 130, t0 + k * KETUK, .16, { keras: .28, ke2: 48 });
    for (const k of [1, 3]) tepuk(c, ke, t0 + k * KETUK, .07);
    if (b % 8 === 7) for (let i = 0; i < 4; i++) nada(c, ke, 260 - i * 35, t0 + (3 + i / 4) * KETUK, .14, { keras: .2, ke2: 110 });
    LAGU[b].forEach((m, i) => {
      if (!m) return; const t = t0 + i * KETUK / 2; let n = 1; while (i + n < 8 && !LAGU[b][i + n]) n++;
      if (bagianB) nada(c, ke, hz(m), t, n * KETUK / 2 + .1, { keras: .15, naik: .04, getar: .006 }), lonceng(c, ke, m + 12, t, .035, .5);
      else { marimba(c, ke, m, t, .2); if (b >= 8) marimba(c, ke, m - 12, t, .08); }
    });
  });
  const jadi = await c.startRendering(), d = jadi.getChannelData(0), panjang = Math.round(LAMA * LAJU);
  const out = new AudioBuffer({ length: panjang, sampleRate: LAJU, numberOfChannels: 1 }), o = out.getChannelData(0);
  o.set(d.subarray(0, panjang)); for (let i = panjang; i < d.length; i++) o[i - panjang] += d[i]; // gema di ujung lagu disambung ke awal
  return out;
}
globalThis.buatLagu = buatLagu;
}
