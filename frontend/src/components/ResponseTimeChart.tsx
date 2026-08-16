import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
} from 'chart.js';
import type { Check } from '../types';
import { parseUTCtoLocal } from '../utils';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler);

export type Period = '1h' | '8h' | '24h' | '7d';

interface Props {
  checks: Check[];
  period: Period;
  onPeriodChange: (period: Period) => void;
}

const PERIOD_LABELS: Record<Period, string> = {
  '1h': '1 час',
  '8h': '8 часов',
  '24h': '24 часа',
  '7d': '7 дней',
};

const PERIOD_MS: Record<Period, number> = {
  '1h': 60 * 60 * 1000,
  '8h': 8 * 60 * 60 * 1000,
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
};

export default function ResponseTimeChart({ checks, period, onPeriodChange }: Props) {
  const now = new Date();
  const periodMs = PERIOD_MS[period];

  const filtered = checks
    .filter((c) => {
      const localTime = parseUTCtoLocal(c.timestamp);
      return localTime.getTime() > now.getTime() - periodMs;
    })
    .sort((a, b) => parseUTCtoLocal(a.timestamp).getTime() - parseUTCtoLocal(b.timestamp).getTime());

  const formatLabel = (timestamp: string) => {
    const date = parseUTCtoLocal(timestamp);
    const isToday = date.toDateString() === now.toDateString();

    if (period === '1h' || period === '8h') {
      return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    }

    if (period === '24h') {
      return isToday
        ? date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
        : date.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    }

    return date.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  const labels = filtered.map((c) => formatLabel(c.timestamp));
  const data = filtered.map((c) => c.response_time ?? null);

  const timezoneOffset = -now.getTimezoneOffset() / 60;
  const utcSign = timezoneOffset >= 0 ? '+' : '';
  const utcLabel = `UTC${utcSign}${timezoneOffset}`;

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Время ответа (мс)',
        data,
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        tension: 0.3,
        pointRadius: period === '7d' ? 1 : 2,
        pointHoverRadius: 5,
        pointBackgroundColor: '#22c55e',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1f2937',
        titleColor: '#f3f4f6',
        bodyColor: '#d1d5db',
        borderColor: '#374151',
        borderWidth: 1,
        padding: 10,
        displayColors: false,
        callbacks: {
          title: (ctx: any) => {
            const index = ctx[0]?.dataIndex;
            if (index !== undefined && filtered[index]) {
              const fullDate = parseUTCtoLocal(filtered[index]!.timestamp);
              return fullDate.toLocaleString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              });
            }
            return '';
          },
          label: (ctx: any) => `${ctx.parsed.y} мс`,
        },
      },
    },
    scales: {
      x: {
        display: true,
        grid: { color: '#1f2937' },
        ticks: {
          color: '#6b7280',
          maxTicksLimit: period === '7d' ? 7 : 8,
          font: { size: 11 },
        },
      },
      y: {
        display: true,
        beginAtZero: true,
        grid: { color: '#1f2937' },
        ticks: {
          color: '#6b7280',
          font: { size: 11 },
          callback: (value: any) => `${value} мс`,
        },
      },
    },
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold">Время ответа</h3>
          <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded whitespace-nowrap">{utcLabel}</span>
        </div>
        <div className="flex gap-1 bg-gray-800 rounded-lg p-0.5 self-start sm:self-auto">
          {(Object.keys(PERIOD_LABELS) as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => onPeriodChange(p)}
              className={`px-3 py-1 text-xs rounded-md transition cursor-pointer ${period === p
                  ? 'bg-green-600 text-white'
                  : 'text-gray-400 hover:text-white'
                }`}
            >
              {PERIOD_LABELS[p]}
            </button>
          ))}
        </div>
      </div>
      <div className="h-64">
        {filtered.length === 0 ? (
          <p className="text-gray-500 text-sm text-center pt-20">Нет данных за выбранный период</p>
        ) : (
          <Line data={chartData} options={options} />
        )}
      </div>
    </div>
  );
}