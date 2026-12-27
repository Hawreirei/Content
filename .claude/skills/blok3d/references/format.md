# The "In This World / Di dunia ini" format, applied to math

The full research (sources, top compilations, scene patterns) is in the repo at `riset/in-this-world-roblox.md`.
This file is the working version: the parts needed to write a blok3d film.

## The shape

| Act | Share of length | What happens | Kue film example |
|---|---|---|---|
| 1. The rule | first ~3 s | First sentence = the rule. It is visible on screen on frame 0. No greeting. | "Di dunia ini, kalau kamu berbagi, kamu wajib memberi tepat setengah." |
| 2. The world | to ~15 % | 2–4 quick everyday examples, each bigger than the last | Neighbours split bread, a bike ride, a drink |
| 3. Me | to ~25 % | The narrator (host, "aku/I") runs into the rule personally | "Hari ini aku ulang tahun. Kueku cuma 1." |
| 4. Escalation | to ~85 % | Consequences pile up, the numbers grow, time passes, the crowd doubts, an authority checks | 1/2, 1/4, … 1/1.024 · queue to the street · Pak RT's calculator |
| 5. Resolution / twist | last 10–15 % | One short line that turns the rule over. Said flat, not explained | ½+¼+⅛+… = 1 · then "Sampai kapan aku harus memotongnya?" |

## Rules that hold in every good one

- **One rule only**, and it leaves **one gap**. The twist uses the gap (Kue: "exactly half" can always be applied again).
- Say the twist as flatly as everything else. The contrast is the joke, or the chill.
- Don't explain the ending. An open last line ("menggantung") is good: viewers argue in the comments.
- No "like and follow" inside the story.
- An ending can loop back to the first shot.
- Narration is first person, short sentences, a pause between acts.
- Reaction faces change **on the word**.

## Making it math

A math rule works when it is **simple to say and strange to live with**:

- Infinite processes: halving forever, ½ + ¼ + … = 1, 0,999… = 1, Zeno-type walks.
- Exponential growth: doubling (rice on a chessboard), compound interest, chain messages.
- Divisibility and remainders: "everything must be shared equally", 7 people and 100 sweets.
- Probability: everyone rolls a die every hour, birthday paradox.
- Counting limits: everyone gets 100 words, steps or hugs (the countdown sits over the head).
- Geometry and scale: every gift has to be twice as big as the last one.

Each number on screen is checked with Python and noted in `FACTS.md` (rule, the exact values shown, rounding,
and the language formats id `1.024` / `0,999` vs en `1,024` / `0.999`).

## Beat sheet for ~90–110 s

Shot rhythm for every blok3d film follows `in-this-town`: a cut about every 2 s, 2–3 frames before the key word (STYLE.md §5).

| # | Time | Narration | Shots |
|---|---|---|---|
| 1 | 0–4 | The rule | Wide street, host small, the rule as a label |
| 2 | 4–15 | 2–3 world examples | A new spot each; reaction close-ups |
| 3 | 15–25 | "Hari ini aku…" | Push in on the host; the personal setup |
| 4 | 25–45 | First consequences | Medium shots, labels with the numbers |
| 5 | 45–70 | It grows: queue, time of day changes, doubt | Long shot of the queue, crowd faces, dusk mood |
| 6 | 70–85 | The check (authority figure, calculator, equation) | Over-the-shoulder, top-down diagram |
| 7 | 85–95 | The conclusion the viewer can keep | Equation label, held 2 s+ |
| 8 | 95–end | The twist or open question, flat | Night, the host alone, hold 3 s, cut to black |

A short (~30–45 s) keeps acts 1, 3, 4 and 5 and drops most of the world.
