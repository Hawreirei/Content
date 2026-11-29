// Horor Nusantara style frame. ?look=base renders the same frame with the 2.5D Pixel Art settings, for the side-by-side.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { buildPekarangan } from './pekarangan.js';

const W = window.innerWidth || 1920, H = window.innerHeight || 1080, VERT = H > W, Q = new URLSearchParams(location.search), LOOK = Q.get('look') === 'base' ? 'base' : 'nus';
document.getElementById('ov').width = W; document.getElementById('ov').height = H;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(30, W / H, .3, 2000);
const set = buildPekarangan(LOOK, { vert: VERT });
const post = makePost(renderer, set.scene, camera, W, H, { ssaa: +(Q.get('ss') ?? 2) });
post.bloom.radius = .75;
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';

const ov = document.getElementById('ov'), g = ov.getContext('2d');
const SUB = 'Kata Simbah, jangan menoleh kalau lewat beringin itu selepas magrib.';
await Promise.all(['italic 500 50px "Cormorant Garamond"', 'italic 400 50px "IM Fell English"', '400 40px "IM Fell English"'].map(f => document.fonts.load(f)));

function spaced(text, x, y, sp) { let cx = x; for (const c of text) { g.fillText(c, cx, y); cx += g.measureText(c).width + sp; } }
function overlay() {
  g.clearRect(0, 0, W, H);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = LOOK === 'nus' ? `italic 400 ${VERT ? 58 : 52}px "IM Fell English"` : `italic 500 ${VERT ? 56 : 50}px "Cormorant Garamond"`;
  // wrap to the frame (vertical feeds: two lines, kept above the app's caption area)
  const maxW = W - (VERT ? 160 : 240), words = SUB.split(' '), lines = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; } lines.push(cur);
  const lh = VERT ? 74 : 62, y1 = VERT ? H - 470 : H - 88, y0 = y1 - (lines.length - 1) * lh;
  const tw = Math.max(...lines.map(l => g.measureText(l).width)), sh = g.createLinearGradient(0, y0 - 70, 0, y1 + 40);
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.5, LOOK === 'nus' ? 'rgba(0,0,0,.5)' : 'rgba(0,0,0,.38)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sh; g.fillRect(W / 2 - tw / 2 - 160, y0 - 70, tw + 320, y1 - y0 + 110);
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 10; g.shadowOffsetY = 2; g.fillStyle = LOOK === 'nus' ? '#e9e4d6' : '#f6f0e2';
  lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * lh)); g.restore();
  if (LOOK === 'nus') {   // chapter mark: bone-white letterpress with a dried-blood rule
    g.save(); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = 'rgba(233,228,214,.82)'; g.font = '400 30px "IM Fell English"';
    const mx = VERT ? 80 : 96, my = VERT ? 250 : 104;   // vertical: below the app's top bar
    spaced('BAB  I', mx, my, 6);
    g.fillStyle = 'rgba(150,26,20,.9)'; g.fillRect(mx, my + 16, 54, 2);
    g.fillStyle = 'rgba(233,228,214,.92)'; g.font = `italic 400 ${VERT ? 48 : 42}px "IM Fell English"`; g.fillText('Malam Jumat Kliwon', mx, my + 64);
    g.restore();
  }
}
window.DUR = 10;
window.render = t => { set.update(t, camera, post, renderer); post.composer.render(); overlay(); };
window.READY = true;
