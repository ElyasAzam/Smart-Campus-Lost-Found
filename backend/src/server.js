require('./config/env');
const app = require('./app');
const prisma = require('./config/db');

const port = process.env.PORT || 5000;
const server = app.listen(port, '0.0.0.0', () => console.log(`API running on port ${port}`));

const shutdown = async () => {
  console.log('Shutting down...');
  server.close(async () => { await prisma.$disconnect(); process.exit(0); });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
