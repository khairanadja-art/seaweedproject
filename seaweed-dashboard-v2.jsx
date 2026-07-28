import React, { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from "recharts";

/* ---------------------------------------------------------------
   DESIGN TOKENS
--------------------------------------------------------------- */
const INK = "#0a2b2e";
const PAPER = "#f6f8f7";
const CARD = "#ffffff";
const LINE = "#e2e8e6";
const TEAL_DEEP = "#0d5c63";
const TEAL_MUTE = "#6b8f8c";

const SPECIES = ["Cottonii", "Gracilaria", "Spinosum", "Sargassum"];
const SPECIES_COLOR = {
  Cottonii: "#0d5c63",
  Gracilaria: "#e0a458",
  Spinosum: "#5b6ee1",
  Sargassum: "#d9694f",
};

const REGIONS = ["North Kalimantan", "South Sulawesi", "Southeast Sulawesi", "NTB", "NTT", "Southeast Maluku"];
const REGION_POS = {
  "North Kalimantan": { x: 14, y: 14 },
  "South Sulawesi": { x: 39, y: 46 },
  "Southeast Sulawesi": { x: 49, y: 41 },
  "NTB": { x: 43, y: 72 },
  "NTT": { x: 60, y: 74 },
  "Southeast Maluku": { x: 80, y: 50 },
};
const REGION_SPECIES = {
  "North Kalimantan": ["Cottonii", "Gracilaria"],
  "South Sulawesi": ["Cottonii", "Gracilaria"],
  "Southeast Sulawesi": ["Cottonii"],
  "NTB": ["Cottonii", "Spinosum"],
  "NTT": ["Cottonii", "Spinosum", "Sargassum"],
  "Southeast Maluku": ["Cottonii", "Spinosum"],
};
const REGION_FACILITIES = {
  "North Kalimantan": 1, "South Sulawesi": 1, "Southeast Sulawesi": 0,
  "NTB": 1, "NTT": 2, "Southeast Maluku": 1,
};

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const WET = new Set(["Nov","Dec","Jan","Feb","Mar"]);
const BASE_CAP = { Cottonii: 6200, Gracilaria: 5100, Spinosum: 4300, Sargassum: 2600 };
const BASE_PRICE = { Cottonii: 11000, Gracilaria: 9200, Spinosum: 10100, Sargassum: 8400 };

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(1337);

const RAW = [];
REGIONS.forEach((region) => {
  REGION_SPECIES[region].forEach((species) => {
    const regionFactor = 0.75 + rnd() * 0.5;
    const peak = BASE_CAP[species] * regionFactor;
    MONTHS.forEach((month) => {
      const seasonal = WET.has(month) ? 0.78 : 1.18;
      const noise = 0.9 + rnd() * 0.2;
      const capacity = Math.round((peak / REGION_SPECIES[region].length) * seasonal * noise);
      const priceNoise = 0.94 + rnd() * 0.12;
      const price = Math.round(BASE_PRICE[species] * priceNoise);
      RAW.push({ region, species, month, season: WET.has(month) ? "Wet Season" : "Dry Season", capacity, price });
    });
  });
});

const AGGREGATORS = [
  { date: "2026-01-25", name: "Mr. Yaret Lai Nefo", region: "NTT", species: ["Cottonii", "Sargassum"], sourcing: "Farmer", support: "Drying equipment" },
  { date: "2026-01-26", name: "Mr. Haji Uda", region: "NTB", species: ["Spinosum"], sourcing: "Harvest (wild)", support: "-" },
  { date: "2026-01-26", name: "Mr. Troy Mudin", region: "NTB", species: ["Cottonii"], sourcing: "Farmer", support: "Raw materials for farmers" },
  { date: "2026-02-03", name: "Wulan Tandiabang", region: "NTT", species: ["Cottonii"], sourcing: "Farmer", support: "Transport access" },
  { date: "2026-02-10", name: "Yosef Fakdawer", region: "South Sulawesi", species: ["Cottonii", "Gracilaria"], sourcing: "Farmer", support: "Purchasing capital" },
  { date: "2026-02-18", name: "Simon Dethan", region: "NTT", species: ["Spinosum"], sourcing: "Harvest (wild)", support: "-" },
  { date: "2026-03-02", name: "Marina Tandiabang", region: "Southeast Sulawesi", species: ["Cottonii"], sourcing: "Farmer", support: "Drying facility" },
  { date: "2026-03-11", name: "Petrus Renmaur", region: "Southeast Maluku", species: ["Cottonii", "Spinosum"], sourcing: "Farmer", support: "Storage warehouse" },
  { date: "2026-03-19", name: "Marina Kaisiepo", region: "South Sulawesi", species: ["Sargassum"], sourcing: "Harvest (wild)", support: "-" },
  { date: "2026-04-02", name: "Marina Latuconsina", region: "North Kalimantan", species: ["Cottonii", "Gracilaria"], sourcing: "Farmer", support: "Transport equipment" },
  { date: "2026-04-14", name: "Habel Retraubun", region: "North Kalimantan", species: ["Gracilaria"], sourcing: "Farmer", support: "Purchasing capital" },
  { date: "2026-04-22", name: "Aditya Palamba", region: "South Sulawesi", species: ["Cottonii"], sourcing: "Farmer", support: "-" },
];

const CHALLENGES = [
  { subject: "Testing/Lab Access", value: 78 },
  { subject: "Transportation", value: 62 },
  { subject: "Weather/Drying", value: 85 },
  { subject: "Price Instability", value: 70 },
  { subject: "Financing", value: 58 },
];

/* ---------------------------------------------------------------
   SMALL UI PRIMITIVES
--------------------------------------------------------------- */
function Card({ title, subtitle, children, style }) {
  return (
    <div className="rounded-xl p-4 flex flex-col" style={{ background: CARD, border: `1px solid ${LINE}`, boxShadow: "0 1px 2px rgba(10,43,46,0.04)", ...style }}>
      {title && (
        <div className="mb-3">
          <div className="text-sm font-semibold" style={{ color: INK }}>{title}</div>
          {subtitle && <div className="text-xs" style={{ color: TEAL_MUTE }}>{subtitle}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

function KPI({ icon, value, label }) {
  return (
    <div className="flex items-center gap-3 rounded-xl px-4 py-3 flex-1 min-w-[170px]" style={{ background: CARD, border: `1px solid ${LINE}`, borderLeft: `4px solid ${TEAL_DEEP}` }}>
      <div className="text-2xl">{icon}</div>
      <div>
        <div className="text-xl font-bold leading-tight" style={{ color: INK }}>{value}</div>
        <div className="text-xs" style={{ color: TEAL_MUTE }}>{label}</div>
      </div>
    </div>
  );
}

function Dropdown({ label, options, selected, onToggle, colorMap }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onMouseLeave={() => setOpen(false)}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="text-xs font-medium px-3 py-2 rounded-lg flex items-center gap-2"
        style={{ border: `1px solid ${LINE}`, background: CARD, color: INK, minWidth: 190 }}
      >
        <span>{label}</span>
        <span style={{ color: TEAL_MUTE }}>({selected.size}/{options.length})</span>
        <span style={{ marginLeft: "auto", color: TEAL_MUTE }}>▾</span>
      </button>
      {open && (
        <div className="absolute z-20 mt-1 rounded-lg p-2" style={{ background: CARD, border: `1px solid ${LINE}`, boxShadow: "0 6px 16px rgba(10,43,46,0.14)", minWidth: 230 }}>
          {options.map((opt) => (
            <label key={opt} className="flex items-center gap-2 text-xs py-1.5 px-1.5 rounded cursor-pointer">
              <input type="checkbox" checked={selected.has(opt)} onChange={() => onToggle(opt)} />
              <span style={{ color: colorMap ? colorMap[opt] : INK }}>{opt}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

const fmtKg = (n) => `${n.toLocaleString("en-US")} kg`;
const fmtTon = (n) => `${(n / 1000).toFixed(2)} ton`;

/* ---------------------------------------------------------------
   MAIN DASHBOARD
--------------------------------------------------------------- */
export default function Dashboard() {
  const [species, setSpecies] = useState(new Set(SPECIES));
  const [regions, setRegions] = useState(new Set(REGIONS));
  const [monthFrom, setMonthFrom] = useState(0);
  const [monthTo, setMonthTo] = useState(11);
  const [hovered, setHovered] = useState(null);

  const toggleSet = (set, setter, key) => {
    const next = new Set(set);
    next.has(key) ? next.delete(key) : next.add(key);
    if (next.size > 0) setter(next);
  };
  const resetAll = () => { setSpecies(new Set(SPECIES)); setRegions(new Set(REGIONS)); setMonthFrom(0); setMonthTo(11); };

  const monthIdxRange = useMemo(() => {
    const lo = Math.min(monthFrom, monthTo), hi = Math.max(monthFrom, monthTo);
    return MONTHS.slice(lo, hi + 1);
  }, [monthFrom, monthTo]);

  const activeSpecies = SPECIES.filter((s) => species.has(s));

  const filtered = useMemo(() => RAW.filter((r) =>
    species.has(r.species) && regions.has(r.region) && monthIdxRange.includes(r.month)
  ), [species, regions, monthIdxRange]);

  const bySpecies = useMemo(() => activeSpecies.map((s) => ({
    species: s, capacity: filtered.filter((r) => r.species === s).reduce((a, r) => a + r.capacity, 0),
  })), [filtered, species]);

  const byRegion = useMemo(() => REGIONS.filter((r) => regions.has(r)).map((region) => {
    const row = { region };
    SPECIES.forEach((s) => { row[s] = filtered.filter((r) => r.region === region && r.species === s).reduce((a, r) => a + r.capacity, 0); });
    return row;
  }), [filtered, regions]);

  const bySeason = useMemo(() => {
    const seasons = [
      { key: "Wet Season", label: "Wet (Nov–Mar)" },
      { key: "Dry Season", label: "Dry (Apr–Oct)" },
    ];
    return seasons.map(({ key, label }) => {
      const row = { season: label };
      SPECIES.forEach((s) => {
        const monthsInSeason = monthIdxRange.filter((m) => (WET.has(m) ? "Wet Season" : "Dry Season") === key);
        if (!monthsInSeason.length) { row[s] = 0; return; }
        const total = monthsInSeason.reduce((sum, m) => sum + filtered.filter((r) => r.month === m && r.species === s).reduce((a, r) => a + r.capacity, 0), 0);
        row[s] = Math.round(total / monthsInSeason.length);
      });
      return row;
    });
  }, [filtered, monthIdxRange]);

  const trend = useMemo(() => monthIdxRange.map((m) => {
    const row = { month: m };
    SPECIES.forEach((s) => { row[s] = species.has(s) ? filtered.filter((r) => r.month === m && r.species === s).reduce((a, r) => a + r.capacity, 0) : null; });
    return row;
  }), [filtered, monthIdxRange, species]);

  const matrix = useMemo(() => REGIONS.filter((r) => regions.has(r)).map((region) => {
    const row = { region };
    SPECIES.forEach((s) => {
      const recs = filtered.filter((r) => r.region === region && r.species === s);
      row[s] = recs.length ? Math.round(recs.reduce((a, r) => a + r.capacity, 0) / recs.length) : null;
    });
    return row;
  }), [filtered, regions]);

  const maxCell = useMemo(() => Math.max(1, ...matrix.flatMap((row) => SPECIES.map((s) => row[s] || 0))), [matrix]);

  const avgByRegion = useMemo(() => REGIONS.filter((r) => regions.has(r)).map((region) => {
    const recs = filtered.filter((r) => r.region === region);
    return { region, avg: recs.length ? Math.round(recs.reduce((a, r) => a + r.capacity, 0) / recs.length) : 0 };
  }).sort((a, b) => b.avg - a.avg), [filtered, regions]);

  const avgByGenus = useMemo(() => activeSpecies.map((s) => {
    const recs = filtered.filter((r) => r.species === s);
    return { species: s, avg: recs.length ? Math.round(recs.reduce((a, r) => a + r.capacity, 0) / recs.length) : 0 };
  }).sort((a, b) => b.avg - a.avg), [filtered, species]);

  const genusRange = useMemo(() => activeSpecies.map((s) => {
    const recs = filtered.filter((r) => r.species === s);
    if (!recs.length) return { species: s, min: 0, range: 0, max: 0, avg: 0 };
    const caps = recs.map((r) => r.capacity);
    const min = Math.min(...caps);
    const max = Math.max(...caps);
    const avg = Math.round(caps.reduce((a, b) => a + b, 0) / caps.length);
    return { species: s, min, range: max - min, max, avg };
  }).sort((a, b) => b.avg - a.avg), [filtered, species]);

  const totalCapacity = useMemo(() => filtered.reduce((a, r) => a + r.capacity, 0), [filtered]);
  const avgPrice = useMemo(() => {
    if (!filtered.length) return 0;
    const w = filtered.reduce((a, r) => a + r.price * r.capacity, 0);
    return Math.round(w / totalCapacity);
  }, [filtered, totalCapacity]);

  const aggFiltered = useMemo(() => AGGREGATORS.filter((a) => regions.has(a.region) && a.species.some((s) => species.has(s))), [regions, species]);
  const facilityCount = useMemo(() => REGIONS.filter((r) => regions.has(r)).reduce((a, r) => a + REGION_FACILITIES[r], 0), [regions]);

  const sourcingSplit = useMemo(() => {
    const farmer = aggFiltered.filter((a) => a.sourcing === "Farmer").length;
    const wild = aggFiltered.length - farmer;
    return [{ name: "Farmer (cultivated)", value: farmer || 0.0001 }, { name: "Harvest (wild)", value: wild || 0.0001 }];
  }, [aggFiltered]);

  const bubbles = useMemo(() => REGIONS.filter((r) => regions.has(r)).map((region) => {
    const cap = filtered.filter((r) => r.region === region).reduce((a, r) => a + r.capacity, 0);
    const dominant = activeSpecies.map((s) => ({ s, v: filtered.filter((r) => r.region === region && r.species === s).reduce((a, r) => a + r.capacity, 0) })).sort((a, b) => b.v - a.v)[0];
    return { region, cap, dominant: dominant ? dominant.s : null, color: dominant && dominant.v > 0 ? SPECIES_COLOR[dominant.s] : "#c9d6d4" };
  }), [filtered, regions, species]);
  const maxBubble = Math.max(1, ...bubbles.map((b) => b.cap));
  const hoveredBubble = bubbles.find((b) => b.region === hovered);

  return (
    <div style={{ background: PAPER, minHeight: "100vh", fontFamily: "Inter, ui-sans-serif, system-ui" }} className="p-5">
      {/* HEADER */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: INK }}>Seaweed Supply Intelligence Dashboard</h1>
          <p className="text-sm" style={{ color: TEAL_MUTE }}>Aggregator Survey Overview</p>
        </div>
        <button onClick={resetAll} className="text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ border: `1px solid ${TEAL_DEEP}`, color: TEAL_DEEP }}>
          Reset all filters
        </button>
      </div>

      {/* FILTER BAR */}
      <Card style={{ marginBottom: 16 }}>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <div className="text-xs font-semibold mb-1" style={{ color: TEAL_MUTE }}>GENUS / SPECIES</div>
            <Dropdown label="Select genus" options={SPECIES} selected={species} onToggle={(s) => toggleSet(species, setSpecies, s)} colorMap={SPECIES_COLOR} />
          </div>
          <div>
            <div className="text-xs font-semibold mb-1" style={{ color: TEAL_MUTE }}>REGION</div>
            <Dropdown label="Select region" options={REGIONS} selected={regions} onToggle={(r) => toggleSet(regions, setRegions, r)} />
          </div>
          <div>
            <div className="text-xs font-semibold mb-1" style={{ color: TEAL_MUTE }}>MONTH RANGE</div>
            <div className="flex items-center gap-2">
              <select value={monthFrom} onChange={(e) => setMonthFrom(Number(e.target.value))} className="text-xs rounded-md px-2 py-2" style={{ border: `1px solid ${LINE}` }}>
                {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
              <span className="text-xs" style={{ color: TEAL_MUTE }}>to</span>
              <select value={monthTo} onChange={(e) => setMonthTo(Number(e.target.value))} className="text-xs rounded-md px-2 py-2" style={{ border: `1px solid ${LINE}` }}>
                {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* KPI ROW */}
      <div className="flex flex-wrap gap-3 mb-4">
        <KPI icon="👥" value={aggFiltered.length} label="Total Aggregator" />
        <KPI icon="🏭" value={facilityCount} label="Processing Facility" />
        <KPI icon="🌿" value={species.size} label="Total Species" />
        <KPI icon="📍" value={regions.size} label="Location" />
        <KPI icon="Rp" value={`${(avgPrice / 1000).toFixed(2)}K`} label="Average Buying Price / kg" />
      </div>

      {/* ROW A — pie chart + trend line, sejajar */}
      <div className="grid grid-cols-1 gap-4 mb-4" style={{ gridTemplateColumns: "1fr 2fr" }}>
        <Card title="Sourcing Method">
          <div style={{ height: 240 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={sourcingSplit} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                  <Cell fill={TEAL_DEEP} /><Cell fill="#9fd8cf" />
                </Pie>
                <Tooltip formatter={(v) => Math.round(v)} />
                <Legend verticalAlign="bottom" height={30} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Production Capacity Trend" subtitle="Separate line per genus, per month">
          <div style={{ height: 240 }}>
            <ResponsiveContainer>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke={LINE} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(v) => (v == null ? "-" : fmtKg(v))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {activeSpecies.map((s) => (
                  <Line key={s} type="monotone" dataKey={s} stroke={SPECIES_COLOR[s]} strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* ROW B — three capacity bar charts, sejajar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card title="Production Capacity per Species">
          <div style={{ height: 230 }}>
            <ResponsiveContainer>
              <BarChart data={bySpecies} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={LINE} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `${v / 1000}k`} />
                <YAxis type="category" dataKey="species" tick={{ fontSize: 11 }} width={70} />
                <Tooltip formatter={(v) => fmtKg(v)} />
                <Bar dataKey="capacity" radius={[0, 4, 4, 0]}>
                  {bySpecies.map((d) => <Cell key={d.species} fill={SPECIES_COLOR[d.species]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Production Capacity per Region">
          <div style={{ height: 230 }}>
            <ResponsiveContainer>
              <BarChart data={byRegion} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={LINE} vertical={false} />
                <XAxis dataKey="region" tick={{ fontSize: 9 }} interval={0} angle={-15} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(v) => fmtKg(v)} />
                {activeSpecies.map((s) => (
                  <Bar key={s} dataKey={s} stackId="a" fill={SPECIES_COLOR[s]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Production Capacity per Season">
          <div style={{ height: 230 }}>
            <ResponsiveContainer>
              <BarChart data={bySeason} margin={{ left: -15 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={LINE} vertical={false} />
                <XAxis dataKey="season" tick={{ fontSize: 9 }} interval={0} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(v) => fmtKg(v)} />
                {activeSpecies.map((s) => (
                  <Bar key={s} dataKey={s} fill={SPECIES_COLOR[s]} radius={[3, 3, 0, 0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* ROW C — avg capacity heatmap + distribution map */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <Card title="Avg Capacity — Region × Genus" subtitle={`Period ${MONTHS[monthFrom]}–${MONTHS[monthTo]}`}>
          <div style={{ display: "grid", gridTemplateColumns: `120px repeat(${activeSpecies.length}, 1fr)`, gap: 8 }}>
            <div></div>
            {activeSpecies.map((s) => (
              <div key={s} className="text-[11px] font-semibold text-center" style={{ color: SPECIES_COLOR[s] }}>{s}</div>
            ))}
            {matrix.map((row) => (
              <React.Fragment key={row.region}>
                <div className="text-xs font-medium flex items-center" style={{ color: INK }}>{row.region}</div>
                {activeSpecies.map((s) => {
                  const v = row[s];
                  const intensity = v ? v / maxCell : 0;
                  return (
                    <div key={s} className="rounded-lg flex items-center justify-center" style={{ height: 52, background: v ? `rgba(13,92,99,${0.12 + intensity * 0.6})` : "#f1f5f4" }}>
                      <span className="text-[11px] font-semibold" style={{ color: v && intensity > 0.4 ? "#fff" : v ? INK : "#c7d1cf" }}>
                        {v ? fmtTon(v) : "—"}
                      </span>
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </Card>

        <Card title="Aggregator Distribution">
          <div className="relative rounded-lg" style={{ height: 280, background: "#eaf4f2", border: `1px solid ${LINE}`, backgroundImage: "radial-gradient(#cfe4e1 1px, transparent 1px)", backgroundSize: "14px 14px" }}>
            {bubbles.map((b) => {
              const pos = REGION_POS[b.region];
              const size = 14 + (b.cap / maxBubble) * 36;
              return (
                <div
                  key={b.region}
                  className="absolute flex flex-col items-center cursor-pointer"
                  style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: "translate(-50%,-50%)" }}
                  onMouseEnter={() => setHovered(b.region)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div style={{ width: size, height: size, borderRadius: "50%", background: b.color, opacity: 0.85, border: "2px solid #fff", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
                  <div className="text-[9px] font-medium mt-0.5 whitespace-nowrap" style={{ color: INK }}>{b.region}</div>
                </div>
              );
            })}

            {hoveredBubble && (
              <div
                className="absolute z-30 rounded-lg px-3 py-2"
                style={{
                  left: `${REGION_POS[hoveredBubble.region].x}%`,
                  top: `${REGION_POS[hoveredBubble.region].y}%`,
                  transform: "translate(-50%, -135%)",
                  background: INK, color: "#fff", whiteSpace: "nowrap",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.25)", pointerEvents: "none",
                }}
              >
                <div className="text-xs font-semibold">{hoveredBubble.region}</div>
                <div className="text-[11px]">Capacity: {fmtTon(hoveredBubble.cap)}/mo</div>
                {hoveredBubble.dominant && <div className="text-[11px]">Dominant genus: {hoveredBubble.dominant}</div>}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* ROW D — challenge radar + summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card title="Biggest Challenge">
          <div style={{ height: 230 }}>
            <ResponsiveContainer>
              <RadarChart data={CHALLENGES} outerRadius={80}>
                <PolarGrid stroke={LINE} />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9 }} />
                <PolarRadiusAxis tick={{ fontSize: 8 }} />
                <Radar dataKey="value" stroke={TEAL_DEEP} fill={TEAL_DEEP} fillOpacity={0.35} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Active Filter Summary" style={{ gridColumn: "span 2 / span 2" }}>
          <div className="grid grid-cols-2 gap-3 text-sm" style={{ color: INK }}>
            <div><span style={{ color: TEAL_MUTE }}>Genus selected: </span>{[...species].join(", ")}</div>
            <div><span style={{ color: TEAL_MUTE }}>Region selected: </span>{[...regions].join(", ")}</div>
            <div><span style={{ color: TEAL_MUTE }}>Period: </span>{MONTHS[monthFrom]}–{MONTHS[monthTo]}</div>
            <div><span style={{ color: TEAL_MUTE }}>Total capacity this period: </span>{fmtTon(totalCapacity)}</div>
          </div>
        </Card>
      </div>

      {/* AGGREGATOR TABLE */}
      <Card title="Aggregator Records">
        <div className="overflow-x-auto">
          <table className="w-full text-xs" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${LINE}` }}>
                {["Date", "Aggregator Name", "Region", "Species", "Sourcing", "Support Needed"].map((h) => (
                  <th key={h} className="text-left py-1.5 pr-4" style={{ color: TEAL_MUTE }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {aggFiltered.map((a, i) => (
                <tr key={i} style={{ borderTop: `1px solid ${LINE}` }}>
                  <td className="py-1.5 pr-4">{a.date}</td>
                  <td className="py-1.5 pr-4 font-medium" style={{ color: INK }}>{a.name}</td>
                  <td className="py-1.5 pr-4">{a.region}</td>
                  <td className="py-1.5 pr-4">{a.species.join(", ")}</td>
                  <td className="py-1.5 pr-4">{a.sourcing}</td>
                  <td className="py-1.5 pr-4">{a.support}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
