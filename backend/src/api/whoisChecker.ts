import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const whois = require('whois');

export interface WhoisResult {
  expiry_date: string | null;
  error: string | null;
}

function getRootDomain(hostname: string): string {
  const parts = hostname.split('.');
  if (parts.length <= 2) return hostname;
  return parts.slice(-2).join('.');
}

export function checkWhois(url: string): Promise<WhoisResult> {
  return new Promise((resolve) => {
    try {
      const hostname = new URL(url).hostname;
      const rootDomain = getRootDomain(hostname);

      console.log(`[WHOIS] Запрос для ${rootDomain} (исходный: ${hostname})`);

      whois.lookup(rootDomain, (err: Error | null, data: string | any[]) => {
        if (err) {
          console.error(`[WHOIS] Ошибка для ${rootDomain}:`, err.message);
          return resolve({ expiry_date: null, error: err.message });
        }

        const rawData = Array.isArray(data) ? JSON.stringify(data) : data;

        const patterns = [
          /Registry Expiry Date:\s*(.+)/i,
          /Expiry Date:\s*(.+)/i,
          /Expiration Date:\s*(.+)/i,
          /paid-till:\s*(.+)/i,
          /Registrar Registration Expiration Date:\s*(.+)/i,
          /Domain Expiration Date:\s*(.+)/i,
        ];

        for (const pattern of patterns) {
          const match = rawData.match(pattern);
          if (match && match[1]) {
            const expiryDate = new Date(match[1]);
            if (!isNaN(expiryDate.getTime())) {
              console.log(`[WHOIS] Найдена дата для ${rootDomain}: ${expiryDate.toISOString()}`);
              return resolve({ expiry_date: expiryDate.toISOString(), error: null });
            }
          }
        }

        console.log(`[WHOIS] Дата не найдена в ответе для ${rootDomain}`);
        resolve({ expiry_date: null, error: 'Дата истечения не найдена в WHOIS' });
      });
    } catch (err: any) {
      console.error(`[WHOIS] Исключение для ${url}:`, err.message);
      resolve({ expiry_date: null, error: err.message });
    }
  });
}