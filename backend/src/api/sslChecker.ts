import tls from 'node:tls';
import { URL } from 'node:url';

export interface SslResult {
  expiry_date: string | null;
  days_remaining: number | null;
  error: string | null;
}

export function checkSsl(url: string): Promise<SslResult> {
  return new Promise((resolve) => {
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.protocol !== 'https:') {
        return resolve({ expiry_date: null, days_remaining: null, error: 'Не HTTPS' });
      }

      const host = parsedUrl.hostname;
      const port = 443;

      const socket = tls.connect(
        { host, port, servername: host, rejectUnauthorized: false },
        () => {
          const cert = socket.getPeerCertificate();
          socket.end();

          if (!cert || !cert.valid_to) {
            return resolve({ expiry_date: null, days_remaining: null, error: 'Сертификат не получен' });
          }

          const expiryDate = new Date(cert.valid_to);
          const now = new Date();
          const daysRemaining = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

          resolve({
            expiry_date: expiryDate.toISOString(),
            days_remaining: daysRemaining,
            error: null,
          });
        }
      );

      socket.on('error', (err) => {
        resolve({ expiry_date: null, days_remaining: null, error: err.message });
      });

      socket.setTimeout(10000, () => {
        socket.destroy();
        resolve({ expiry_date: null, days_remaining: null, error: 'Таймаут SSL-подключения' });
      });
    } catch {
      resolve({ expiry_date: null, days_remaining: null, error: 'Некорректный URL' });
    }
  });
}