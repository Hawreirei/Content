// World 2 — Motion Canvas: clean flat vector shapes, smooth motion, a live "code card".
import {makeScene2D, Circle, Rect, Txt, Node, Line} from '@motion-canvas/2d';
import {createRef, createSignal, Color} from '@motion-canvas/core';
import {W, H, FPS, N, charState} from '../../../timing.js';

const GROUND_Y = 0.8 * H - H / 2; // 126
const R = 0.24 * H * 0.38;         // body radius ≈ 38

const C = {
  skyTop: '#7cc8f5', skyBot: '#d6f0ff', sun: '#ffd23f',
  hill1: '#b8e08a', hill2: '#8fcf5c', hill3: '#5fb548', path: '#fff3d6',
  oren: '#ff7a2f', orenDark: '#e2601a', eye: '#1d1b26', leaf: '#4cc35c', feet: '#3b2b2b',
  card: '#1e1f2b', code: '#e7e7f0', kw: '#ff79c6', fn: '#8be9fd', num: '#ffb86c', dim: '#6b6f8a',
};

const CODE = [
  ['// world 2 · motion canvas', ''],
  ['yield*', 'oren.walkTo(540)'],
  ['yield*', 'oren.hop()'],
  ['yield*', 'oren.walkTo(1200)'],
];

