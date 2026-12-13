const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../validators/schemas');
const { getSortParams, parseId, formatRating, addContainsFilter } = require('../utils/helpers');
const { getRatingSummary, sortByRating } = require('../utils/rating');

const USER_SORT_FIELDS = ['name', 'email', 'address', 'role', 'createdAt'];
const STORE_SORT_FIELDS = ['name', 'email', 'address', 'owner', 'rating', 'createdAt'];

function getStoreOrderBy(sortBy, order) {
  // rating is calculated, so it is sorted after fetching
  if (sortBy === 'rating') return { name: 'asc' };
  if (sortBy === 'owner') return { owner: { name: order } };
  return { [sortBy]: order };
}

// GET /api/admin/stats
async function getDashboardStats(req, res) {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);

  res.json({ totalUsers, totalStores, totalRatings });
}

// GET /api/admin/users?name=&email=&address=&role=&sortBy=&order=
async function getUsers(req, res) {
  const { name, email, address, role } = req.query;
  const { sortBy, order } = getSortParams(req.query, USER_SORT_FIELDS);

  const where = {};
  addContainsFilter(where, 'name', name);
  addContainsFilter(where, 'email', email);
  addContainsFilter(where, 'address', address);
  if (ROLES.includes(role)) {
    where.role = role;
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: { [sortBy]: order },
    select: { id: true, name: true, email: true, address: true, role: true, createdAt: true },
  });

  res.json({ users });
}

// GET /api/admin/users/:id
async function getUserById(req, res) {
  const id = parseId(req.params.id);

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
      createdAt: true,
      store: { select: { id: true, name: true } },
    },
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  // for store owners also show the average rating of their store
  let rating = null;
  if (user.role === 'STORE_OWNER' && user.store) {
    const result = await prisma.rating.aggregate({
      where: { storeId: user.store.id },
      _avg: { value: true },
    });
    rating = formatRating(result._avg.value);
  }

  res.json({ user: { ...user, rating } });
}

// POST /api/admin/users
async function createUser(req, res) {
  const { name, email, address, password, role } = req.body;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new ApiError(409, 'Email is already registered');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, address, role, password: hashedPassword },
    select: { id: true, name: true, email: true, address: true, role: true },
  });

  res.status(201).json({ message: 'User created successfully', user });
}

// GET /api/admin/stores?name=&email=&address=&sortBy=&order=
async function getStores(req, res) {
  const { name, email, address } = req.query;
  const { sortBy, order } = getSortParams(req.query, STORE_SORT_FIELDS);

  const where = {};
  addContainsFilter(where, 'name', name);
  addContainsFilter(where, 'email', email);
  addContainsFilter(where, 'address', address);

  const stores = await prisma.store.findMany({
    where,
    orderBy: getStoreOrderBy(sortBy, order),
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      owner: { select: { id: true, name: true } },
    },
  });

  const summary = await getRatingSummary(stores.map((store) => store.id));

  let result = stores.map((store) => ({
    ...store,
    rating: summary[store.id] ? summary[store.id].average : null,
    totalRatings: summary[store.id] ? summary[store.id].count : 0,
  }));

  if (sortBy === 'rating') {
    result = sortByRating(result, order);
  }

  res.json({ stores: result });
}

// POST /api/admin/stores
async function createStore(req, res) {
  const { name, email, address, ownerId } = req.body;

  const existingStore = await prisma.store.findUnique({ where: { email } });
  if (existingStore) {
    throw new ApiError(409, 'A store with this email already exists');
  }

  if (ownerId) {
    const owner = await prisma.user.findUnique({
      where: { id: ownerId },
      include: { store: true },
    });

    if (!owner || owner.role !== 'STORE_OWNER') {
      throw new ApiError(400, 'Selected owner must be a user with STORE_OWNER role');
    }
    if (owner.store) {
      throw new ApiError(409, 'This owner already has a store assigned');
    }
  }

  const store = await prisma.store.create({
    data: { name, email, address, ownerId: ownerId || null },
  });

  res.status(201).json({ message: 'Store created successfully', store });
}

// GET /api/admin/store-owners/available - owners who don't have a store yet
async function getAvailableOwners(req, res) {
  const owners = await prisma.user.findMany({
    where: { role: 'STORE_OWNER', store: { is: null } },
    orderBy: { name: 'asc' },
    select: { id: true, name: true, email: true },
  });

  res.json({ owners });
}

module.exports = {
  getDashboardStats,
  getUsers,
  getUserById,
  createUser,
  getStores,
  createStore,
  getAvailableOwners,
};
