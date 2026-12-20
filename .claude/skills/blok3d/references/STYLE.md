# blok3d: style spec

The look and the rules of the blok3d style, worked out over six revisions of "Kue yang Tidak Pernah Habis".
Each rule exists because breaking it showed up as a problem in a render. When a rule and a request clash,
follow the request and say which rule gave way.

Contents: 1 Look · 2 Scale · 3 Characters · 4 Sets and life · 5 Camera · 6 Captions and labels ·
7 Motion · 8 Story · 9 Languages · 10 Render and QC · 11 Pitfalls · 12 API cheat sheet

---

## 1. Look

An original block-figure world: bright moulded plastic, blocky people with 2D decal faces, a real-scale
Indonesian neighbourhood. It must not copy any game's logo, assets, characters, UI or fonts. The figures are
our own (`blok.js`).

- **Materials:** `plastic(color)` is a toon material with a soft 32-step gradient and a faint grazing sheen (0.06),
  so block faces read as moulded plastic. Textures are canvas-drawn: shirt fronts, lapis, planks, asphalt, paving.
- **Composite (engine.js):** thin soft ink outline (`inkA` 0.42, `lineW` 1.5), no line boil, no grain, light
  vignette 0.16, contact shading (AO 0.35), soft bloom on bright pixels, saturation plus **vibrance** (muted
  colours are lifted more than saturated ones, so skin stays natural), an S-curve contrast, split toning
  (shadows a little blue, highlights warm), and FXAA last.
- **Lights:** hemisphere + key (shadows) + fill + a **rim light** that follows the camera from behind the subject
  (it separates figures from the set) + a real **pendant lamp** point light indoors.
- **Moods** (`MOODS`, chosen per shot): `day`, `room`, `shop` (in blok.js); `dusk`, `roomDusk`, `night`, `roomNight`
  (in scene.js). Each has `rim` and `grade { exposure, contrast, sat, vib, bloom, shadow, high }`.
  Keep `sat` 1.06–1.18 and `vib` 0.3–0.45: above that, skin turns orange.
  Lamp intensity: room 0.6, roomDusk 1.3, roomNight 2.0. At night, window glass glows (`GLASS` emissive).

## 2. Scale (real proportions)

The first version had doll-sized houses and roads 1.7 m wide, and it looked wrong at once. Everything is at human scale:

| Thing | Size |
|---|---|
| Figure | 1.86 m tall (legs 0.68, torso 0.66, head 0.42), ~1.2 m wide with the arms |
| Door / storey | 2.1 m / 3.1 m; room walls 3.6 m high (4.4 m in shops) |
| Road / sidewalk | 6.4 m (two lanes) / 2.4 m with kerb and drains |
| House lot | ~10 m; houses 6.5–9.5 m wide with terrace, fence, gate, motorbike, AC, water tank |
| Table | 0.78 m top; tray top 0.81 m |

## 3. Characters

- **Host Hawreirei = the narrator and main character**, always: `blockFigure({ host: true, hair: 'host' })`
  (black beskap with gold piping and buttons, songket sarong, square glasses, side-part hair).
- **Others:** `npc(seed, overrides)` picks shirt, trousers, skin, hair (short, long, spiky, kerudung) and maybe a cap.
  Named characters get fixed overrides (`{ shirt, hair, hat: 'cap' | 'chef' | 'peci', capColor, skin, pants, scale }`).
  Children use `scale: 0.72`. Every non-host shirt gets collar, buttons, pocket and hem stitching; every figure gets a belt and soles.
- **Faces** are 2D decals: `neutral, smile, flat, worried, surprise, squint, skeptic, sad`, with automatic blinks.
  Change the expression on the word (`exprAt(keys, t)`). Reaction faces sell the story: surprise when something
  impossible happens, worried when the numbers get scary, skeptic for the doubter.
- **Poses** (`BPOSES`): `idle hold give point wave shrug cheer hip lens cut calc think`. Add new ones as
  `{ L: [forward, out], R: [...], head: [yaw, pitch] }`.

## 4. Sets and life

- One set per place, each a `THREE.Group` at a far-apart origin (e.g. town (0,0,0), house (500,0,0), shop (60,0,300)).
  Only the current shot's set is visible. Big sets otherwise bleed into each other's views.
