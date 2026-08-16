import type { Check } from '../types';
import type { Period } from './ResponseTimeChart';
import { parseUTCtoLocal } from '../utils';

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

function percentile(sorted: number[], p: number): number | null {
  if (sorted.length === 0) return null;
  const index = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sorted[lower]!;
  return sorted[lower]! + (index - lower) * (sorted[upper]! - sorted[lower]!);
}

export default function StatsCard({ checks, period, onPeriodChange }: Props) {
  const now = new Date();
  const periodMs = PERIOD_MS[period];

  const responseTimes = checks
    .filter((c) => {
      const localTime = parseUTCtoLocal(c.timestamp);
      return (
        localTime.getTime() > now.getTime() - periodMs &&
        c.status === 'online' &&
        c.response_time !== null
      );
    })
    .map((c) => c.response_time!);

  const sorted = [...responseTimes].sort((a, b) => a - b);
  const count = sorted.length;

  const avg =
    count > 0
      ? Math.round(sorted.reduce((sum, val) => sum + val, 0) / count)
      : null;

  const median = count > 0 ? percentile(sorted, 50) : null;
  const p95 = count > 0 ? percentile(sorted, 95) : null;
  const p99 = count > 0 ? percentile(sorted, 99) : null;

  const formatMs = (value: number | null) =>
    value !== null ? `${Math.round(value)} мс` : '—';

  const stats = [
    { label: 'Среднее', value: avg },
    { label: 'Медиана', value: median },
    { label: 'P95', value: p95 },
    { label: 'P99', value: p99 },
  ];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h3 className="font-semibold">Время ответа (статистика)</h3>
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

      {count === 0 ? (
        <p className="text-gray-500 text-sm text-center py-6">Нет данных за выбранный период</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-gray-800 rounded-lg p-4 text-center">
              <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
              <p className="text-xl font-mono font-semibold text-gray-100">
                {formatMs(stat.value)}
              </p>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-600 mt-3 text-center">
        На основе {count} успешных проверок
      </p>
    </div>
  );
}