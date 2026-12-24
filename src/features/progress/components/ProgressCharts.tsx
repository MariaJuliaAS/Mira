import { useMemo } from 'react'
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
  type Plugin,
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'
import type { AccuracyPoint, HoursEvolutionPoint, ReadingEvolutionPoint } from '../types'
import { formatMinutesLabel } from '../utils/progress'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip)

const barLabelsPlugin: Plugin<'bar'> = {
  id: 'miraBarLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart
    const meta = chart.getDatasetMeta(0)
    const raw = chart.data.datasets[0]?.data ?? []
    ctx.save()
    ctx.font = '600 11px "Inter Variable", system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    meta.data.forEach((bar, i) => {
      const minutes = Number(raw[i] ?? 0)
      const point = bar.tooltipPosition(true)
      if (point.x === null) return
      ctx.fillStyle = minutes > 0 ? '#24211A' : '#9A9584'
      ctx.fillText(formatMinutesLabel(minutes), point.x, bar.y - 6)
    })
    ctx.restore()
  },
}

export function HoursEvolutionBarChart({ points }: { points: HoursEvolutionPoint[] }) {
  const data = useMemo(
    () => ({
      labels: points.map((p) => p.label),
      datasets: [
        {
          data: points.map((p) => p.minutes),
          backgroundColor: points.map((p) => (p.isCurrent ? '#EBCB5F' : '#F5E1A0')),
          hoverBackgroundColor: points.map((p) => (p.isCurrent ? '#E3B93F' : '#EBCB5F')),
          borderRadius: 8,
          borderSkipped: false as const,
          barPercentage: 0.78,
          categoryPercentage: 0.88,
        },
      ],
    }),
    [points],
  )

  const options = useMemo<ChartOptions<'bar'>>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 24, bottom: 0, left: 0, right: 0 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#24211A',
          titleColor: '#FFFDF6',
          bodyColor: '#F5E1A0',
          padding: 10,
          cornerRadius: 10,
          displayColors: false,
          callbacks: {
            title: (items) => points[items[0]?.dataIndex ?? 0]?.tooltipLabel ?? '',
            label: (item) => `${formatMinutesLabel(Number(item.raw ?? 0))} estudadas`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: (ctx) => (points[ctx.index]?.isCurrent ? '#24211A' : '#7B7667'),
            font: (ctx) => ({
              family: '"Inter Variable", system-ui, sans-serif',
              size: 11,
              weight: points[ctx.index]?.isCurrent ? 700 : 500,
            }),
          },
        },
        y: { display: false, beginAtZero: true },
      },
    }),
    [points],
  )

  return (
    <div className="relative h-[196px] w-full">
      <Bar data={data} options={options} plugins={[barLabelsPlugin]} />
    </div>
  )
}

const readingBarLabelsPlugin: Plugin<'bar'> = {
  id: 'miraReadingBarLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart
    const meta = chart.getDatasetMeta(0)
    const raw = chart.data.datasets[0]?.data ?? []
    ctx.save()
    ctx.font = '600 11px "Inter Variable", system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    meta.data.forEach((bar, i) => {
      const pages = Number(raw[i] ?? 0)
      const point = bar.tooltipPosition(true)
      if (point.x === null) return
      ctx.fillStyle = pages > 0 ? '#24211A' : '#9A9584'
      ctx.fillText(String(pages), point.x, bar.y - 6)
    })
    ctx.restore()
  },
}

export function ReadingEvolutionBarChart({ points }: { points: ReadingEvolutionPoint[] }) {
  const data = useMemo(
    () => ({
      labels: points.map((p) => p.label),
      datasets: [
        {
          data: points.map((p) => p.pagesRead),
          backgroundColor: points.map((p) => (p.isCurrent ? '#EBCB5F' : '#F5E1A0')),
          hoverBackgroundColor: points.map((p) => (p.isCurrent ? '#E3B93F' : '#EBCB5F')),
          borderRadius: 8,
          borderSkipped: false as const,
          barPercentage: 0.78,
          categoryPercentage: 0.88,
        },
      ],
    }),
    [points],
  )

  const options = useMemo<ChartOptions<'bar'>>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 24, bottom: 0, left: 0, right: 0 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#24211A',
          titleColor: '#FFFDF6',
          bodyColor: '#F5E1A0',
          padding: 10,
          cornerRadius: 10,
          displayColors: false,
          callbacks: {
            title: (items) => points[items[0]?.dataIndex ?? 0]?.tooltipLabel ?? '',
            label: (item) => {
              const pages = Number(item.raw ?? 0)
              return `${pages} ${pages === 1 ? 'página lida' : 'páginas lidas'}`
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: (ctx) => (points[ctx.index]?.isCurrent ? '#24211A' : '#7B7667'),
            font: (ctx) => ({
              family: '"Inter Variable", system-ui, sans-serif',
              size: 11,
              weight: points[ctx.index]?.isCurrent ? 700 : 500,
            }),
          },
        },
        y: { display: false, beginAtZero: true },
      },
    }),
    [points],
  )

  return (
    <div className="relative h-[196px] w-full">
      <Bar data={data} options={options} plugins={[readingBarLabelsPlugin]} />
    </div>
  )
}

export function AccuracyEvolutionLineChart({ points }: { points: AccuracyPoint[] }) {
  const data = useMemo(
    () => ({
      labels: points.map((p) => p.label),
      datasets: [
        {
          data: points.map((p) => p.accuracyPercent),
          borderColor: '#24211A',
          borderWidth: 2.2,
          tension: 0,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointBorderColor: '#24211A',
          pointBorderWidth: 2,
          pointBackgroundColor: points.map((_, i) =>
            i === points.length - 1 ? '#EBCB5F' : '#FFFFFF',
          ),
        },
      ],
    }),
    [points],
  )

  const options = useMemo<ChartOptions<'line'>>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 10, bottom: 4, left: 6, right: 10 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#24211A',
          titleColor: '#FFFDF6',
          bodyColor: '#F5E1A0',
          padding: 10,
          cornerRadius: 10,
          displayColors: false,
          callbacks: {
            title: (items) => points[items[0]?.dataIndex ?? 0]?.tooltipLabel ?? '',
            label: (item) => {
              const p = points[item.dataIndex]
              return p
                ? `${p.accuracyPercent}% de acerto (${p.questionsCorrect}/${p.questionsTotal} questões)`
                : ''
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: '#7B7667',
            font: { family: '"Inter Variable", system-ui, sans-serif', size: 11, weight: 500 },
          },
        },
        y: {
          min: 0,
          max: 100,
          border: { display: false },
          grid: { color: '#F0EBDD' },
          ticks: { display: false, stepSize: 25 },
        },
      },
    }),
    [points],
  )

  return (
    <div className="relative h-[156px] w-full">
      <Line data={data} options={options} />
    </div>
  )
}
