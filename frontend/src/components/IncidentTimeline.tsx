import type { Incident } from '../types';
import { parseUTCtoLocal } from '../utils';

interface Props {
  incidents: Incident[];
}

function formatDate(dateStr: string): string {
  const date = parseUTCtoLocal(dateStr);
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getDuration(start: string, end: string | null): string {
  const startDate = parseUTCtoLocal(start);
  const endDate = end ? parseUTCtoLocal(end) : new Date();
  const diffMin = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60));
  if (diffMin < 60) return `${diffMin} мин`;
  const hours = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  return `${hours}ч ${mins}м`;
}

export default function IncidentTimeline({ incidents }: Props) {
  if (incidents.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="font-semibold mb-4">Инциденты</h3>
        <p className="text-gray-500 text-sm">Инцидентов пока не было 🎉</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="font-semibold mb-4">Инциденты</h3>
      <div className="space-y-3">
        {incidents.map((incident) => (
          <div
            key={incident.id}
            className="flex gap-3 p-3 bg-red-500/5 border border-red-500/10 rounded-lg"
          >
            <div className="flex flex-col items-center gap-1 pt-1">
              <div className="w-2 h-2 rounded-full bg-red-400" />
              {!incident.ended_at && <div className="w-0.5 flex-1 bg-red-500/20" />}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-300">{incident.description}</p>
              <div className="flex gap-3 mt-1 text-xs text-gray-500">
                <span>{formatDate(incident.started_at)}</span>
                {incident.ended_at ? (
                  <>
                    <span>→ {formatDate(incident.ended_at)}</span>
                    <span className="text-gray-600">
                      ({getDuration(incident.started_at, incident.ended_at)})
                    </span>
                  </>
                ) : (
                  <span className="text-red-400 font-medium">Продолжается</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}