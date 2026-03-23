'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export type SkinPriceHistoryChartPoint = {
  day: string;
  avgPrice: string;
};

/**
 * Client-only line chart for variant daily average price (recharts).
 * @param props
 * @param props.data
 * @param props.title
 * @param props.currency
 */
export function SkinPriceHistoryChart(props: {
  data: SkinPriceHistoryChartPoint[];
  title: string;
  currency: string;
}) {
  const chartData = props.data.map(item => ({
    day: item.day,
    price: Number(item.avgPrice),
  }));

  if (chartData.length === 0) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-900">{props.title}</h2>
      </div>
      <div className="h-[320px] min-h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} width={52} />
            <Tooltip
              formatter={value => [
                `${Number(value ?? 0).toFixed(2)} ${props.currency}`,
                props.title,
              ]}
              labelFormatter={label => String(label)}
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke="#2563eb"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
