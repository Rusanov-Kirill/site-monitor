import { get } from 'node:https';
import { request as httpRequest } from 'node:http';
import { URL } from 'node:url';

export interface CheckResult {
  status: 'online' | 'offline';
  status_code: number | null;
  response_time: number;
  error_message: string | null;
}

export function checkSite(url: string): Promise<CheckResult> {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const parsedUrl = new URL(url);
    const isHttps = parsedUrl.protocol === 'https:';
    const client = isHttps ? get : httpRequest;

    const req = client(
      url,
      { timeout: 10000, headers: { 'User-Agent': 'SiteMonitor/1.0' } },
      (res) => {
        const responseTime = Date.now() - startTime;
        res.resume();
        res.on('end', () => {
          resolve({
            status: res.statusCode && res.statusCode < 500 ? 'online' : 'offline',
            status_code: res.statusCode ?? null,
            response_time: responseTime,
            error_message: null,
          });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy();
      resolve({
        status: 'offline',
        status_code: null,
        response_time: Date.now() - startTime,
        error_message: 'Таймаут соединения (10с)',
      });
    });

    req.on('error', (err) => {
      resolve({
        status: 'offline',
        status_code: null,
        response_time: Date.now() - startTime,
        error_message: err.message,
      });
    });
  });
}