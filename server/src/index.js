import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import healthRouter from './routes/health.js';
import reportsRouter from './routes/reports.js';
import matchesRouter from './routes/matches.js';
import { UPLOADS_DIR } from './middleware/upload.js';

const app = express();
const PORT = process.env.PORT || 5001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: CLIENT_ORIGIN,
  })
);
app.use(express.json());
app.use('/uploads', express.static(UPLOADS_DIR));

app.get('/', (_req, res) => {
  res.json({
    name: 'ReturnRadar API',
    message: 'AI-Powered Campus Lost & Found Detective backend is running.',
    healthEndpoint: '/api/health',
  });
});

app.use('/api/health', healthRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/matches', matchesRouter);

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Image size must be 5 MB or less.'
        : err.message;
    return res.status(400).json({ error: message });
  }
  const status = err.status || 500;
  return res.status(status).json({
    error: err.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`ReturnRadar server listening on http://localhost:${PORT}`);
});
