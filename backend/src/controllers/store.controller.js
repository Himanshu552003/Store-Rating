const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { getSortParams, parseId, addContainsFilter } = require('../utils/helpers');
const { getRatingSummary, sortByRating } = require('../utils/rating');

const SORT_FIELDS = ['name', 'address', 'rating', 'myRating'];
// these are calculated after fetching, so they are sorted in JS
const CALCULATED_FIELDS = ['rating', 'myRating'];

// GET /api/stores?name=&address=&sortBy=&order=
// list of stores for normal users, with overall rating and the user's own rating
async function getStores(req, res) {
  const { name, address } = req.query;
  const { sortBy, order } = getSortParams(req.query, SORT_FIELDS);

  const where = {};
  addContainsFilter(where, 'name', name);
  addContainsFilter(where, 'address', address);

  const stores = await prisma.store.findMany({
    where,
    orderBy: CALCULATED_FIELDS.includes(sortBy) ? { name: 'asc' } : { [sortBy]: order },
    select: {
      id: true,
      name: true,
      address: true,
      ratings: {
        where: { userId: req.user.id },
        select: { value: true },
      },
    },
  });

  const summary = await getRatingSummary(stores.map((store) => store.id));

  let result = stores.map((store) => ({
    id: store.id,
    name: store.name,
    address: store.address,
    rating: summary[store.id] ? summary[store.id].average : null,
    totalRatings: summary[store.id] ? summary[store.id].count : 0,
    myRating: store.ratings.length > 0 ? store.ratings[0].value : null,
  }));

  if (CALCULATED_FIELDS.includes(sortBy)) {
    result = sortByRating(result, order, sortBy);
  }

  res.json({ stores: result });
}

// PUT /api/stores/:id/rating - submit a new rating or modify the existing one
async function submitRating(req, res) {
  const storeId = parseId(req.params.id);
  const { value } = req.body;

  const store = await prisma.store.findUnique({ where: { id: storeId } });
  if (!store) {
    throw new ApiError(404, 'Store not found');
  }

  const existing = await prisma.rating.findUnique({
    where: { userId_storeId: { userId: req.user.id, storeId } },
  });

  const rating = await prisma.rating.upsert({
    where: { userId_storeId: { userId: req.user.id, storeId } },
    update: { value },
    create: { value, userId: req.user.id, storeId },
    select: { id: true, value: true, storeId: true },
  });

  res.status(existing ? 200 : 201).json({
    message: existing ? 'Rating updated successfully' : 'Rating submitted successfully',
    rating,
  });
}

module.exports = { getStores, submitRating };
