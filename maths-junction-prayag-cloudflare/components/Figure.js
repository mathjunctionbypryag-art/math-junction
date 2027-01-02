// Drawings used inside study notes. A note asks for one with a short line such as
//   @mind Center | A | B | C      @timeline 1857: Revolt | 1885: INC      @tri base | height | hypotenuse
// and the drawing is made here, so notes stay short and every picture matches the site's look.
const W = 640;
const COL = ["#0071e3", "#bf5af2", "#ff375f", "#ff9f0a", "#30b0c7", "#34c759", "#8e8e93", "#5e5ce6"];
const parts = (s) => s.split("|").map((x) => x.trim()).filter(Boolean);
const pair = (s) => { const i = s.lastIndexOf(":"); return i < 0 ? [s.trim(), ""] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; };
const tw = (s, f = 20) => Math.max(44, [...String(s)].length * f * 0.62 + 24);
const clampX = (x, w) => Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, x));

const Svg = ({ h, label, children, narrow }) => (
  <svg className={"fig" + (narrow ? " narrow" : "")} viewBox={`0 0 ${W} ${h}`} role="img" aria-label={label}>{children}</svg>
);
const T = ({ x, y, children, size = 20, anchor = "middle", bold, fill = "var(--tx)" }) => (
  <text x={x} y={y} fontSize={size} textAnchor={anchor} fontWeight={bold ? 700 : 400} fill={fill} dominantBaseline="middle">{children}</text>
);
const Pill = ({ x, y, text, fill, h = 42, w, size = 20 }) => {
  const ww = w || tw(text, size), cx = clampX(x, ww);
  return (
    <g>
      <rect x={cx - ww / 2} y={y - h / 2} width={ww} height={h} rx={h / 2} fill={fill || "var(--card)"} stroke={fill || "var(--line)"} strokeWidth="1.5" />
      <T x={cx} y={y + 1} size={size} fill={fill ? "#fff" : "var(--tx)"} bold={Boolean(fill)}>{text}</T>
    </g>
  );
};
const S = { stroke: "var(--tx)", strokeWidth: 2, fill: "none" };
const D = { stroke: "var(--mut)", strokeWidth: 1.5, fill: "none", strokeDasharray: "6 5" };

function Mind({ arg }) {
  const [c, ...n] = parts(arg), h = n.length <= 4 ? 250 : 340, cy = h / 2, rx = 215, ry = cy - 34;
  const pts = n.map((t, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n.length; return [clampX(320 + rx * Math.cos(a), tw(t)), cy + ry * Math.sin(a), t]; });
  return (
    <Svg h={h} label={`${c}: ${n.join(", ")}`}>
      {pts.map(([x, y], i) => <line key={i} x1="320" y1={cy} x2={x} y2={y} stroke={COL[i % 8]} strokeWidth="2" opacity=".55" />)}
      {pts.map(([x, y, t], i) => <Pill key={i} x={x} y={y} text={t} />)}
      <Pill x={320} y={cy} text={c} fill="#0071e3" h={50} size={21} w={tw(c, 21) + 14} />
    </Svg>
  );
}

function Pie({ arg }) {
  const d = parts(arg).map(pair).map(([l, v]) => [l, parseFloat(v) || 0]), sum = d.reduce((a, x) => a + x[1], 0) || 1;
  let a = -Math.PI / 2;
  const h = Math.max(260, 60 + d.length * 34);
  return (
    <Svg h={h} label={d.map(([l, v]) => `${l} ${v}`).join(", ")}>
      {d.map(([l, v], i) => {
        const b = a + (v / sum) * 2 * Math.PI, big = b - a > Math.PI ? 1 : 0;
        const p = v >= sum ? <circle key={i} cx="150" cy="130" r="110" fill={COL[i % 8]} />
          : <path key={i} fill={COL[i % 8]} stroke="var(--card)" strokeWidth="2" d={`M150 130 L${150 + 110 * Math.cos(a)} ${130 + 110 * Math.sin(a)} A110 110 0 ${big} 1 ${150 + 110 * Math.cos(b)} ${130 + 110 * Math.sin(b)} Z`} />;
        a = b;
        return p;
      })}
      {d.map(([l, v], i) => (
        <g key={i}><rect x="290" y={34 + i * 34} width="18" height="18" rx="4" fill={COL[i % 8]} /><T x={316} y={44 + i * 34} anchor="start" size={19}>{l}: {v} ({Math.round((v / sum) * 1000) / 10}%)</T></g>
      ))}
    </Svg>
  );
}

