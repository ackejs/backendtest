import { useEffect, useState } from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import "./App.css";

const colors = [
  "#38bdf8",
  "#34d399",
  "#fbbf24",
  "#fb923c",
  "#c084fc",
];

const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

async function fetchJSON(url, signal) {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Ошибка API: ${response.status}`);
  }

  return response.json();
}

function SaleTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const sale = payload[0].payload;

  return (
    <div className="tooltip">
      <strong>{sale.product_name}</strong>
      <div>Дата: {sale.sale_date}</div>
      <div>Цена: {sale.price} ₽</div>
      <div>Количество: {sale.quantity}</div>
      <div>Сегмент: {sale.segment}</div>
    </div>
  );
}

export default function App() {
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");
  const [sales, setSales] = useState([]);
  const [segments, setSegments] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetchJSON("/api/categories", controller.signal)
      .then((data) => {
        setCategories(data.categories);
        setCategory(data.categories[0] || "");
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!category) return;

    const controller = new AbortController();
    const query = new URLSearchParams({ category });

    setLoading(true);
    setError("");

    Promise.all([
      fetchJSON(`/api/sales?${query}`, controller.signal),
      fetchJSON(`/api/segments?${query}`, controller.signal),
    ])
      .then(([salesData, segmentData]) => {
        setSales(
          salesData.map((sale) => ({
            ...sale,
            price: Number(sale.price),
            timestamp: Date.parse(
              `${sale.sale_date}T00:00:00Z`
            ),
          }))
        );

        setSegments(segmentData);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message);
          setSales([]);
          setSegments([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [category]);

  return (
    <main className="dashboard">
      <header className="header">
        <div className="eyebrow">BI / АНАЛИТИКА</div>
        <h1>Анализ продаж</h1>
        <p>Распределение продаж по ценовым сегментам</p>
      </header>

      <section className="panel">
        <div className="toolbar">
          <label>
            Категория товаров
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <div className="metric">
            <span>Записей продаж</span>
            <strong>{loading ? "…" : sales.length}</strong>
          </div>
        </div>

        <h2>Облако продаж</h2>

        {error && <p className="error">{error}</p>}
        {loading && <p>Загрузка данных…</p>}

        {!loading && !error && (
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart
                margin={{
                  top: 20,
                  right: 24,
                  bottom: 20,
                  left: 12,
                }}
              >
                <CartesianGrid
                  stroke="#334155"
                  strokeDasharray="3 4"
                />

                <XAxis
                  type="number"
                  dataKey="timestamp"
                  domain={["dataMin", "dataMax"]}
                  tickFormatter={(value) => dateFormat.format(value)}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />

                <YAxis
                  type="number"
                  dataKey="price"
                  name="Цена"
                  unit=" ₽"
                  domain={["auto", "auto"]}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  width={85}
                />

                {segments.map((segment) => (
                  <ReferenceLine
                    key={segment.segment}
                    y={Number(segment.lower_price)}
                    stroke={colors[segment.segment - 1]}
                    strokeDasharray="6 4"
                  />
                ))}

                {segments.length > 0 && (
                  <ReferenceLine
                    y={Number(segments[segments.length - 1].upper_price)}
                    stroke={colors[4]}
                    strokeDasharray="6 4"
                  />
                )}

                {colors.map((color, index) => (
                  <Scatter
                    key={color}
                    name={`Сегмент ${index + 1}`}
                    data={sales.filter(
                      (sale) => sale.segment === index + 1
                    )}
                    fill={color}
                    fillOpacity={0.75}
                    isAnimationActive={false}
                  />
                ))}

                <Tooltip
                  cursor={{ strokeDasharray: "3 3" }}
                  content={<SaleTooltip />}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="legend">
          {segments.map((segment) => (
            <div className="legend-item" key={segment.segment}>
              <span
                className="dot"
                style={{
                  background: colors[segment.segment - 1],
                }}
              />
              Сегмент {segment.segment} ·{" "}
              {Number(segment.lower_price).toFixed(2)}–
              {Number(segment.upper_price).toFixed(2)} ₽
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}