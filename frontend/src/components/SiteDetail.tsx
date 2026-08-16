import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchSites, fetchSiteHistory, fetchSiteIncidents, deleteSite } from '../api';
import type { Site, Check, Incident } from '../types';
import StatusBadge from './StatusBadge';
import ResponseTimeChart from './ResponseTimeChart';
import IncidentTimeline from './IncidentTimeline';
import ConfirmModal from './ConfirmModal';
import type { Period } from './ResponseTimeChart';
import UptimeChart from './UptimeChart';
import StatsCard from './StatsCard';

export default function SiteDetail() {
    const { id } = useParams<{ id: string }>();
    const [site, setSite] = useState<Site | null>(null);
    const [checks, setChecks] = useState<Check[]>([]);
    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [period, setPeriod] = useState<Period>('24h');
    const [uptimePeriod, setUptimePeriod] = useState<Period>('24h');
    const [statsPeriod, setStatsPeriod] = useState<Period>('24h');

    useEffect(() => {
        const load = async () => {
            if (!id) return;
            try {
                const sites = await fetchSites();
                const found = sites.find((s) => s.id === Number(id));
                setSite(found || null);

                const [history, incs] = await Promise.all([
                    fetchSiteHistory(Number(id)),
                    fetchSiteIncidents(Number(id)),
                ]);
                setChecks(history);
                setIncidents(incs);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        load();

        const interval = setInterval(load, 30000);
        return () => clearInterval(interval);
    }, [id]);

    const handleDelete = async () => {
        if (!site) return;
        await deleteSite(site.id);
        window.location.href = '/';
    };

    if (loading) {
        return (
            <div className="text-center py-12 text-gray-500">Загрузка...</div>
        );
    }

    if (!site) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 text-lg mb-4">Сайт не найден</p>
                <Link to="/" className="text-green-400 hover:underline">
                    Вернуться на главную
                </Link>
            </div>
        );
    }

    const sslDays = site.ssl_expiry_date
        ? Math.ceil((new Date(site.ssl_expiry_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : null;
    const domainDays = site.domain_expiry_date
        ? Math.ceil((new Date(site.domain_expiry_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : null;

    const getSslColor = () => {
        if (sslDays === null) return 'text-gray-500';
        if (sslDays < 7) return 'text-red-400';
        if (sslDays < 30) return 'text-yellow-400';
        return 'text-green-400';
    };

    const getDomainColor = () => {
        if (domainDays === null) return 'text-gray-500';
        if (domainDays < 7) return 'text-red-400';
        if (domainDays < 30) return 'text-yellow-400';
        return 'text-green-400';
    };

    return (
        <div className="space-y-6">
            <Link
                to="/"
                className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition text-sm"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Назад
            </Link>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                    <div className="min-w-0 flex-1">
                        <h1 className="text-xl sm:text-2xl font-bold mb-1 truncate">{site.name || site.url}</h1>
                        <p className="text-gray-500 text-sm truncate">{site.url}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                        <StatusBadge status={site.status} />
                        <button
                            onClick={() => setShowModal(true)}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap"
                        >
                            Удалить
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                    <div className="bg-gray-800 rounded-lg p-2.5 sm:p-3">
                        <p className="text-xs text-gray-500 mb-0.5 sm:mb-1">Время ответа</p>
                        <p className="text-base sm:text-lg font-mono">{site.response_time ? `${site.response_time} мс` : '—'}</p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-2.5 sm:p-3">
                        <p className="text-xs text-gray-500 mb-0.5 sm:mb-1">Интервал</p>
                        <p className="text-base sm:text-lg">{site.check_interval} мин</p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-2.5 sm:p-3">
                        <p className="text-xs text-gray-500 mb-0.5 sm:mb-1">SSL</p>
                        <p className={`text-base sm:text-lg ${getSslColor()}`}>
                            {sslDays !== null ? `${sslDays} дн` : '—'}
                        </p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-2.5 sm:p-3">
                        <p className="text-xs text-gray-500 mb-0.5 sm:mb-1">Домен</p>
                        <p className={`text-base sm:text-lg ${getDomainColor()}`}>
                            {domainDays !== null ? `${domainDays} дн` : '—'}
                        </p>
                    </div>
                </div>
            </div>

            <ResponseTimeChart
                checks={checks}
                period={period}
                onPeriodChange={setPeriod}
            />

            <UptimeChart
                checks={checks}
                period={uptimePeriod}
                onPeriodChange={setUptimePeriod}
            />

            <StatsCard
                checks={checks}
                period={statsPeriod}
                onPeriodChange={setStatsPeriod}
            />

            <IncidentTimeline incidents={incidents} />

            <ConfirmModal
                isOpen={showModal}
                title="Удалить сайт"
                message={`Вы уверены, что хотите удалить «${site.name || site.url}» из мониторинга? Все данные проверок и инцидентов будут потеряны.`}
                onConfirm={() => {
                    handleDelete();
                    setShowModal(false);
                }}
                onCancel={() => setShowModal(false)}
            />
        </div>
    );
}