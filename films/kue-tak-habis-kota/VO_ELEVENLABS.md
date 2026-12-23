# The Endless Cake (In This Town): naskah VO ElevenLabs

Narator: host Hawreirei, bercerita sebagai anak yang berulang tahun. Satu suara saja: kalimat Raka dan teman-teman juga dibacakan narator dengan nada berbeda.

## Pengaturan

- **Model:** Eleven v3 (tag `[...]` hanya terbaca di v3).
- **Stability:** *Natural*. *Creative* lebih ekspresif tetapi sering keluar dari naskah.
- **Suara:** satu suara muda dan hangat. Pakai suara yang sama untuk semua babak.
- **Generate per babak** (6 blok di bawah), bukan sekaligus. Per babak, emosinya lebih terkendali dan lebih mudah diulang kalau ada yang meleset.
- **Jangan ubah kata-katanya.** Caption di video sudah tertanam kata per kata, jadi VO harus membaca kata yang persis sama. Tag dan tanda `...` boleh ditambah atau dikurangi karena tidak dibaca.
- **Tempo:** sekitar 3 kata per detik. Narasi In This Town memang cepat dan datar. Target durasi tiap babak tertulis di judul blok. Waktu per kalimat ada di `endless-cake-town-en.srt`.
- **Suara ketukan pintu** ditambahkan saat editing, tepat di kata "knock" (131,4 dan 131,8 dtk). Jangan pakai tag efek suara di ElevenLabs.

## Arah suara

| Babak | Nada | Kunci |
|---|---|---|
| 1 Dunia & aturan | tenang, datar, seperti membacakan fakta | "Not more. Not less." tegas; "Today is my birthday" naik cerah |
| 2 Kejanggalan | ceria lalu ragu | heran pelan di "There is still a tiny piece." |
| 3 Penyelidikan | tegang, berirama | tiga "Still there" berbisik, makin heran |
| 4 Kebenaran | pelan, sadar, hangat | "Exactly one." pelan dan kagum |
| 5 Krisis | cemas, makin cepat, lelah | "Where is my share?" kesal dan tak sabar |
| 6 Twist | lega → hening → bingung | baris terakhir pelan, lalu diam |

---

## Babak 1 · 0,0–27,0 dtk · target ±26 dtk

```
[calm, matter-of-fact] In this town, there is one rule.
When you share, you must give away... exactly half of what you have.
[firm] Not more. Not less.
[lightly] Mrs. Sari has ten oranges. Her neighbor gets five.
Grandpa has two kites. His grandson gets one.
The meatball seller has one bowl. His friend gets half a bowl.
[satisfied] Everyone follows the rule.
[excited] Today is my birthday.
[proudly] Mom made one cake. Just one.
[happily] And I invited all my friends.
```

## Babak 2 · 27,0–51,4 dtk · target ±24 dtk

```
[cheerful] Raka comes first. He gets half the cake.
[matter-of-fact] Half is left on my plate.
My second friend gets half of what is left. So does the third.
[slightly unsure] My cake gets smaller.
[surprised] The line goes past the gate.
[amused] My tenth friend gets a piece the size of a dice.
Then Raka asks, [curious, childlike] "Why isn't your cake gone yet?"
[puzzled] I look at my plate...
[whispers] There is still a tiny piece.
```

## Babak 3 · 51,4–70,8 dtk · target ±19 dtk

```
[determined] We want to know when it ends.
[serious] Pak RT, the neighborhood chief, brings a small knife.
[hushed] All my friends watch. He tries it himself.
[focused] Cut it in half.
[whispers] Still there.
[focused] Cut it in half again.
[whispers, surprised] Still there.
[tense] A third time.
[whispers, amazed] Still there.
[wondering] The piece gets smaller every time... but it never disappears.
```

## Babak 4 · 70,8–100,8 dtk · target ±29 dtk

```
[softly, realizing] Then I understand.
[thoughtful] Every time I share, I only give away half.
The other half always stays on my plate.
However small it gets, half always stays behind.
[with quiet certainty] So my cake will never be gone.
[narrating] Pak RT collects all my friends' pieces.
[counting slowly] Half, plus a quarter, plus an eighth, and so on.
[impressed] Put back together, they make one cake.
[hesitant] Almost whole.
[softly] The only thing missing is the tiny piece on my plate.
[thoughtful] If I keep sharing forever, their pieces make one whole cake.
[awed, quietly] Exactly one.
```

## Babak 5 · 100,8–126,4 dtk · target ±25 dtk

```
[worried] But the line is not over. More friends are still waiting.
[nervous] My piece is now as small as a crumb.
[strained] The knife can barely cut it.
[anxious] My friends start to complain.
[annoyed, impatient] "Where is my share?"
[stressed but firm] A rule is a rule.
I am not allowed to give it all away.
[desperate] I may only give half.
[tired] The night gets late. The clock is past ten.
[nervous, trembling] I cut the crumb slowly, with shaking hands.
```

## Babak 6 · 126,4–137,6 dtk · target ±11 dtk, lalu hitam

```
[exhausted] At last, the final friend gets his share.
[relieved] I sigh with relief. [sighs]
[whispers] Then, knock, knock.
[tense] Someone is at the door.
[dread] One more friend has come.
[confused, quietly] How long... do I keep cutting?
```

`[sighs]` sengaja ditaruh sesudah kalimatnya. Napas lega itu mengisi jeda hening 1,1 dtk sebelum ketukan.

---

## Kalau durasinya tidak pas

Hasil ElevenLabs jarang persis sama dengan waktu caption. Ada dua cara menyamakannya:

1. **Sesuaikan audionya.** Di editor, potong atau rentangkan VO per kalimat, maksimal ±8% supaya suara tidak aneh, mengikuti SRT.
2. **Sesuaikan filmnya.** Kirim file VO per babak, lalu waktu tiap kata diukur dari audio. Setelah itu caption, potongan kamera, dan aksi di-render ulang mengikuti VO. Hasilnya paling rapi, tetapi butuh render ulang sekitar 70 menit.