- **Town kit** (`src/kit.js`): `street()` builds a full street (road, sidewalks, both rows of lots, second row,
  skyline, poles with cables, lamps, trees, parked cars, bus stop, zebra crossing, speed bump). `rumah`, `ruko`
  (shop signs from `SHOPS`), `gedung`, `masjid`, `gerobak` (bakso cart with steam), `tree` (3 kinds), `plant`,
  `fence`, `motorbike`, `car`, `signBoard`, `streetLamp`, `pole`, `cable`.
- **Life is required**, because a dense but frozen town reads as dead. `traffic()` gives cars, motorbikes with riders and
  sidewalk walkers. Add `birdFlock`, `clouds`, `kite`, `cat`, laundry, steam and a few people chatting.
  Every moving thing registers in `LIFE` and is marked `userData.keep = true`.
- **Rooms:** `plankFloor`, `wallWithDoor`, side walls, `windowOn`, `table`, `roomDressing` (skirting, wainscot, curtains,
  photos, ticking clock, rug, cabinet, plant), a pendant lamp with a real light, a banner (`signBoard`), balloons and bunting for parties.
  Without real height (3.6 m walls and side walls), interior shots show empty space above the walls.
- **Density:** generous lots and gaps, not wall-to-wall clutter. Detail goes into each object (windows with frames,
  AC units, signs), not into more objects.
- Call `bake(set)` after building the static set. It merges meshes per material, so a whole street costs a few dozen draw calls.

## 5. Camera (9:16)

- The portrait frame is **narrow**: horizontal half-width = 0.216 × distance. At 5 m only ±1.08 m fits across.
  Plan every shot with that number.
- **Breathing room.** Full bodies in medium shots with headroom. Close-ups stop at the chest, and there is always air
  around the subject. An earlier cut that was "too close to the characters" was rejected.
- **Grammar per new place:** an establishing wide or aerial shot first (aerial: fog pushed to 110–420), then medium shots,
  then close-ups for reactions. For drama, show the **long shot** of the place, the **wide shot** of the crowd, and the
  **faces of the people waiting** (three-quarter angles from the kerb, several faces at once).
- Every shot is two (or more) keys with a slow drift; `cut: true` starts a new shot. Moves ease with a sine curve.
- **Top-down** shots for diagrams: camera straight down with `camera.up.set(0, 0, -1)`. Hide the pendant lamp in them.
- Keep the lens out of heads: hide queue figures within 0.95 m of the camera, and hide figures standing on the line
  between the camera and the subject for that shot only.
- Frame 0 must already show the host and the rule (it is the thumbnail).

## 6. Captions and in-scene labels

- **Caption cards are whole phrases.** Write them by hand: `' | '` separates cards and `"\n"` breaks a line inside a card,
  always between phrases. Never cut a phrase ("Hari ini aku | ulang tahun" is wrong; "Hari ini | aku ulang tahun." is right).
  Keep a card to at most 2 lines of about 20 characters each (Montserrat 800, 76 px, 940 px wide).
- `node scripts/captions.mjs <film>` measures every card in the real page. A card the browser wraps by itself, or one
  longer than 2 lines, fails. Fix it before rendering. It also warns about cards shorter than 0.45 s.
- Cards are timed by length inside their sentence window `[t0, t1]`. The sentence windows follow the action.
- Numbers stay digits and turn yellow; the VO file spells them out.
- Caption bottom at y 1480, watermark HAWREIREI at y 1530 (40 %). Important content sits in y 160–1380.
- **Labels** (`label()` + `showLabel()`) pop in with a spring: fractions over heads, the rule sign, the calculator display, equations.
  Keep them off faces and off each other, one or two at a time, and limit each to its moment (`tIn`, `tOut`).
  Labels and signs that carry words are translated per language (`TX`).

## 7. Motion

- 30 fps for finals (24 fps looked choppier).
- Pose changes blend over 0.5 s with smootherstep. Walks ease in and out, with a bob and a side sway. Standing figures
  breathe and shift their weight, each on its own phase.
- Nothing teleports. Objects fly in eased arcs (`lerp` + `0.2·sin(πu)` lift). Doors swing open with ease-out.
- Hold the important beat: a reaction face needs ~0.8 s on screen; a label needs ~1 s before the cut.

## 8. Story: the "In This World" format, with math

Research notes: `references/format.md`. The short version:

