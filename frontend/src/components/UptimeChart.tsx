import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js';
import type { Check } from '../types';
import { parseUTCtoLocal } from '../utils';
import type { Period } from './ResponseTimeChart';

ChartJS.register(ArcElement, Tooltip);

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

export default function UptimeChart({ checks, period, onPeriodChange }: Props) {
  const now = new Date();
  const periodMs = PERIOD_MS[period];

  const filtered = checks.filter((c) => {
    const localTime = parseUTCtoLocal(c.timestamp);
    return localTime.getTime() > now.getTime() - periodMs;
  });

  const total = filtered.length;
  const online = filtered.filter((c) => c.status === 'online').length;
  const uptime = total > 0 ? (online / total) * 100 : null;

  const getColor = (value: number | null) => {
    if (value === null) return '#6b7280';
    if (value >= 99.9) return '#22c55e';
    if (value >= 99) return '#eab308';
    if (value >= 95) return '#f97316';
    return '#ef4444';
  };

  const chartData = {
    datasets: [
      {
        data: uptime !== null ? [uptime, 100 - uptime] : [1, 0],
        backgroundColor:
          uptime !== null
            ? [getColor(uptime), '#1f2937']
            : ['#374151', '#1f2937'],
        borderWidth: 0,
        cutout: '80%',
        circumference: 360,
        rotation: -90,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      tooltip: { enabled: false },
      legend: { display: false },
    },
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h3 className="font-semibold">Доступность (uptime)</h3>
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

      <div className="flex items-center justify-center">
        <div className="relative w-48 h-48">
          <Doughnut data={chartData} options={options} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {uptime !== null ? (
              <>
                <span className="text-3xl font-bold" style={{ color: getColor(uptime) }}>
                  {uptime.toFixed(2)}%
                </span>
                <span className="text-xs text-gray-500 mt-1">
                  {online}/{total} проверок
                </span>
              </>
            ) : (
              <span className="text-sm text-gray-500">Нет данных</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}