function Percent({ arg }) {
  const n = Math.max(0, Math.min(100, Math.round(parseFloat(arg) || 0)));
  return (
    <Svg h={270} label={`${n} out of 100`}>
      {Array.from({ length: 100 }, (_, i) => (
        <rect key={i} x={40 + (i % 10) * 24} y={15 + Math.floor(i / 10) * 24} width="21" height="21" rx="4" fill={i < n ? "#0071e3" : "none"} stroke={i < n ? "#0071e3" : "var(--line)"} />
      ))}
      <T x={330} y={110} anchor="start" size={44} bold>{n}%</T>
      <T x={330} y={156} anchor="start" fill="var(--mut)">100 में से {n} हिस्से</T>
      <T x={330} y={182} anchor="start" fill="var(--mut)">= {n}/100 = {n / 100}</T>
    </Svg>
  );
}

function Tri({ arg }) {
  const [b = "आधार", p = "लंब", hy = "कर्ण", ang] = parts(arg);
  return (
    <Svg h={280} label={`Right triangle: ${b}, ${p}, ${hy}`}>
      <path d="M120 230 L480 230 L480 50 Z" {...S} fill="#0071e31a" />
      <path d="M458 230 L458 208 L480 208" {...S} strokeWidth="1.5" />
      <T x={300} y={254}>{b}</T>
      <T x={492} y={140} anchor="start">{p}</T>
      <T x={286} y={124} anchor="end">{hy}</T>
      {ang && <><path d="M176 230 A56 56 0 0 0 170 205" {...S} strokeWidth="1.5" /><T x={198} y={214} anchor="start">{ang}</T></>}
    </Svg>
  );
}

function Shape({ arg }) {
  const sp = arg.indexOf(" "), kind = (sp < 0 ? arg : arg.slice(0, sp)).toLowerCase(), [a = "", b = "", c = ""] = parts(sp < 0 ? "" : arg.slice(sp + 1));
  const F = "#0071e31a";
  let g = null;
  if (kind === "rect" || kind === "square") {
    const w = kind === "square" ? 170 : 300, x = 320 - w / 2;
    g = <><rect x={x} y="50" width={w} height="170" {...S} fill={F} /><T x={320} y={244}>{a}</T><T x={x + w + 12} y={135} anchor="start">{kind === "square" ? a : b}</T></>;
  } else if (kind === "circle" || kind === "sphere") {
    g = <><circle cx="320" cy="135" r="100" {...S} fill={F} />{kind === "sphere" && <ellipse cx="320" cy="135" rx="100" ry="28" {...D} />}<line x1="320" y1="135" x2="420" y2="135" {...S} /><circle cx="320" cy="135" r="4" fill="var(--tx)" /><T x={370} y={120}>{a}</T></>;
  } else if (kind === "cube" || kind === "cuboid") {
    const w = kind === "cube" ? 150 : 230, hh = kind === "cube" ? 150 : 120, x = 300 - w / 2, y = 80, o = 56;
    g = <>
      <path d={`M${x} ${y} l${o} -${o * 0.6} h${w} l-${o} ${o * 0.6} Z M${x + w} ${y} l${o} -${o * 0.6} v${hh} l-${o} ${o * 0.6} Z`} {...S} fill={F} />
      <rect x={x} y={y} width={w} height={hh} {...S} fill={F} />
      <T x={x + w / 2} y={y + hh + 22}>{a}</T><T x={x + w + o + 12} y={y + hh / 2 - 10} anchor="start">{kind === "cube" ? a : c}</T><T x={x + w + o / 2 + 14} y={y + hh + 2} anchor="start">{kind === "cube" ? a : b}</T>
    </>;
  } else if (kind === "cylinder") {
    g = <><path d="M230 70 V210 M410 70 V210" {...S} /><rect x="230" y="70" width="180" height="140" fill={F} /><ellipse cx="320" cy="70" rx="90" ry="24" {...S} fill="var(--card)" /><path d="M230 210 A90 24 0 0 0 410 210" {...S} /><path d="M230 210 A90 24 0 0 1 410 210" {...D} /><line x1="320" y1="70" x2="410" y2="70" {...S} strokeWidth="1.5" /><T x={365} y={56}>{a}</T><T x={422} y={140} anchor="start">{b}</T></>;
  } else if (kind === "cone") {
    g = <><path d="M230 215 L320 45 L410 215" {...S} fill={F} /><path d="M230 215 A90 24 0 0 0 410 215" {...S} fill={F} /><path d="M230 215 A90 24 0 0 1 410 215" {...D} /><line x1="320" y1="45" x2="320" y2="215" {...D} /><line x1="320" y1="215" x2="410" y2="215" {...S} strokeWidth="1.5" /><T x={365} y={230}>{a}</T><T x={308} y={140} anchor="end">{b}</T><T x={378} y={120} anchor="start">{c}</T></>;
  } else {
    g = <><path d="M130 225 L510 225 L390 55 Z" {...S} fill={F} /><line x1="390" y1="55" x2="390" y2="225" {...D} /><T x={320} y={248}>{a}</T><T x={400} y={150} anchor="start">{b}</T></>;
  }
  return <Svg h={270} label={`${kind} ${a} ${b} ${c}`}>{g}</Svg>;
}