export default makeScene2D(function* (view) {
  const t = createSignal(0);
  const st = () => charState(t(), 1);

  // sky: horizontal bands for a flat gradient look
  const bands = 7;
  for (let i = 0; i < bands; i++) {
    const c = Color.lerp(C.skyTop, C.skyBot, i / (bands - 1));
    view.add(<Rect width={W} height={H * 0.75 / bands + 1} y={-H / 2 + (i + 0.5) * H * 0.75 / bands} fill={c} />);
  }
  view.add(<Rect width={W} height={H} y={H * 0.5} fill={C.skyBot} />);

  // sun with rotating ray ring
  const sun = createRef<Node>();
  view.add(
    <Node ref={sun} x={150} y={-105}>
      {Array.from({length: 12}, (_, i) => (
        <Rect width={10} height={22} radius={5} fill={C.sun} opacity={0.7}
              x={Math.cos((i / 12) * Math.PI * 2) * 58} y={Math.sin((i / 12) * Math.PI * 2) * 58}
              rotation={(i / 12) * 360 + 90} />
      ))}
      <Circle size={78} fill={C.sun} />
    </Node>,
  );

  // clouds (pill shapes)
  const clouds: {node: ReturnType<typeof createRef<Node>>; x0: number; v: number}[] = [];
  [[-380, -130, 1.0], [-40, -160, 1.25], [250, -70, 0.8], [620, -140, 1.1]].forEach(([x, y, s], i) => {
    const ref = createRef<Node>();
    view.add(
      <Node ref={ref} x={x} y={y} scale={s}>
        <Rect width={150} height={40} radius={20} fill={'#ffffff'} y={14} />
        <Circle size={64} fill={'#ffffff'} x={-30} y={0} />
        <Circle size={80} fill={'#ffffff'} x={16} y={-8} />
        <Rect width={120} height={8} radius={4} fill={'#e3f1fb'} y={30} />
      </Node>,
    );
    clouds.push({node: ref, x0: x, v: 16 + i * 4});
  });

  // hills as big flat circles
  view.add(<Circle size={1200} fill={C.hill1} x={-380} y={GROUND_Y + 520} />);
  view.add(<Circle size={1300} fill={C.hill1} x={520} y={GROUND_Y + 560} />);
  view.add(<Circle size={1500} fill={C.hill2} x={80} y={GROUND_Y + 700} />);

  // lollipop trees
  [[-420, 0.9], [-170, 0.7], [210, 0.8], [440, 1.0]].forEach(([x, s]) => {
    const y = GROUND_Y - 70 + (1 - s) * 30;
    view.add(
      <Node x={x} y={y} scale={s}>
        <Rect width={10} height={60} radius={5} fill={'#8a6a4f'} y={20} />
        <Circle size={70} fill={C.hill3} y={-22} />
        <Circle size={22} fill={'#ffffff'} opacity={0.25} x={-14} y={-36} />
      </Node>,
    );
  });

  // ground + dashed path
  view.add(<Rect width={W} height={140} y={GROUND_Y + 70 - 8} fill={C.hill3} />);
  const dash = createSignal(0);
  view.add(
    <Line points={[[-W / 2 - 20, GROUND_Y + 6], [W / 2 + 20, GROUND_Y + 6]]}
          stroke={C.path} lineWidth={8} lineCap={'round'} lineDash={[26, 22]} lineDashOffset={() => -dash()} opacity={0.9} />,
  );
  // flowers
  for (let i = 0; i < 22; i++) {
    const x = -W / 2 + ((i * 97) % W);
    const y = GROUND_Y + 30 + ((i * 37) % 60);
    view.add(<Circle size={9} fill={['#ffffff', '#ffd23f', '#ff8fb1'][i % 3]} x={x} y={y} />);
  }

  // ---- Oren
  const oren = createRef<Node>();
  const body = createRef<Node>();
  const footL = createRef<Circle>();
  const footR = createRef<Circle>();
  const armL = createRef<Node>();
  const armR = createRef<Node>();
  const face = createRef<Node>();
  const shadow = createRef<Circle>();
  view.add(<Circle ref={shadow} width={70} height={12} fill={'#000000'} opacity={0.15} y={GROUND_Y + 4} />);
  view.add(
    <Node ref={oren}>
      <Circle ref={footL} width={36} height={20} fill={C.feet} />
      <Circle ref={footR} width={36} height={20} fill={C.feet} />
      <Node ref={body}>
        <Node ref={armL} x={-R * 0.92} y={6}><Circle width={18} height={30} fill={C.orenDark} y={12} /></Node>
        <Node ref={armR} x={R * 0.92} y={6}><Circle width={18} height={30} fill={C.orenDark} y={12} /></Node>
        <Rect width={4} height={20} fill={C.leaf} y={-R - 8} radius={2} />
        <Circle width={30} height={14} fill={C.leaf} x={12} y={-R - 18} rotation={-25} />
        <Circle width={R * 2} height={R * 2.1} fill={C.oren} />
        <Circle width={R * 1.2} height={R * 0.9} fill={'#ffffff'} opacity={0.18} x={-10} y={-14} />
        <Node ref={face}>
          {[-1, 1].map(s => (
            <Node x={s * R * 0.32} y={-R * 0.08}>
              <Circle width={R * 0.22} height={R * 0.32} fill={C.eye} />
              <Circle size={R * 0.09} fill={'#ffffff'} x={2} y={-4} />
              <Circle width={R * 0.26} height={R * 0.12} fill={'#ff5f6d'} opacity={0.55} x={s * 4} y={R * 0.28} />
            </Node>
          ))}
          <Line points={[[-6, R * 0.2], [0, R * 0.27], [6, R * 0.2]]} stroke={C.eye} lineWidth={3} lineCap={'round'} radius={6} />
        </Node>
      </Node>
    </Node>,
  );

  // ---- code card (top right)
  const lines: ReturnType<typeof createRef<Rect>>[] = [];
  view.add(
    <Rect x={W / 2 - 190} y={-H / 2 + 92} width={340} height={136} radius={14} fill={C.card} opacity={0.94}
          layout direction={'column'} padding={[14, 16]} gap={4} shadowBlur={18} shadowColor={'#00000055'}>
      <Rect layout gap={6} marginBottom={4}>
        {['#ff5f57', '#febc2e', '#28c840'].map(c => <Circle size={10} fill={c} />)}
      </Rect>
      {CODE.map(([kw, fn], i) => {
        const r = createRef<Rect>();
        lines.push(r);
        return (
          <Rect ref={r} layout gap={9} radius={6} padding={[2, 6]} fill={'#ffffff00'}>
            <Txt fontFamily={'DejaVu Sans Mono'} fontSize={15} fill={i === 0 ? C.dim : C.kw} text={kw} />
            <Txt fontFamily={'DejaVu Sans Mono'} fontSize={15} fill={C.fn} text={fn} />
          </Rect>
        );
      })}
    </Rect>,
  );

  for (let f = 0; f < N; f++) {
    const time = f / FPS;
    t(time);
    const s = st();
    sun().rotation(time * 12);
    for (const c of clouds) {
      const span = W + 400;
      const x = ((c.x0 + W / 2 + 200 - time * c.v) % span + span) % span - W / 2 - 200;
      c.node().x(x);
    }
    dash(time * 20);
    const active = !s.present ? -1 : s.u < 0.4 ? 1 : s.u < 0.6 ? 2 : 3;
    lines.forEach((l, i) => l().fill(i === active ? '#ffffff22' : '#ffffff00'));

    if (!s.present) {
      oren().opacity(0);
      shadow().opacity(0);
    } else {
      oren().opacity(1);
      const x = s.x * W - W / 2;
      const bob = s.moving ? Math.abs(Math.sin(s.phase)) * 4 : 0;
      const hop = s.hop * 0.24 * H;
      const sq = 1 + 0.08 * s.hop;
      oren().position([x, 0]);
      body().position([0, GROUND_Y - 0.2 * R - R * 1.05 - bob - hop]);
      body().scale([1 / Math.sqrt(sq), sq]);
      face().x(s.moving ? R * 0.22 : 0);
      shadow().x(x).opacity(0.15 * (1 - s.hop * 0.8)).scale(1 - s.hop * 0.5);
      [footL(), footR()].forEach((ft, i) => {
        const k = s.moving ? Math.sin(s.phase + i * Math.PI) : 0;
        ft.position([(i - 0.5) * 0.55 * R + k * 0.35 * R, GROUND_Y - 8 - Math.max(0, k) * 0.25 * R - hop]);
      });
      armL().rotation(s.moving ? Math.sin(s.phase) * 30 : 0);
      armR().rotation(s.moving ? -Math.sin(s.phase) * 30 : 0);
    }
    yield;
  }
});
