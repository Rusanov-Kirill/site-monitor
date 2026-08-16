import { Router, type Request, type Response } from 'express';
import db from '../database.js';
import { checkSsl } from '../api/sslChecker.js';
import { checkWhois } from '../api/whoisChecker.js';

const router = Router();

router.get('/', (_: Request, res: Response) => {
  const sites = db.prepare('SELECT * FROM sites ORDER BY created_at DESC').all();
  res.json(sites);
});

router.post('/', async (req: Request, res: Response) => {
  const { url, name, check_interval } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'URL обязателен' });
  }
  try {
    new URL(url);
  } catch {
    return res.status(400).json({ error: 'Некорректный URL' });
  }

  const stmt = db.prepare('INSERT INTO sites (url, name, check_interval) VALUES (?, ?, ?)');
  try {
    const info = stmt.run(url, name || url, check_interval || 5);
    const newSite = db.prepare('SELECT * FROM sites WHERE id = ?').get(info.lastInsertRowid);

    const siteId = info.lastInsertRowid as number;

    if (url.startsWith('https://')) {
      checkSsl(url).then(result => {
        if (!result.error && result.expiry_date) {
          db.prepare('UPDATE sites SET ssl_expiry_date = ?, updated_at = datetime(\'now\') WHERE id = ?')
            .run(result.expiry_date, siteId);
        }
      }).catch(() => { });
    }

    checkWhois(url).then(result => {
      if (!result.error && result.expiry_date) {
        db.prepare('UPDATE sites SET domain_expiry_date = ?, updated_at = datetime(\'now\') WHERE id = ?')
          .run(result.expiry_date, siteId);
      }
    }).catch(() => { });

    res.status(201).json(newSite);
  } catch (err: any) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Сайт с таким URL уже существует' });
    }
    throw err;
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  const id = Number(req.params['id']);
  if (isNaN(id)) return res.status(400).json({ error: 'Неверный ID' });

  const site = db.prepare('SELECT * FROM sites WHERE id = ?').get(id);
  if (!site) return res.status(404).json({ error: 'Сайт не найден' });

  db.prepare('DELETE FROM sites WHERE id = ?').run(id);
  res.json({ message: 'Сайт удалён' });
});

router.get('/:id/history', (req: Request, res: Response) => {
  const id = Number(req.params['id']);
  if (isNaN(id)) return res.status(400).json({ error: 'Неверный ID' });

  const site = db.prepare('SELECT id FROM sites WHERE id = ?').get(id);
  if (!site) return res.status(404).json({ error: 'Сайт не найден' });

  const checks = db
    .prepare('SELECT * FROM checks WHERE site_id = ? ORDER BY timestamp DESC LIMIT 500')
    .all(id);
  res.json(checks);
});

router.get('/:id/incidents', (req: Request, res: Response) => {
  const id = Number(req.params['id']);
  if (isNaN(id)) return res.status(400).json({ error: 'Неверный ID' });

  const site = db.prepare('SELECT id FROM sites WHERE id = ?').get(id);
  if (!site) return res.status(404).json({ error: 'Сайт не найден' });

  const incidents = db
    .prepare('SELECT * FROM incidents WHERE site_id = ? ORDER BY started_at DESC')
    .all(id);
  res.json(incidents);
});

export default router;