function Venn({ arg }) {
  const [kind, ...n] = arg.trim().split(/\s+/), k = kind.toLowerCase(), [a = "A", b = "B", c = "C"] = n.join(" ").split(",").map((x) => x.trim());
  const ring = (cx, cy, r, i) => <circle cx={cx} cy={cy} r={r} fill={COL[i] + "26"} stroke={COL[i]} strokeWidth="2.5" />;
  let g;
  if (k === "all") g = <>{ring(320, 135, 112, 0)}{ring(292, 150, 56, 2)}<T x={292} y={150} bold>{a}</T><T x={372} y={76} bold>{b}</T></>;
  else if (k === "some") g = <>{ring(262, 135, 98, 2)}{ring(378, 135, 98, 0)}<T x={214} y={135} bold>{a}</T><T x={426} y={135} bold>{b}</T><T x={320} y={135} size={17} fill="var(--mut)">दोनों</T></>;
  else if (k === "no") g = <>{ring(190, 135, 92, 2)}{ring(450, 135, 92, 0)}<T x={190} y={135} bold>{a}</T><T x={450} y={135} bold>{b}</T></>;
  else g = <>{ring(320, 135, 120, 3)}{ring(308, 146, 82, 0)}{ring(296, 156, 42, 2)}<T x={296} y={156} bold>{a}</T><T x={352} y={104} bold>{b}</T><T x={404} y={62} bold>{c}</T></>;
  return <Svg h={270} label={`Venn ${k}: ${a}, ${b}${k === "chain" ? ", " + c : ""}`}>{g}</Svg>;
}

function Tree({ arg }) {
  const rows = [], edges = [];
  const find = (name) => { for (let r = 0; r < rows.length; r++) { const i = rows[r].findIndex((x) => x === name || x.split("+").map((y) => y.trim()).includes(name)); if (i >= 0) return [r, i]; } return null; };
  parts(arg).forEach((seg) => {
    const [p, kids = ""] = seg.split(">").map((x) => x.trim());
    let at = find(p) || find(p.split("+")[0].trim());
    if (!at) { (rows[0] ||= []).push(p); at = [0, rows[0].length - 1]; } else if (p.includes("+")) rows[at[0]][at[1]] = p;
    kids.split(",").map((x) => x.trim()).filter(Boolean).forEach((k) => { (rows[at[0] + 1] ||= []).push(k); edges.push([at[0], at[1], at[0] + 1, rows[at[0] + 1].length - 1]); });
  });
  const X = (r, i) => ((i + 1) * W) / (rows[r].length + 1), Y = (r) => 40 + r * 86;
  return (
    <Svg h={Y(rows.length - 1) + 40} label={"Family tree: " + rows.map((r) => r.join(", ")).join(" / ")}>
      {edges.map(([r, i, r2, j], k) => { const m = (Y(r) + Y(r2)) / 2; return <path key={k} d={`M${X(r, i)} ${Y(r) + 18} V${m} H${X(r2, j)} V${Y(r2) - 18}`} {...S} stroke="var(--mut)" strokeWidth="1.5" />; })}
      {rows.map((row, r) => row.map((t, i) => <Pill key={r + "-" + i} x={X(r, i)} y={Y(r)} text={t.replace("+", " + ")} size={18} fill={r === 0 ? "#0071e3" : undefined} />))}
    </Svg>
  );
}

