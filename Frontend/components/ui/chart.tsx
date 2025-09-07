import { Bar, Pie } from "recharts"

interface BarChartProps {
  data: any[]
  index: string
  categories: string[]
  colors: string[]
  valueFormatter?: (value: number) => string
  className?: string
}

export function BarChart({ data, index, categories, colors, valueFormatter, className }: BarChartProps) {
  return <Bar dataKey={categories[0]} data={data} className={className} type="monotone" strokeWidth={2} />
}

interface PieChartProps {
  data: any[]
  index: string
  category: string
  valueFormatter?: (value: number) => string
  className?: string
}

export function PieChart({ data, index, category, valueFormatter, className }: PieChartProps) {
  return (
    <Pie
      data={data}
      dataKey={category}
      nameKey={index}
      cx="50%"
      cy="50%"
      outerRadius={80}
      fill="#8884d8"
      label
      className={className}
    />
  )
}