1. **The rule** in the first sentence ("Di dunia ini, kalau kamu berbagi, kamu wajib memberi tepat 1/2…"), visible on screen by frame 0.
2. **The world:** 2–4 quick everyday examples of the rule.
3. **My problem:** the narrator (host, first person) runs into the rule's consequence.
4. **Escalation:** the numbers grow, time passes (day → dusk → night), the crowd doubts, an authority figure checks.
5. **Resolution or twist:** a conclusion the viewer can hold (½ + ¼ + ⅛ + … = 1), and/or a final open question
   that flips it ("Sampai kapan aku harus memotongnya?").

Length: a full story is **at least 90 s** (the Kue film runs 104 s). A short is 30–45 s. Give named friends and an
authority figure (Pak RT) a reason to come back at the end. Every number must be checked with Python and listed in `FACTS.md`.

## 9. Languages

`src/lang_id.js` / `src/lang_en.js` set `LANG`, and `sh make.sh en` builds the English film.
- Indonesian: `1/1.024`, `0,999999…`. English: `1/1,024`, `0.999999…`. The caption regex keeps both whole.
- English cards are written fresh as whole English phrases, not split from a translation of the Indonesian cards.
- Shop signs may stay Indonesian (the setting). Signs that carry the story are translated ("HAPPY BIRTHDAY!").
- Local roles get a plain English name ("Pak RT" → "the neighborhood chief").

## 10. Render and QC

```sh
node render.mjs <film> --at 0.5,5,12,30        # stills → out/at_*.png + out/sheet.jpg (look at it)
node scripts/captions.mjs <film> --srt out/<name>.srt
bash scripts/render_chunks.sh <film> out/<name>.mp4 30 13
ffmpeg -i out/<name>.mp4 -vf "fps=1,scale=150:-1,tile=16x7" -frames:v 1 out/contact.jpg   # whole-film QC
```

- About 0.7–1.0 s per frame with SwiftShader, so 100 s at 30 fps takes about 45–50 min. Run renders in the background.
- Cloud containers restart. `render_chunks.sh` skips chunks already done, so rerun it after a restart.
  If only the end changed, render from that time on and splice frames or chunks.
- Before a full render, check stills at every shot (a sheet of 8–10) and fix anything that overlaps, gets cut off or blocks the view.

## 11. Pitfalls (each one happened)

- Camera inside a head or behind a tree or lamp in close-ups: move the queue off the tree line, use three-quarter kerb
  cameras, cull figures near the lens.
- Pendant lamp blocking a top-down shot: hide `LAMP` meshes for top-down.
- Labels overlapping faces, signs or each other, or cut off at the frame edge: time-limit them and move them toward the frame centre.
- A label anchored to a hand that is out of frame: lerp it toward the body centre.
- Sets overlapping once they get big: move the origins far apart and toggle visibility.
- A close-up that shows the back of a head: check which way the figure faces (rotation.y 0 = facing +z), and turn
  the figure toward the lens rather than the lens around the figure.
- Gable roofs: rotation (−π/2, 0, π/2), scale ((D+1.3)/1.732, 1, 1.27), y = HT + 1.09.
- Too much vibrance or saturation turns skin orange. A loud rug pattern steals the frame, so keep floors and rugs muted.
- A duplicate helper function name (two `tree`s) silently breaks the module: one kit, one definition.
- The canvas text stroke on labels needs fonts loaded first (`await fontsReady()`).

## 12. API cheat sheet

```js
// figures
const f = npc(7, { shirt: '#2BB6B0', hat: 'cap', capColor: '#F2B632' }); scene.add(f);
poseBlock(f, t, [{ t: 0, pose: 'idle' }, { t: 6.5, pose: 'hold' }], { walk: [{ t0: 4.7, t1: 6.3 }], look: [{ t: 0, v: [yaw, pitch] }], nod: [{ t0, t1 }], wave });
setFace(f, exprAt([{ t: 0, e: 'smile' }, { t: 8.5, e: 'surprise' }], t), t, seed);
handPos(f, 'L', vec)            // world position of a hand (props, plates)
// labels
const lb = L([[{ text: '1/2', color: Y }]], { w: 0.38, h: 0.21 }); above(lb, f, 0.3); showLabel(lb, camera, t, tIn, tOut);
// camera keys
{ t, pos: v(OD, x, y, z), look: v(OD, x, y, z), fov: 42, cut: true }
// sets
street(T, { roadZ, x0, x1, seed, skipNear: [[a, b]], lampM, mosqueAt }); traffic(T, roadZ, x0, x1, seed, { cars, bikes, walkers: [[z, n]] }); bake(T);
```
