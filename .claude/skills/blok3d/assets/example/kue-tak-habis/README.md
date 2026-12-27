# Example: "Kue yang Tidak Pernah Habis" / "The Endless Cake" (104 s)

The full film this style was developed on. Use it as a reference for the camera grammar and the staging
patterns the demo template does not show: long queues, a crowd with doubt labels, the dusk and night moods,
top-down shots (`camera.up`), a character walking up the street and in through a door, pieces flying back,
and staged equation labels.

Assemble and render (from a copy of the template):

```sh
cp head.js scene.js cake.js <film>/src/
cd <film> && cat src/lang_en.js src/head.js src/kit.js src/cake.js src/scene.js > film.js
node render.mjs . --at 1,20,45,75,100
```

`head.js` holds the Indonesian and English narration (`LINES`, `LINES_EN`), the story clock, `SHOTS` and `CAM`.
`scene.js` builds the town, the Ibu room, the pizza shop and the host's house with the street behind it.
