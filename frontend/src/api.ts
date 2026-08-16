import type { Site, Check, Incident } from './types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export async function fetchSites(): Promise<Site[]> {
  const res = await fetch(`${API_BASE}/api/sites`);
  if (!res.ok) throw new Error('Ошибка загрузки сайтов');
  return res.json();
}

export async function addSite(url: string, name?: string, check_interval?: number) {
  const res = await fetch(`${API_BASE}/api/sites`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, name, check_interval }),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Ошибка добавления сайта');
  }
  return res.json();
}

export async function deleteSite(id: number) {
  const res = await fetch(`${API_BASE}/api/sites/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Ошибка удаления сайта');
  return res.json();
}

export async function fetchSiteHistory(id: number): Promise<Check[]> {
  const res = await fetch(`${API_BASE}/api/sites/${id}/history`);
  if (!res.ok) throw new Error('Ошибка загрузки истории');
  return res.json();
}

export async function fetchSiteIncidents(id: number): Promise<Incident[]> {
  const res = await fetch(`${API_BASE}/api/sites/${id}/incidents`);
  if (!res.ok) throw new Error('Ошибка загрузки инцидентов');
  return res.json();
}