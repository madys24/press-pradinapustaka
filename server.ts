import express from 'express';
import http from 'http';
import path from 'path';
import type { ViteDevServer } from 'vite';
import dotenv from 'dotenv';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  appendBookComment,
  getOrCreateUser,
  getPortalSyncData,
  getPublicBootstrapData,
  insertPublicManuscript,
  insertTransaction,
  registerCollabContributor,
  saveAppSettings,
  saveFreelanceData,
  saveTeamAccounts,
  upsertBooks,
  upsertCollabProjects,
  upsertHkiRegistrations,
  upsertPackages,
} from './src/db/repository.ts';
import type { UserRole } from './src/types.ts';

dotenv.config();

function sendErrorResponse(res: express.Response, error: unknown, fallbackMessage: string) {
  console.error(fallbackMessage, error);
  const message = error instanceof Error ? error.message : fallbackMessage;
  res.status(500).json({ error: message });
}

async function startServer() {
  const app = express();
  const PORT = 3000;
  const httpServer = http.createServer(app);

  app.use(express.json({ limit: '5mb' }));

  // --------------------------------------------------------------------------
  // Public Read & Submission API Routes (Cloud SQL PostgreSQL)
  // --------------------------------------------------------------------------
  app.get('/api/public/bootstrap', async (_req, res) => {
    try {
      const payload = await getPublicBootstrapData();
      res.json(payload);
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to load public catalog data');
    }
  });

  app.post('/api/public/manuscripts', async (req, res) => {
    try {
      const book = req.body?.book;
      if (!book || typeof book !== 'object' || !book.id || !book.title || !book.author) {
        res.status(400).json({ error: 'Data pengajuan naskah tidak lengkap.' });
        return;
      }
      await insertPublicManuscript(book);
      res.status(201).json({ ok: true });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to submit manuscript');
    }
  });

  app.post('/api/public/hki', async (req, res) => {
    try {
      const registrations = req.body?.registrations;
      if (!Array.isArray(registrations)) {
        res.status(400).json({ error: 'Format data HKI tidak valid.' });
        return;
      }
      await upsertHkiRegistrations(registrations);
      res.json({ ok: true });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to save HKI registration');
    }
  });

  app.post('/api/public/transactions', async (req, res) => {
    try {
      const txRecord = req.body?.transaction;
      if (!txRecord || !txRecord.id || !txRecord.bookId || !txRecord.buyerName) {
        res.status(400).json({ error: 'Data transaksi tidak lengkap.' });
        return;
      }
      await insertTransaction(txRecord);
      res.status(201).json({ ok: true });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to record sales transaction');
    }
  });

  app.post('/api/public/collab/register', async (req, res) => {
    try {
      const { projectId, authorName, chapterId } = req.body ?? {};
      if (!projectId || !authorName || !chapterId) {
        res.status(400).json({ error: 'Data pendaftaran kontributor tidak lengkap.' });
        return;
      }
      await registerCollabContributor(String(projectId), String(authorName), String(chapterId));
      res.json({ ok: true });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to register collaborator');
    }
  });

  app.post('/api/public/comments', async (req, res) => {
    try {
      const { bookId, sender, senderName, message } = req.body ?? {};
      if (!bookId || !senderName || !message) {
        res.status(400).json({ error: 'Data komentar tidak lengkap.' });
        return;
      }
      const cleanSender = sender === 'editor' ? 'editor' : 'author';
      await appendBookComment(String(bookId), cleanSender, String(senderName), String(message));
      res.json({ ok: true });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to post book comment');
    }
  });

  // --------------------------------------------------------------------------
  // Protected Portal API Routes (Firebase Auth Bearer Token + Role Check)
  // --------------------------------------------------------------------------
  app.get('/api/portal/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : undefined;
      const user = await getOrCreateUser(uid, email, name);
      if (!user.active) {
        res.status(403).json({ error: 'Akun dinonaktifkan oleh Owner.' });
        return;
      }
      res.json({ user });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to synchronize user profile');
    }
  });

  app.get('/api/portal/sync', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : undefined;
      const user = await getOrCreateUser(uid, email, name);
      if (!user.active) {
        res.status(403).json({ error: 'Akun dinonaktifkan oleh Owner.' });
        return;
      }
      const payload = await getPortalSyncData(user.role as UserRole, user.name);
      res.json({ user, ...payload });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to load portal data');
    }
  });

  app.put('/api/portal/books', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      if (!['owner_admin', 'editor', 'admin_freelance'].includes(user.role)) {
        res.status(403).json({ error: 'Peran Anda tidak diizinkan mengubah daftar buku.' });
        return;
      }
      const books = req.body?.books;
      if (!Array.isArray(books)) {
        res.status(400).json({ error: 'Format data buku tidak valid.' });
        return;
      }
      await upsertBooks(books);
      res.json({ ok: true });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to update books');
    }
  });

  app.put('/api/portal/collab', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      if (!['owner_admin', 'editor'].includes(user.role)) {
        res.status(403).json({ error: 'Peran Anda tidak diizinkan mengubah buku kolaborasi.' });
        return;
      }
      const collabProjects = req.body?.collabProjects;
      if (!Array.isArray(collabProjects)) {
        res.status(400).json({ error: 'Format buku kolaborasi tidak valid.' });
        return;
      }
      await upsertCollabProjects(collabProjects);
      res.json({ ok: true });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to update collab projects');
    }
  });

  app.put('/api/portal/packages', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      if (user.role !== 'owner_admin') {
        res.status(403).json({ error: 'Hanya Owner yang dapat mengubah paket penerbitan.' });
        return;
      }
      const packages = req.body?.packages;
      if (!Array.isArray(packages)) {
        res.status(400).json({ error: 'Format paket tidak valid.' });
        return;
      }
      await upsertPackages(packages);
      res.json({ ok: true });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to update packages');
    }
  });

  app.put('/api/portal/settings', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      if (user.role !== 'owner_admin') {
        res.status(403).json({ error: 'Hanya Owner yang dapat mengubah pengaturan royalti.' });
        return;
      }
      const { royaltyPercentage, printBaseCost } = req.body ?? {};
      await saveAppSettings(Number(royaltyPercentage ?? 45), Number(printBaseCost ?? 35000));
      res.json({ ok: true });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to update settings');
    }
  });

  app.put('/api/portal/freelance', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      if (!['owner_admin', 'admin_freelance'].includes(user.role)) {
        res.status(403).json({ error: 'Peran Anda tidak memiliki akses ke data operasional freelance.' });
        return;
      }
      const { assignments, payouts } = req.body ?? {};
      await saveFreelanceData(user.role as UserRole, user.name, assignments, payouts);
      res.json({ ok: true });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to save freelance records');
    }
  });

  app.put('/api/portal/users', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      if (user.role !== 'owner_admin') {
        res.status(403).json({ error: 'Hanya Owner yang dapat mengelola akun tim.' });
        return;
      }
      const portalUsers = req.body?.portalUsers;
      if (!Array.isArray(portalUsers)) {
        res.status(400).json({ error: 'Format daftar pengguna tidak valid.' });
        return;
      }
      await saveTeamAccounts(portalUsers);
      res.json({ ok: true });
    } catch (error) {
      sendErrorResponse(res, error, 'Failed to update team accounts');
    }
  });

  // --------------------------------------------------------------------------
  // Vite Dev Middleware / Production SPA Static Handler (/product/<slug> ready)
  // --------------------------------------------------------------------------
  let viteServer: ViteDevServer | null = null;

  if (process.env.NODE_ENV !== 'production') {
    const vitePromise = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: {
          middlewareMode: true,
          hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        },
        appType: 'spa',
      }),
    );

    vitePromise
      .then((vite) => {
        viteServer = vite;
      })
      .catch((err) => {
        console.error('Failed to initialize Vite dev server:', err);
      });

    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        return vite.middlewares(req, res, next);
      } catch (err) {
        return next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Pradina Pustaka Express Server running on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    if (viteServer) {
      await viteServer.close().catch(() => {});
    }
    httpServer.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer();
