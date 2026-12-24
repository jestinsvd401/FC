type BarItem = { label: string; value: number };
type LinePoint = { label: string; min: number; mean: number; max: number };
type PieItem = { label: string; value: number; color: string };

const AXIS = "#fde68a";
const GRID = "#3f3f46";

function maxValue(values: number[], fallback = 1) {
  return Math.max(fallback, ...values);
}

export function KpiBarChart({
  title,
  hint,
  items,
  emptyLabel,
  testId,
}: {
  title: string;
  hint: string;
  items: BarItem[];
  emptyLabel: string;
  testId: string;
}) {
  const peak = maxValue(items.map((item) => item.value));
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <figure
      className="rounded-2xl border-4 border-zinc-950 bg-zinc-950 p-4 text-amber-300"
      data-testid={testId}
      aria-label={title}
    >
      <figcaption className="mb-3">
        <p className="text-xl font-black leading-tight">{title}</p>
        <p className="mt-1 text-sm font-semibold leading-snug text-amber-100">{hint}</p>
      </figcaption>
      {total === 0 ? (
        <p className="min-h-12 text-base font-black text-white">{emptyLabel}</p>
      ) : (
        <svg viewBox="0 0 360 220" className="h-auto w-full" role="img" aria-label={title}>
          {items.map((item, index) => {
            const width = 36;
            const gap = 20;
            const x = 24 + index * (width + gap);
            const height = Math.max(item.value > 0 ? 8 : 0, (item.value / peak) * 140);
            const y = 170 - height;
            return (
              <g key={item.label}>
                <rect x={x} y={y} width={width} height={height} rx="6" fill="#fbbf24" />
                <text
                  x={x + width / 2}
                  y={y - 8}
                  textAnchor="middle"
                  fill="#fff"
                  fontSize="14"
                  fontWeight="800"
                >
                  {item.value}
                </text>
                <text
                  x={x + width / 2}
                  y={192}
                  textAnchor="middle"
                  fill={AXIS}
                  fontSize="12"
                  fontWeight="700"
                >
                  {item.label}
                </text>
              </g>
            );
          })}
          <line x1="16" y1="170" x2="344" y2="170" stroke={GRID} strokeWidth="2" />
        </svg>
      )}
    </figure>
  );
}

export function KpiLineChart({
  title,
  hint,
  points,
  emptyLabel,
  minLabel,
  meanLabel,
  maxLabel,
  testId,
}: {
  title: string;
  hint: string;
  points: LinePoint[];
  emptyLabel: string;
  minLabel: string;
  meanLabel: string;
  maxLabel: string;
  testId: string;
}) {
  const values = points.flatMap((point) => [point.min, point.mean, point.max]);
  const low = values.length ? Math.min(...values) - 1 : 0;
  const high = values.length ? Math.max(...values) + 1 : 1;
  const span = Math.max(1, high - low);
  const innerLeft = 48;
  const innerTop = 18;
  const innerWidth = 292;
  const innerHeight = 136;
  const yLabels = [high, (high + low) / 2, low];

  function xAt(index: number) {
    if (points.length <= 1) return innerLeft + innerWidth / 2;
    return innerLeft + (index / (points.length - 1)) * innerWidth;
  }

  function yAt(value: number) {
    return innerTop + ((high - value) / span) * innerHeight;
  }

  function pathFor(key: keyof Omit<LinePoint, "label">) {
    return points
      .map((point, index) => `${index === 0 ? "M" : "L"} ${xAt(index)} ${yAt(point[key])}`)
      .join(" ");
  }

  return (
    <figure
      className="rounded-2xl border-4 border-zinc-950 bg-zinc-950 p-4 text-amber-300"
      data-testid={testId}
      aria-label={title}
    >
      <figcaption className="mb-3">
        <p className="text-xl font-black leading-tight">{title}</p>
        <p className="mt-1 text-sm font-semibold leading-snug text-amber-100">{hint}</p>
      </figcaption>
      {points.length === 0 ? (
        <p className="min-h-12 text-base font-black text-white">{emptyLabel}</p>
      ) : (
        <>
          <svg viewBox="0 0 360 200" className="h-auto w-full" role="img" aria-label={title}>
            <line x1={innerLeft} y1={innerTop} x2={innerLeft} y2={innerTop + innerHeight} stroke={GRID} strokeWidth="2" />
            <line
              x1={innerLeft}
              y1={innerTop + innerHeight}
              x2={innerLeft + innerWidth}
              y2={innerTop + innerHeight}
              stroke={GRID}
              strokeWidth="2"
            />
            {yLabels.map((value) => (
              <text
                key={value}
                x={innerLeft - 6}
                y={yAt(value) + 4}
                textAnchor="end"
                fill={AXIS}
                fontSize="11"
                fontWeight="700"
              >
                {Math.round(value)}
              </text>
            ))}
            <path d={pathFor("max")} fill="none" stroke="#fb923c" strokeWidth="3" />
            <path d={pathFor("mean")} fill="none" stroke="#fbbf24" strokeWidth="4" />
            <path d={pathFor("min")} fill="none" stroke="#7dd3fc" strokeWidth="3" />
            {points.map((point, index) => (
              <circle key={point.label} cx={xAt(index)} cy={yAt(point.mean)} r="4" fill="#fff" />
            ))}
            {points.map((point, index) => (
              <text
                key={`${point.label}-x`}
                x={xAt(index)}
                y={188}
                textAnchor="middle"
                fill={AXIS}
                fontSize="11"
                fontWeight="700"
              >
                {point.label.slice(5)}
              </text>
            ))}
          </svg>
          <ul className="mt-2 flex flex-wrap gap-3 text-sm font-black text-white">
            <li className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-sky-300" aria-hidden />
              {minLabel}
            </li>
            <li className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-amber-300" aria-hidden />
              {meanLabel}
            </li>
            <li className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-orange-400" aria-hidden />
              {maxLabel}
            </li>
          </ul>
        </>
      )}
    </figure>
  );
}

