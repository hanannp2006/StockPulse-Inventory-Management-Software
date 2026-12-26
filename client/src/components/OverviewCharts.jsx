import { useMemo, useState } from 'react';

const DONUT_COLORS = [
  '#f97316',
  '#eab308',
  '#ef4444',
  '#6366f1',
  '#0ea5e9',
  '#10b981',
  '#8b5cf6',
];

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatCompact(num) {
  if (num >= 100000) return `${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `${Math.round(num / 1000)}k`;
  return `${Math.round(num)}`;
}

function CategoryDonutChart({ products }) {
  const categories = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const key = p.category || 'Uncategorized';
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count], idx) => ({
        name,
        count,
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
      }))
      .sort((a, b) => b.count - a.count);
  }, [products]);

  const [selectedName, setSelectedName] = useState(null);
  const total = products.length;

  const activeCategory =
    categories.find((c) => c.name === selectedName) || categories[0] || null;

  // Leave generous padding so active strokeWidth never clips against viewBox edges
  const size = 196;
  const baseStroke = 26;
  const maxStroke = 32;
  const radius = (size - maxStroke - 8) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="panel chart-card">
      <div className="chart-card-header">
        <h3>Product Categories</h3>
      </div>

      {total === 0 ? (
        <div className="empty-state">No products yet.</div>
      ) : (
        <div className="donut-body">
          <div className="donut-svg-wrap" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
              {categories.map((cat) => {
                const fraction = cat.count / total;
                const dash = fraction * circumference;
                const gap = circumference - dash;
                const offset = -cumulativeOffset;
                cumulativeOffset += dash;
                const isSelected = activeCategory?.name === cat.name;

                return (
                  <circle
                    key={cat.name}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={cat.color}
                    strokeWidth={isSelected ? maxStroke : baseStroke}
                    strokeDasharray={`${dash} ${gap}`}
                    strokeDashoffset={offset}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    style={{
                      cursor: 'pointer',
                      transition: 'stroke-width 0.18s ease, opacity 0.18s ease',
                      opacity: isSelected ? 1 : 0.85,
                    }}
                    onClick={() => setSelectedName(cat.name)}
                  />
                );
              })}
            </svg>
            <div className="donut-center">
              <div className="donut-center-count">{activeCategory?.count ?? 0}</div>
              <div className="donut-center-label">{activeCategory?.name || 'Categories'}</div>
              <div className="donut-center-sub">
                {activeCategory?.count === 1 ? 'product' : 'products'}
              </div>
            </div>
          </div>

          <div className="donut-legend">
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                className={`donut-legend-item ${activeCategory?.name === cat.name ? 'active' : ''}`}
                onClick={() => setSelectedName(cat.name)}
              >
                <span className="legend-dot" style={{ background: cat.color }} />
                <span className="legend-name">{cat.name}</span>
                <span className="legend-count">{cat.count}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ScrollableBarChart({ title, items, barGradient, formatTick }) {
  const maxVal = Math.max(...items.map((i) => i.rawValue), 1);
  const ticks = [maxVal, maxVal * 0.75, maxVal * 0.5, maxVal * 0.25, 0];

  return (
    <div className="panel chart-card">
      <div className="chart-card-header">
        <h3>{title}</h3>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">No products yet.</div>
      ) : (
        <div className="vchart-wrap">
          <div className="vchart-yaxis" aria-hidden="true">
            {ticks.map((t, idx) => (
              <span key={idx}>{formatTick(t)}</span>
            ))}
          </div>

          <div className="vchart-scroll">
            <div className="vchart-plot">
              {items.map((item) => {
                const pct =
                  item.rawValue > 0 ? Math.max((item.rawValue / maxVal) * 100, 4) : 0;
                return (
                  <div className="vbar-col" key={item.id}>
                    <div
                      className="vbar-fill"
                      style={{ height: `${pct}%`, background: barGradient }}
                    >
                      <div className="vbar-tooltip">
                        <span>{item.name}</span>
                        <strong>{item.formattedValue}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="vchart-xaxis">
              {items.map((item) => (
                <div className="vbar-xlabel-wrap" key={item.id}>
                  <span className="vbar-xlabel">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function buildSmoothPath(coords) {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let path = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i += 1) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(1);
    path += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return path;
}

function ValueLineChart({ products, movements }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const points = useMemo(() => {
    const currentTotal = products.reduce(
      (sum, p) => sum + p.quantity * p.unitPrice,
      0
    );

    if (movements.length === 0) {
      return [
        { label: 'Start', value: currentTotal },
        { label: 'Today', value: currentTotal },
      ];
    }

    const chronological = [...movements].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );

    let running = currentTotal;
    const reversedPoints = [];

    for (let i = chronological.length - 1; i >= 0; i -= 1) {
      const m = chronological[i];
      const price = m.product?.unitPrice ?? 0;
      const delta = (m.type === 'IN' ? 1 : -1) * m.quantity * price;

      reversedPoints.push({
        label: new Date(m.createdAt).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
        }),
        value: Math.max(0, running),
      });

      running = Math.max(0, running - delta);
    }

    const series = reversedPoints.reverse();
    if (series.length === 1) {
      return [{ label: 'Initial', value: Math.max(0, running) }, ...series];
    }
    return series.slice(-10);
  }, [products, movements]);

  const width = 360;
  const height = 210;
  const padLeft = 44;
  const padRight = 16;
  const padTop = 20;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(...points.map((p) => p.value), 1);
  const ticks = [maxVal, maxVal * 0.66, maxVal * 0.33, 0];

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (points.length - 1)) * plotW;
    const y = padTop + plotH - (p.value / maxVal) * plotH;
    return { ...p, x, y };
  });

  const linePath = buildSmoothPath(coords);
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
    padTop + plotH
  ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  return (
    <div className="panel chart-card">
      <div className="chart-card-header">
        <h3>Inventory Value Flow</h3>
      </div>

      <div className="linechart-wrap">
        <svg viewBox={`0 0 ${width} ${height}`} className="linechart-svg">
          <defs>
            <linearGradient id="greenShadow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((t, idx) => {
            const y = padTop + plotH - (t / maxVal) * plotH;
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--text-muted)"
                >
                  {formatCompact(t)}
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="url(#greenShadow)" />
          <path
            d={linePath}
            fill="none"
            stroke="#10b981"
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {coords.map((c, idx) => (
            <g
              key={idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ cursor: 'pointer' }}
            >
              <circle cx={c.x} cy={c.y} r="10" fill="transparent" />
              <circle
                cx={c.x}
                cy={c.y}
                r={hoveredIdx === idx ? 5.5 : 3.5}
                fill="#10b981"
                stroke="var(--surface)"
                strokeWidth="2"
              />
              {(idx === 0 || idx === coords.length - 1 || idx === Math.floor(coords.length / 2)) && (
                <text
                  x={c.x}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--text-muted)"
                >
                  {c.label}
                </text>
              )}
            </g>
          ))}
        </svg>

        {hoveredIdx !== null && coords[hoveredIdx] && (
          <div className="linechart-hover-badge">
            {coords[hoveredIdx].label}: <strong>{formatINR(coords[hoveredIdx].value)}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

export function OverviewCharts({ allProducts, movements }) {
  const unitItems = useMemo(
    () =>
      [...allProducts]
        .sort((a, b) => b.quantity - a.quantity)
        .map((p) => ({
          id: p._id,
          name: p.name,
          rawValue: p.quantity,
          formattedValue: `${p.quantity} units`,
        })),
    [allProducts]
  );

  const priceItems = useMemo(
    () =>
      [...allProducts]
        .map((p) => {
          const total = p.quantity * p.unitPrice;
          return {
            id: p._id,
            name: p.name,
            rawValue: total,
            formattedValue: formatINR(total),
          };
        })
        .sort((a, b) => b.rawValue - a.rawValue),
    [allProducts]
  );

  return (
    <div className="overview-charts-section">
      <div className="charts-top-row">
        <CategoryDonutChart products={allProducts} />

        <ScrollableBarChart
          title="Units by Product"
          items={unitItems}
          barGradient="linear-gradient(180deg, #818cf8 0%, #4f46e5 100%)"
          formatTick={(t) => Math.round(t)}
        />

        <ValueLineChart products={allProducts} movements={movements} />
      </div>

      <ScrollableBarChart
        title="Total Price by Product"
        items={priceItems}
        barGradient="linear-gradient(180deg, #38bdf8 0%, #0284c7 100%)"
        formatTick={(t) => `₹${formatCompact(t)}`}
      />
    </div>
  );
}