function Route({ arg }) {
  const V = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
  const mv = parts(arg).map((x) => x.split(/\s+/)), pts = [[0, 0]];
  mv.forEach(([d, n]) => { const v = V[(d || "N")[0].toUpperCase()] || V.N, [x, y] = pts[pts.length - 1]; pts.push([x + v[0] * (parseFloat(n) || 0), y + v[1] * (parseFloat(n) || 0)]); });
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), sx = Math.max(...xs) - x0 || 1, sy = Math.max(...ys) - y0 || 1;
  const k = Math.min(340 / sx, 180 / sy), P = ([x, y]) => [110 + (340 - sx * k) / 2 + (x - x0) * k, 50 + (180 - sy * k) / 2 + (y - y0) * k];
  const q = pts.map(P), end = q[q.length - 1], [ex, ey] = pts[pts.length - 1], dist = Math.round(Math.hypot(ex, ey) * 100) / 100;
  return (
    <Svg h={290} label={"Route: " + mv.map((m) => m.join(" ")).join(", ")}>
      <line x1={q[0][0]} y1={q[0][1]} x2={end[0]} y2={end[1]} {...D} stroke="#ff375f" />
      <polyline points={q.map((p) => p.join(",")).join(" ")} {...S} stroke="#0071e3" strokeWidth="3" strokeLinejoin="round" />
      {q.slice(1).map((p, i) => <T key={i} x={(p[0] + q[i][0]) / 2 + (q[i][0] === p[0] ? 14 : 0)} y={(p[1] + q[i][1]) / 2 - (q[i][1] === p[1] ? 13 : 0)} anchor={q[i][0] === p[0] ? "start" : "middle"} size={19}>{mv[i][1]} {mv[i][2] || "km"}</T>)}
      <circle cx={q[0][0]} cy={q[0][1]} r="7" fill="#34c759" /><circle cx={end[0]} cy={end[1]} r="7" fill="#ff375f" />
      <T x={40} y={262} anchor="start" size={19}><tspan fill="#34c759">●</tspan> शुरू   <tspan fill="#ff375f">●</tspan> अंत   सीधी दूरी = {dist} {mv[0]?.[2] || "km"}</T>
      <g transform="translate(565 70)"><path d="M0 -34 V34 M-34 0 H34" {...S} strokeWidth="1.5" /><path d="M0 -40 l-6 12 h12 Z" fill="var(--tx)" /><T x={0} y={-52} bold>N</T><T x={0} y={48} size={17}>S</T><T x={46} y={0} size={17}>E</T><T x={-46} y={0} size={17}>W</T></g>
    </Svg>
  );
}

function Seats({ arg }) {
  const [head, note] = parts(arg), sp = head.indexOf(" "), kind = head.slice(0, sp).toLowerCase(), names = head.slice(sp + 1).split(",").map((x) => x.trim()).filter(Boolean);
  if (kind === "row") {
    return (
      <Svg h={note ? 130 : 100} label={"Row: " + names.join(", ")}>
        <line x1="40" y1="50" x2="600" y2="50" {...D} />
        {names.map((n, i) => <Pill key={i} x={((i + 1) * W) / (names.length + 1)} y={50} text={n} w={Math.min(110, tw(n))} fill={COL[i % 8]} />)}
        <T x={40} y={16} anchor="start" size={17} fill="var(--mut)">बायाँ (Left)</T><T x={600} y={16} anchor="end" size={17} fill="var(--mut)">दायाँ (Right)</T>
        {note && <T x={320} y={108} size={19} fill="var(--mut)">{note}</T>}
      </Svg>
    );
  }
  return (
    <Svg h={note ? 330 : 300} label={"Circle, clockwise from top: " + names.join(", ")}>
      <circle cx="320" cy="150" r="70" fill="#0071e314" stroke="var(--line)" strokeWidth="2" /><T x={320} y={150} size={17} fill="var(--mut)">मेज़</T>
      <path d="M392 58 A118 118 0 0 1 436 120" {...S} stroke="var(--mut)" strokeWidth="1.5" /><path d="M436 120 l-11 -7 l12 -5 Z" fill="var(--mut)" />
      {names.map((n, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / names.length; return <Pill key={i} x={320 + 116 * Math.cos(a)} y={150 + 116 * Math.sin(a)} text={n} w={Math.min(110, tw(n))} fill={COL[i % 8]} />; })}
      {note && <T x={320} y={310} size={19} fill="var(--mut)">{note}</T>}
    </Svg>
  );
}

