const app = require('./src/app');
const { ensureSchema, testConnection } = require('./src/config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  await testConnection();
  await ensureSchema();
  app.listen(PORT, () => {
    console.log(`NexusERP running at http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start NexusERP:', error.message || error.code || 'Unknown startup error');
  process.exit(1);
});
