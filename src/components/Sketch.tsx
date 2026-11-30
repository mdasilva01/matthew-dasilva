import type { Project } from "@/lib/content";

// Small blue-pencil sketches for the project cards, drawn from the maths
// each project is about. All 200 x 110.

const W = 200;
const H = 110;

function path(points: [number, number][]) {
  return points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
}

function range(n: number) {
  return Array.from({ length: n }, (_, i) => i);
}

// A figure-eight path, an arrow, and the cam that traces it: the radius
// follows the path's distance from the centre as the cam turns.
function CamSketch() {
  const eight = range(121).map((i): [number, number] => {
    const t = (i / 120) * Math.PI * 2;
    const d = 1 + Math.sin(t) ** 2;
    return [48 + (34 * Math.cos(t)) / d, 55 + (34 * Math.sin(t) * Math.cos(t)) / d];
  });
  const cam = range(181).map((i): [number, number] => {
    const t = (i / 180) * Math.PI * 2;
    const r = 30 + 9 * Math.cos(2 * t) + 4 * Math.sin(3 * t);
    return [150 + r * Math.cos(t), 55 + r * Math.sin(t)];
  });
  return (
    <>
      <path d={path(eight)} />
      <path d="M 92 55 L 108 55 M 102 50 L 108 55 L 102 60" />
      <path d={path(cam)} />
      <circle cx={150} cy={55} r={4} />
      <path d="M 150 55 L 150 14" strokeDasharray="3 3" />
    </>
  );
}

// Stations and lines: a small graph.
function GraphSketch() {
  const nodes: [number, number][] = [
    [30, 30], [70, 22], [110, 40], [150, 26], [178, 60], [140, 82], [96, 76], [52, 84], [28, 64], [118, 60],
  ];
  const edges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0], [2, 9], [9, 5], [1, 9], [6, 9]];
  return (
    <>
      {edges.map(([a, b]) => (
        <path key={`${a}-${b}`} d={path([nodes[a], nodes[b]])} />
      ))}
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4.5} className="sketch-fill" />
      ))}
    </>
  );
}

// A noisy signal above the clean one pulled out of it.
function SignalSketch() {
  const noisy = range(101).map((i): [number, number] => {
    const x = 10 + i * 1.8;
    return [x, 32 + 10 * Math.sin(i * 0.35) + 7 * Math.sin(i * 2.3 + 1) + 4 * Math.sin(i * 5.1)];
  });
  const clean = range(101).map((i): [number, number] => [10 + i * 1.8, 80 + 12 * Math.sin(i * 0.35)]);
  return (
    <>
      <path d={path(noisy)} />
      <path d="M 100 50 L 100 62 M 95 57 L 100 62 L 105 57" />
      <path d={path(clean)} />
    </>
  );
}

// A waveform on a little screen, and two knobs.
function SynthSketch() {
  const wave = range(81).map((i): [number, number] => {
    const t = i / 80;
    return [18 + t * 120, 55 - 24 * Math.sin(t * Math.PI * 4) * Math.exp(-t * 1.2)];
  });
  return (
    <>
      <rect x={10} y={20} width={136} height={70} rx={6} />
      <path d={path(wave)} />
      <circle cx={170} cy={36} r={13} />
      <path d="M 170 36 L 178 28" />
      <circle cx={170} cy={76} r={13} />
      <path d="M 170 76 L 160 70" />
    </>
  );
}

// An attention map: a grid of shaded squares, strongest near the diagonal.
function AttentionSketch() {
  const n = 7;
  const size = 12;
  return (
    <>
      {range(n).flatMap((row) =>
        range(n).map((col) => {
          const weight = Math.exp(-((row - col - (row > 3 ? 1 : 0)) ** 2) / 1.2);
          return <rect key={`${row}-${col}`} x={58 + col * size} y={12 + row * size} width={size} height={size} className="sketch-fill" style={{ fillOpacity: 0.08 + weight * 0.7 }} />;
        })
      )}
    </>
  );
}

const sketches = { cam: CamSketch, graph: GraphSketch, signal: SignalSketch, synth: SynthSketch, attention: AttentionSketch };

export function Sketch({ kind }: { kind: Project["sketch"] }) {
  const Drawing = sketches[kind];
  return (
    <svg className="sketch" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <Drawing />
    </svg>
  );
}