function Clock({ arg }) {
  const [h, m] = arg.trim().split(":").map((x) => parseInt(x, 10) || 0), am = m * 6, ah = (h % 12) * 30 + m * 0.5;
  let ang = Math.abs(ah - am); if (ang > 180) ang = 360 - ang;
  const hand = (a, len, wd, col) => { const r = ((a - 90) * Math.PI) / 180; return <line x1="320" y1="135" x2={320 + len * Math.cos(r)} y2={135 + len * Math.sin(r)} stroke={col} strokeWidth={wd} strokeLinecap="round" />; };
  return (
    <Svg h={290} label={`Clock ${h}:${String(m).padStart(2, "0")}, angle ${ang} degrees`}>
      <circle cx="320" cy="135" r="108" fill="var(--card)" stroke="var(--tx)" strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => { const r = ((i * 30 - 90) * Math.PI) / 180; return <g key={i}><line x1={320 + 96 * Math.cos(r)} y1={135 + 96 * Math.sin(r)} x2={320 + 106 * Math.cos(r)} y2={135 + 106 * Math.sin(r)} stroke="var(--tx)" strokeWidth="2" /><T x={320 + 80 * Math.cos(r)} y={136 + 80 * Math.sin(r)} size={19}>{i || 12}</T></g>; })}
      {hand(ah, 56, 6, "var(--tx)")}{hand(am, 86, 4, "#0071e3")}<circle cx="320" cy="135" r="6" fill="#ff375f" />
      <T x={320} y={268}>{h}:{String(m).padStart(2, "0")} पर सुइयों के बीच कोण = {ang}°</T>
    </Svg>
  );
}

const clean = (s) => s.replace(/<\s*\/?\s*(script|foreignObject|iframe|object|embed)[^>]*>/gi, "").replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/(href|xlink:href)\s*=\s*("\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, "");

export default function Figure({ name, arg }) {
  switch (name) {
    case "mind": return <Mind arg={arg} />;
    case "pie": return <Pie arg={arg} />;
    case "percent": return <Percent arg={arg} />;
    case "tri": return <Tri arg={arg} />;
    case "shape": return <Shape arg={arg} />;
    case "venn": return <Venn arg={arg} />;
    case "tree": return <Tree arg={arg} />;
    case "path": return <Route arg={arg} />;
    case "seats": return <Seats arg={arg} />;
    case "clock": return <Clock arg={arg} />;
    case "timeline":
      return <ol className="tl">{parts(arg).map((x, i) => { const j = x.indexOf(":"); return <li key={i}><b>{x.slice(0, j).trim()}</b><span>{x.slice(j + 1).trim()}</span></li>; })}</ol>;
    case "flow":
      return <div className="flowx">{arg.split("->").map((x, i) => <span key={i}>{i > 0 && <i>→</i>}<b>{x.trim()}</b></span>)}</div>;
    case "bar": {
      const [title, ...rows] = parts(arg), d = rows.map(pair).map(([l, v]) => [l, parseFloat(v) || 0, v]), max = Math.max(...d.map((x) => x[1]), 1);
      return <div className="barx"><b>{title}</b>{d.map(([l, v, raw], i) => <div key={i}><span>{l}</span><i><em style={{ width: (v / max) * 100 + "%", background: COL[i % 8] }} /></i><span>{raw}</span></div>)}</div>;
    }
    case "series": {
      const [nums, gaps = ""] = parts(arg), n = nums.split(",").map((x) => x.trim()), g = gaps.split(",").map((x) => x.trim());
      return <div className="serx">{n.map((x, i) => <span key={i}><b className={x === "?" ? "q" : ""}>{x}</b>{i < n.length - 1 && <i>{g[i] || "→"}</i>}</span>)}</div>;
    }
    case "svg": return <div className="fig raw" dangerouslySetInnerHTML={{ __html: clean(arg) }} />;
    default: return <p className="placeholder" data-bad="1">[{name}]</p>;
  }
}
