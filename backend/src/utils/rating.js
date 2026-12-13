const prisma = require('../config/prisma');
const { formatRating } = require('./helpers');

// returns { [storeId]: { average, count } } for the given stores
async function getRatingSummary(storeIds) {
  if (storeIds.length === 0) return {};

  const groups = await prisma.rating.groupBy({
    by: ['storeId'],
    where: { storeId: { in: storeIds } },
    _avg: { value: true },
    _count: { value: true },
  });

  const summary = {};
  groups.forEach((group) => {
    summary[group.storeId] = {
      average: formatRating(group._avg.value),
      count: group._count.value,
    };
  });
  return summary;
}

// used when sorting by a calculated rating field, stores without rating go to the end
function sortByRating(list, order, field = 'rating') {
  return list.sort((a, b) => {
    if (a[field] === null && b[field] === null) return 0;
    if (a[field] === null) return 1;
    if (b[field] === null) return -1;
    return order === 'desc' ? b[field] - a[field] : a[field] - b[field];
  });
}

module.exports = { getRatingSummary, sortByRating };