function polar(cx: number, cy: number, radius: number, angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

function slicePath(cx: number, cy: number, radius: number, start: number, end: number) {
  const from = polar(cx, cy, radius, start);
  const to = polar(cx, cy, radius, end);
  const large = end - start > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${from.x} ${from.y} A ${radius} ${radius} 0 ${large} 1 ${to.x} ${to.y} Z`;
}

export function KpiPieChart({
  title,
  hint,
  items,
  emptyLabel,
  testId,
}: {
  title: string;
  hint: string;
  items: PieItem[];
  emptyLabel: string;
  testId: string;
}) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const slices = items
    .filter((item) => item.value > 0)
    .reduce(
      (acc, item) => {
        const start = acc.cursor;
        const next = start + item.value;
        acc.list.push({
          ...item,
          start: (start / total) * 360,
          end: (next / total) * 360,
          full: item.value === total,
        });
        acc.cursor = next;
        return acc;
      },
      { cursor: 0, list: [] as Array<PieItem & { start: number; end: number; full: boolean }> },
    ).list;

  return (
    <figure
      className="rounded-2xl border-4 border-zinc-950 bg-zinc-950 p-4 text-amber-300"
      data-testid={testId}
      aria-label={title}
    >
      <figcaption className="mb-3">
        <p className="text-xl font-black leading-tight">{title}</p>
        <p className="mt-1 text-sm font-semibold leading-snug text-amber-100">{hint}</p>
      </figcaption>
      {total === 0 ? (
        <p className="min-h-12 text-base font-black text-white">{emptyLabel}</p>
      ) : (
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <svg viewBox="0 0 180 180" className="size-44 shrink-0" role="img" aria-label={title}>
            {slices.map((item) =>
              item.full ? (
                <circle key={item.label} cx="90" cy="90" r="70" fill={item.color} />
              ) : (
                <path key={item.label} d={slicePath(90, 90, 70, item.start, item.end)} fill={item.color} />
              ),
            )}
          </svg>
          <ul className="grid min-w-0 flex-1 gap-2 text-sm font-black text-white">
            {items.map((item) => (
              <li key={item.label} className="flex min-h-11 items-center gap-2">
                <span className="size-4 shrink-0 rounded-sm border-2 border-white" style={{ background: item.color }} />
                <span className="min-w-0 flex-1">{item.label}</span>
                <span>{item.value}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </figure>
  );
}
