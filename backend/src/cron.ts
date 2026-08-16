import cron from 'node-cron';
import db from './database.js';
import { checkSite } from './api/checker.js';
import { checkSsl } from './api/sslChecker.js';
import { checkWhois } from './api/whoisChecker.js';
import type { Site } from './types.js';

function getSitesToCheck(): Site[] {
  return db
    .prepare(
      `SELECT * FROM sites 
       WHERE last_checked_at IS NULL 
          OR (strftime('%s','now') - strftime('%s', last_checked_at)) >= check_interval * 60
       ORDER BY last_checked_at ASC NULLS FIRST`
    )
    .all() as Site[];
}

async function performCheck(site: Site) {
  const startTime = Date.now();

  try {
    const checkResult = await checkSite(site.url);

    db.prepare(
      `INSERT INTO checks (site_id, status, response_time, status_code, error_message) 
       VALUES (?, ?, ?, ?, ?)`
    ).run(site.id, checkResult.status, checkResult.response_time, checkResult.status_code, checkResult.error_message);

    db.prepare(
      `UPDATE sites SET status = ?, last_checked_at = datetime('now'), response_time = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(checkResult.status, checkResult.response_time, site.id);

    if (checkResult.status !== site.status && site.status !== 'unknown') {
      if (checkResult.status === 'offline') {
        db.prepare(
          `INSERT INTO incidents (site_id, started_at, description) VALUES (?, datetime('now'), ?)`
        ).run(site.id, `Сайт недоступен: ${checkResult.error_message || 'Нет ответа'}`);
      } else {
        db.prepare(
          `UPDATE incidents SET ended_at = datetime('now') WHERE site_id = ? AND ended_at IS NULL`
        ).run(site.id);
      }
    }

    return checkResult;
  } catch (err: any) {
    console.error(`[CRON] Ошибка проверки ${site.url}:`, err.message);
    db.prepare(
      `INSERT INTO checks (site_id, status, response_time, status_code, error_message) 
       VALUES (?, 'offline', ?, NULL, ?)`
    ).run(site.id, Date.now() - startTime, err.message);
  }
}

async function performSslCheck(site: Site) {
  if (!site.url.startsWith('https://')) return;
  const result = await checkSsl(site.url);
  if (!result.error && result.expiry_date) {
    db.prepare(`UPDATE sites SET ssl_expiry_date = ?, updated_at = datetime('now') WHERE id = ?`).run(
      result.expiry_date,
      site.id
    );
  }
}

async function performWhoisCheck(site: Site) {
  const result = await checkWhois(site.url);
  if (!result.error && result.expiry_date) {
    db.prepare(`UPDATE sites SET domain_expiry_date = ?, updated_at = datetime('now') WHERE id = ?`).run(
      result.expiry_date,
      site.id
    );
  }
}

export function startCronJobs() {
  cron.schedule('* * * * *', async () => {
    const sites = getSitesToCheck();
    if (sites.length === 0) return;
    console.log(`[CRON] Проверка ${sites.length} сайтов...`);
    await Promise.all(sites.map(performCheck));
  });

  cron.schedule('0 3 * * *', async () => {
    console.log('[CRON] Ежедневная проверка SSL и WHOIS...');
    const sites = db.prepare('SELECT * FROM sites').all() as Site[];
    await Promise.all([
      ...sites.map(performSslCheck),
      ...sites.map(performWhoisCheck),
    ]);
  });

  console.log('✅ Cron-задачи запущены');
}