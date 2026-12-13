const ApiError = require('./ApiError');

// reads sortBy & order from query string, falls back to defaults if invalid
function getSortParams(query, allowedFields, defaultField = 'name') {
  const sortBy = allowedFields.includes(query.sortBy) ? query.sortBy : defaultField;
  const order = query.order === 'desc' ? 'desc' : 'asc';
  return { sortBy, order };
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'Invalid id');
  }
  return id;
}

// rounds average rating to 1 decimal, null when there are no ratings yet
function formatRating(avg) {
  if (avg === null || avg === undefined) return null;
  return Math.round(avg * 10) / 10;
}

// adds a "contains" filter only when the query value is present
function addContainsFilter(where, field, value) {
  if (typeof value === 'string' && value.trim() !== '') {
    where[field] = { contains: value.trim() };
  }
}

module.exports = { getSortParams, parseId, formatRating, addContainsFilter };
