'use client'
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend, ArcElement } from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { formatPrice } from "@/utils/formatPrice";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend, ArcElement);

type GraphData = { day: string; date: string; totalAmount: number }

const FONT = { family: "'Manrope Variable', system-ui, sans-serif" }

// Sales for the last 7 days. Values are in rupees; the tooltip shows the exact amount.
const BarGraph = ({ data }: { data: GraphData[] }) => {
  const labels = data.map((item, i) => (i === data.length - 1 ? "Today" : item.day.slice(0, 3)))
  const chartData = {
    labels,
    datasets: [{
      label: 'Sales',
      data: data.map((item) => item.totalAmount),
      backgroundColor: data.map((_, i) => (i === data.length - 1 ? 'rgb(107, 70, 255)' : 'rgba(107, 70, 255, 0.28)')),
      hoverBackgroundColor: 'rgb(90, 53, 240)',
      borderRadius: 10,
      borderSkipped: false as const,
      maxBarThickness: 46,
    }],
  }
  const options: any = {
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1d1530', padding: 12, cornerRadius: 12, titleFont: { ...FONT, weight: 700 }, bodyFont: FONT, displayColors: false,
        callbacks: { title: (items: any[]) => data[items[0].dataIndex]?.date, label: (ctx: any) => formatPrice(ctx.parsed.y) },
      },
    },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { font: { ...FONT, weight: 600 }, color: '#5d586b' } },
      y: {
        beginAtZero: true, border: { display: false }, grid: { color: '#ece9f3' },
        ticks: { font: FONT, color: '#8c879a', callback: (v: number) => (v >= 1e6 ? `${v / 1e6}M` : v >= 1e3 ? `${v / 1e3}k` : v) },
      },
    },
  }
  return <Bar data={chartData} options={options}/>
}

export const StatusDoughnut = ({ counts }: { counts: { pending: number; dispatched: number; delivered: number } }) => {
  const total = counts.pending + counts.dispatched + counts.delivered
  const data = {
    labels: ['Processing', 'Dispatched', 'Delivered'],
    datasets: [{
      data: [counts.pending, counts.dispatched, counts.delivered],
      backgroundColor: ['#cdc1ff', '#2563c9', '#138a5e'],
      borderWidth: 0, spacing: 3, borderRadius: 6,
    }],
  }
  const options: any = {
    cutout: '72%', maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1d1530', padding: 10, cornerRadius: 10, bodyFont: FONT } },
  }
  return (
    <div className="relative h-full w-full">
      <Doughnut data={data} options={options}/>
      <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        <div><div className="tabular font-display text-3xl font-bold">{total}</div><div className="text-xs font-semibold text-ink-muted">orders</div></div>
      </div>
    </div>
  )
}

export default BarGraph
