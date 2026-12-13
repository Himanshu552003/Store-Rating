const { PrismaClient } = require('@prisma/client');

// single prisma instance shared across the app
const prisma = new PrismaClient();

module.exports = prisma;
