import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export {THREE};
const grad=(()=>{const a=[150,158,172,196,222,242,252,255];const t=new THREE.DataTexture(new Uint8Array(a),a.length,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
export function toon(o){return new THREE.MeshToonMaterial({gradientMap:grad,...o})}
export function outline(mesh,w=.02){const m=new THREE.MeshBasicMaterial({color:0x1b1210,side:THREE.BackSide});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n transformed+=normalize(normal)*${w.toFixed(4)};`)};
 m.customProgramCacheKey=()=>'o'+w;const o=new THREE.Mesh(mesh.geometry,m);mesh.add(o)}
export async function hero(){
 const g=await new GLTFLoader().loadAsync('hero.glb'); const meshes=[];
 g.scene.traverse(o=>{if(o.isMesh)meshes.push(o)});
 for(const o of meshes){const s=o.material; const n=o.name;
  o.material=toon({color:s.color,map:s.map,vertexColors:!!o.geometry.attributes.color});
  if(s.map)s.map.anisotropy=8;
  if(/^lock|haircap/.test(n)){o.material=new THREE.MeshStandardMaterial({color:s.color,roughness:.5,side:THREE.DoubleSide})}
  if(/^(skull|ear\d|ear_?\d|jacket|sleeve|songket|leg|upper|sole|palm|finger|thumb|collar|nose)/.test(n)||/^ear-?1/.test(n))outline(o,/finger|thumb|palm|nose/.test(n)?.012:.022);
  if(n.startsWith('haircap'))outline(o,.015);
 }
 const get=n=>g.scene.getObjectByName(n); 
 for(const n of ['lidR','lidL'])get(n).visible=false;
 return {root:g.scene,get};
}
export function lights(sc){sc.add(new THREE.HemisphereLight(0xffffff,0xc9a48a,1.5));
 const d=new THREE.DirectionalLight(0xfff1e2,1.55);d.position.set(-5,11,9);sc.add(d);
 const r=new THREE.DirectionalLight(0xbfd4ff,.7);r.position.set(8,7,-6);sc.add(r);return d}
