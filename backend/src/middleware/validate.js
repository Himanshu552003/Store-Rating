// validates req.body against a zod schema
// on failure returns 400 with { field: message } so the frontend can show errors under inputs
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body || {});

  if (!result.success) {
    const errors = {};
    result.error.issues.forEach((issue) => {
      const field = issue.path.join('.') || 'form';
      if (!errors[field]) {
        errors[field] = issue.message;
      }
    });
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  req.body = result.data;
  next();
};

module.exports = validate;
