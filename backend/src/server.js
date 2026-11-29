import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

const startServer = async () => {
  await connectDB();

  const PORT = parseInt(env.PORT, 10) || 5000;

  const server = app.listen(PORT, () => {
    console.log(`[FrameDeck Backend] Architecture running on http://localhost:${PORT}`);
    console.log(`[Environment] ${env.NODE_ENV}`);
  });

  // Graceful shutdown
  const shutdown = async (signal) => {
    console.log(`\n[FrameDeck Backend] Received ${signal}. Closing gracefully...`);
    server.close(() => {
      console.log('[FrameDeck Backend] HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

// Only bind a port when running outside Vercel serverless
if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('[FrameDeck Backend] Fatal bootstrap error:', err);
    process.exit(1);
  });
}

export default app;
