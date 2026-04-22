require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });
prisma.$connect()
  .then(() => {
    console.log('Connected to Prisma successfully!');
    process.exit(0);
  })
  .catch(e => {
    console.error('Failed to connect:', e);
    process.exit(1);
  });
