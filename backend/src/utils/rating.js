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

// used when sorting by rating, stores without rating go to the end
function sortByRating(list, order) {
  return list.sort((a, b) => {
    if (a.rating === null && b.rating === null) return 0;
    if (a.rating === null) return 1;
    if (b.rating === null) return -1;
    return order === 'desc' ? b.rating - a.rating : a.rating - b.rating;
  });
}

module.exports = { getRatingSummary, sortByRating };
