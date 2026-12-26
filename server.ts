import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface DemoRequestRecord {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  group: string;
  message: string;
  submittedAt: string;
}

const demoRequests: DemoRequestRecord[] = [];

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'aarohan-landing' });
  });

  app.post('/api/demo-request', (req, res) => {
    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const role = typeof body.role === 'string' ? body.role.trim() : '';
    const company = typeof body.company === 'string' ? body.company.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const group = typeof body.group === 'string' ? body.group.trim() : 'First-time managers';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!company || company.length < 2) {
      return res.status(400).json({ error: 'Please enter your company or organisation name.' });
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid work email address.' });
    }

    const record: DemoRequestRecord = {
      id: `AAR-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      name,
      role: role || 'Leadership Stakeholder',
      company,
      email,
      group,
      message,
      submittedAt: new Date().toISOString(),
    };

    demoRequests.push(record);
    if (demoRequests.length > 200) {
      demoRequests.shift();
    }

    return res.status(201).json({
      success: true,
      referenceId: record.id,
      submittedAt: record.submittedAt,
      message: `Thank you, ${record.name}. A MultipliersKraft consultant will reach out to ${record.email}.`,
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AAROHAN server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
