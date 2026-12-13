const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { getSortParams, formatRating } = require('../utils/helpers');

const SORT_FIELDS = ['name', 'email', 'rating', 'date'];

// GET /api/owner/dashboard?sortBy=&order=
async function getDashboard(req, res) {
  const { sortBy, order } = getSortParams(req.query, SORT_FIELDS, 'date');

  const store = await prisma.store.findUnique({
    where: { ownerId: req.user.id },
    select: { id: true, name: true, email: true, address: true },
  });

  if (!store) {
    throw new ApiError(404, 'No store is assigned to your account yet. Please contact the admin.');
  }

  const orderByMap = {
    name: { user: { name: order } },
    email: { user: { email: order } },
    rating: { value: order },
    date: { updatedAt: order },
  };

  const [ratings, aggregate] = await Promise.all([
    prisma.rating.findMany({
      where: { storeId: store.id },
      orderBy: orderByMap[sortBy],
      select: {
        id: true,
        value: true,
        updatedAt: true,
        user: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.rating.aggregate({
      where: { storeId: store.id },
      _avg: { value: true },
      _count: { value: true },
    }),
  ]);

  const raters = ratings.map((rating) => ({
    id: rating.id,
    userId: rating.user.id,
    name: rating.user.name,
    email: rating.user.email,
    rating: rating.value,
    date: rating.updatedAt,
  }));

  res.json({
    store,
    averageRating: formatRating(aggregate._avg.value),
    totalRatings: aggregate._count.value,
    raters,
  });
}

module.exports = { getDashboard };
