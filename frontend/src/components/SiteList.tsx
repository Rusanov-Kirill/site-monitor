import { useEffect, useState } from 'react';
import { fetchSites, deleteSite } from '../api';
import type { Site } from '../types';
import AddSiteForm from './AddSiteForm';
import SiteCard from './SiteCard';

export default function SiteList() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSites = async () => {
    try {
      setError('');
      const data = await fetchSites();
      setSites(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSites();
    const interval = setInterval(loadSites, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleDelete = async (id: number) => {
    try {
      await deleteSite(id);
      setSites((prev) => prev.filter((s) => s.id !== id));
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div>
      <AddSiteForm onAdd={loadSites} />

      {error && (
        <p className="text-red-400 text-sm mb-4 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
          {error}
        </p>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-500">Загрузка...</div>
      ) : sites.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg mb-2">Нет сайтов для мониторинга</p>
          <p className="text-gray-600 text-sm">Добавьте первый сайт с помощью формы выше</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sites.map((site) => (
            <SiteCard key={site.id} site={site} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}