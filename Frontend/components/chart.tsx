// /components/ui/chart.tsx
import {
  LineChart as ReLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export function LineChart({
  data,
  index,
  categories,
  colors,
  valueFormatter,
  className,
}: {
  data: any[];
  index: string;
  categories: string[];
  colors: string[];
  valueFormatter: (value: number) => string;
  className: string;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%" className={className}>
      <ReLineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={index} />
        <YAxis tickFormatter={valueFormatter} />
        <Tooltip formatter={valueFormatter} />
        {categories.map((category, i) => (
          <Line
            key={category}
            type="monotone"
            dataKey={category}
            stroke={colors[i] || "#8884d8"}
          />
        ))}
      </ReLineChart>
    </ResponsiveContainer>
  );
}
