import { pointAt, ROAD_LANE, ROAD_WIDTH } from "@/lib/road";
import type { RoadMap, RoadPoint } from "@/types/components";

const ASPHALT = "#3a3c43";
const LAMP_GAP = 430; // distance entre deux lampadaires

/** Ligne parallèle à la route, à `offset` px du milieu. */
function lineAt(points: RoadPoint[], offset = 0) {
  return `M${points.map(({ x, y, nx, ny }) => `${(x + nx * offset).toFixed(1)} ${(y + ny * offset).toFixed(1)}`).join("L")}`;
}

/** Lampadaires sur le bas-côté, loin des traversées et des passages piétons. */
function lampsOf({ points, crossings, stops, width, height }: RoadMap) {
  const stopHeights = stops.map((stop) => pointAt(points, stop).y);
  const lamps = [];
  for (let y = 260; y < height - 120; y += LAMP_GAP) {
    if (crossings.some((c) => Math.abs(c - y) < 170) || stopHeights.some((s) => Math.abs(s - y) < 60)) continue;
    const { x } = points.find((p) => p.y >= y) ?? points[0];
    lamps.push({ x, y, side: x < width / 2 ? -1 : 1 });
  }
  return lamps;
}

/** Tout ce qui est peint ou posé au sol. `passed` : nombre de passages piétons franchis. */
export default function RoadSurface({ map, passed }: { map: RoadMap; passed: number }) {
  const { points, corners } = map;
  const bends = corners.map(([from, to]) => points.filter((p) => p.d >= from && p.d <= to));
  const edge = ROAD_WIDTH / 2 - 4;
  const start = pointAt(points, 26);

  return (
    <>
      <defs>
        {/* Grain du bitume */}
        <pattern id="road-grain" width="46" height="46" patternUnits="userSpaceOnUse">
          <path d="M4 7h2M19 3h1M33 11h2M11 21h1M27 24h2M41 19h1M6 36h2M21 39h1M36 34h2M15 30h1M44 43h1M30 44h1" stroke="#fff" strokeOpacity=".16" strokeWidth="1.4" />
          <path d="M12 9h2M26 6h1M39 5h2M3 17h1M21 15h2M34 27h1M10 43h2M25 33h1M42 30h1M17 45h2" stroke="#000" strokeOpacity=".4" strokeWidth="1.4" />
        </pattern>
      </defs>

      <path d={map.path} stroke="#000" strokeOpacity=".16" strokeWidth={ROAD_WIDTH + 4} transform="translate(4 5)" />
      {/* Vibreurs orange et blancs dans les virages */}
      {bends.map((bend, i) => (
        <g key={i} strokeWidth={ROAD_WIDTH + 11}>
          <path d={lineAt(bend)} stroke="#24262b" strokeWidth={ROAD_WIDTH + 13.5} />
          <path d={lineAt(bend)} stroke="#fff" />
          <path d={lineAt(bend)} stroke="var(--color-flame)" strokeDasharray="9 9" />
        </g>
      ))}

      <path d={map.path} stroke="#24262b" strokeWidth={ROAD_WIDTH} />
      <path d={map.path} stroke={ASPHALT} strokeWidth={ROAD_WIDTH - 3} />
      <path d={map.path} stroke="url(#road-grain)" strokeWidth={ROAD_WIDTH - 3} />
      {/* Bitume usé sous les roues, puis traces de freinage dans les virages */}
      {[-1, 1].flatMap((lane) =>
        [-6, 6].map((wheel) => (
          <path key={`${lane}${wheel}`} d={lineAt(points, lane * ROAD_LANE + wheel)} stroke="#000" strokeOpacity=".13" strokeWidth="5" />
        )),
      )}
      {bends.map((bend, i) => (
        <path key={i} d={`${lineAt(bend, ROAD_LANE - 5)}${lineAt(bend, ROAD_LANE + 6)}`} stroke="#0c0d0f" strokeOpacity=".5" strokeWidth="2.6" strokeLinecap="round" />
      ))}

      {[-edge, edge].map((offset) => (
        <g key={offset}>
          <path d={lineAt(points, offset)} stroke="#fff" strokeWidth="1.8" />
          {/* Catadioptres : ils brillent la nuit */}
          <path d={lineAt(points, offset)} stroke="#ffb45a" strokeWidth="3.4" strokeLinecap="round" strokeDasharray="0 44" />
          <path className="headlights" d={lineAt(points, offset)} stroke="#ffc46b" strokeOpacity=".4" strokeWidth="9" strokeLinecap="round" strokeDasharray="0 44" />
        </g>
      ))}
      <path d={map.path} stroke="#fff" strokeWidth="2.2" strokeDasharray="16 14" />

      {/* Ligne de départ à damier */}
      <g transform={`translate(${start.x.toFixed(1)} ${start.y.toFixed(1)})`}>
        <path d="M-24 0h48" stroke="#fff" strokeWidth="12" />
        <path d="M-24 -3h48M-18 3h42" stroke="#17181c" strokeWidth="6" strokeDasharray="6 6" />
      </g>

      {map.stops.map((stop, i) => {
        const { x, y, nx, ny } = pointAt(points, stop);
        const angle = (Math.atan2(ny, nx) * 180) / Math.PI;
        return (
          <g key={stop} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`}>
            <path d="M-23 0h46" stroke={ASPHALT} strokeWidth="26" />
            <path d="M-22 0h44" stroke={i < passed ? "var(--color-flame)" : "#fff"} strokeWidth="21" strokeDasharray="4 4" />
          </g>
        );
      })}
    </>
  );
}

/** Lampadaires, au-dessus de la voiture. La nuit, ils éclairent la route. */
export function RoadLamps({ map }: { map: RoadMap }) {
  return (
    <>
      <defs>
        <radialGradient id="lamp-pool">
          <stop stopColor="#ffe3a1" stopOpacity=".6" />
          <stop offset=".5" stopColor="#ffd27a" stopOpacity=".2" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {lampsOf(map).map(({ x, y, side }) => (
        <g key={y} transform={`translate(${x.toFixed(1)} ${y})`}>
          <circle className="headlights" cx={side * 6} r="52" fill="url(#lamp-pool)" />
          <path d={`M${side * 32} 3L${side * 14} 3`} stroke="#000" strokeOpacity=".3" strokeWidth="2.5" />
          <path d={`M${side * 32} 0H${side * 14}`} stroke="#8d9099" strokeWidth="2.4" />
          <circle cx={side * 32} r="3" fill="#5b5e67" />
          <path d={`M${side * 18} 0H${side * 9}`} stroke="#d5d7dc" strokeWidth="5" strokeLinecap="round" />
          <path className="headlights" d={`M${side * 18} 0H${side * 9}`} stroke="#fff1c9" strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
    </>
  );
}
