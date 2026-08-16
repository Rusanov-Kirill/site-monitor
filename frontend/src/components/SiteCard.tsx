import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Site } from '../types';
import StatusBadge from './StatusBadge';
import ConfirmModal from './ConfirmModal';

interface Props {
  site: Site;
  onDelete: (id: number) => void;
}

export default function SiteCard({ site, onDelete }: Props) {
  const [showModal, setShowModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(site.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = site.url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const sslDays = site.ssl_expiry_date
    ? Math.ceil((new Date(site.ssl_expiry_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;
  const domainDays = site.domain_expiry_date
    ? Math.ceil((new Date(site.domain_expiry_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <>
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition group">
        <div className="flex items-start justify-between mb-3">
          <div className="min-w-0">
            <h3 className="font-semibold text-lg truncate">{site.name || site.url}</h3>
            <button
              onClick={handleCopyUrl}
              className="text-sm text-gray-500 truncate hover:text-gray-300 transition cursor-pointer flex items-center gap-1 group/url"
              title="Нажмите, чтобы скопировать URL"
            >
              <span className="truncate">{site.url}</span>
              {copied ? (
                <svg className="w-3.5 h-3.5 text-green-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5 opacity-0 group-hover/url:opacity-100 transition shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
              )}
            </button>
          </div>
          <StatusBadge status={site.status} />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-gray-800 rounded-lg p-2.5">
            <p className="text-xs text-gray-500">Время ответа</p>
            <p className="text-sm font-mono">{site.response_time ? `${site.response_time} мс` : '—'}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-2.5">
            <p className="text-xs text-gray-500">Интервал</p>
            <p className="text-sm">{site.check_interval} мин</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-2.5">
            <p className="text-xs text-gray-500">SSL</p>
            <p className={`text-sm ${sslDays !== null && sslDays < 30 ? 'text-yellow-400' : sslDays !== null ? 'text-green-400' : 'text-gray-500'}`}>
              {sslDays !== null ? `${sslDays} дн` : '—'}
            </p>
          </div>
          <div className="bg-gray-800 rounded-lg p-2.5">
            <p className="text-xs text-gray-500">Домен</p>
            <p className={`text-sm ${domainDays !== null && domainDays < 30 ? 'text-yellow-400' : domainDays !== null ? 'text-green-400' : 'text-gray-500'}`}>
              {domainDays !== null ? `${domainDays} дн` : '—'}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Link
            to={`/site/${site.id}`}
            className="flex-1 text-center bg-gray-800 hover:bg-gray-700 text-sm py-2 rounded-lg transition cursor-pointer"
          >
            Подробнее
          </Link>
          <button
            onClick={() => setShowModal(true)}
            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm px-4 py-2 rounded-lg transition cursor-pointer"
          >
            Удалить
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={showModal}
        title="Удалить сайт"
        message={`Вы уверены, что хотите удалить «${site.name || site.url}» из мониторинга? Все данные проверок и инцидентов будут потеряны.`}
        onConfirm={() => {
          onDelete(site.id);
          setShowModal(false);
        }}
        onCancel={() => setShowModal(false)}
      />
    </>
  );
}