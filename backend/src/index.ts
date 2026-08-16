import express from 'express';
import cors from 'cors';
import { startCronJobs } from './cron.js';
import sitesRouter from './routes/sites.js';

const app = express();
const PORT = process.env['PORT'] || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/sites', sitesRouter);

app.get('/', (_, res) => {
  res.send('Site Monitor API is running');
});

startCronJobs();

app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
});