// seeds the database with demo data
// run with: npm run db:seed
require('dotenv').config({ quiet: true });

const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const users = [
  {
    name: 'System Administrator Account',
    email: 'admin@storerating.com',
    password: 'Admin@123',
    address: 'Head Office, MG Road, Bengaluru, Karnataka',
    role: 'ADMIN',
  },
  {
    name: 'Priyanka Ramesh Deshmukh',
    email: 'priyanka.owner@storerating.com',
    password: 'Owner@123',
    address: 'Shop 12, FC Road, Pune, Maharashtra',
    role: 'STORE_OWNER',
  },
  {
    name: 'Mohammed Imran Qureshi',
    email: 'imran.owner@storerating.com',
    password: 'Owner@123',
    address: 'Banjara Hills, Hyderabad, Telangana',
    role: 'STORE_OWNER',
  },
  {
    name: 'Aniket Suresh Kulkarni',
    email: 'aniket@example.com',
    password: 'User@123',
    address: 'Kothrud, Pune, Maharashtra',
    role: 'USER',
  },
  {
    name: 'Sneha Venkatesh Iyer',
    email: 'sneha@example.com',
    password: 'User@123',
    address: 'Adyar, Chennai, Tamil Nadu',
    role: 'USER',
  },
  {
    name: 'Arjun Prakash Reddy Nair',
    email: 'arjun@example.com',
    password: 'User@123',
    address: 'Indiranagar, Bengaluru, Karnataka',
    role: 'USER',
  },
];

const stores = [
  {
    name: 'Green Valley Supermarket',
    email: 'contact@greenvalley.com',
    address: 'Shop 12, FC Road, Pune, Maharashtra',
    ownerEmail: 'priyanka.owner@storerating.com',
  },
  {
    name: 'Qureshi Electronics Center',
    email: 'support@qureshielectronics.com',
    address: 'Road No 1, Banjara Hills, Hyderabad, Telangana',
    ownerEmail: 'imran.owner@storerating.com',
  },
  {
    name: 'Daily Fresh Bakery and Cafe',
    email: 'hello@dailyfresh.com',
    address: '5th Cross, Indiranagar, Bengaluru, Karnataka',
    ownerEmail: null,
  },
];

// [user email, store email, rating]
const ratings = [
  ['aniket@example.com', 'contact@greenvalley.com', 5],
  ['sneha@example.com', 'contact@greenvalley.com', 4],
  ['arjun@example.com', 'contact@greenvalley.com', 4],
  ['aniket@example.com', 'support@qureshielectronics.com', 3],
  ['sneha@example.com', 'hello@dailyfresh.com', 5],
];

async function main() {
  const userIds = {};
  for (const user of users) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    const saved = await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: { ...user, password: hashedPassword },
    });
    userIds[user.email] = saved.id;
  }

  const storeIds = {};
  for (const store of stores) {
    const { ownerEmail, ...storeData } = store;
    const saved = await prisma.store.upsert({
      where: { email: store.email },
      update: {},
      create: { ...storeData, ownerId: ownerEmail ? userIds[ownerEmail] : null },
    });
    storeIds[store.email] = saved.id;
  }

  for (const [userEmail, storeEmail, value] of ratings) {
    const userId = userIds[userEmail];
    const storeId = storeIds[storeEmail];
    await prisma.rating.upsert({
      where: { userId_storeId: { userId, storeId } },
      update: {},
      create: { userId, storeId, value },
    });
  }

  console.log('Database seeded successfully');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
