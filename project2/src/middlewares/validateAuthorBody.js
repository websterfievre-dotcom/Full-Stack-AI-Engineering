function validateAuthorBody(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ error: 'JSON object required' });
  }
  const { name, email, bio } = req.body;
  if (req.method === 'POST' && (name === undefined || email === undefined)) {
    return res.status(400).json({ error: 'name and email are required' });
  }
  if (name !== undefined && (typeof name !== 'string' || !name.trim() || name.trim().length > 100)) {
    return res.status(400).json({ error: 'name must contain 1–100 characters' });
  }
  if (email !== undefined && (typeof email !== 'string' || email.trim().length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) {
    return res.status(400).json({ error: 'valid email is required (max 150 characters)' });
  }
  if (bio !== undefined && bio !== null && typeof bio !== 'string') {
    return res.status(400).json({ error: 'bio must be a string or null' });
  }
  if (name !== undefined) req.body.name = name.trim();
  if (email !== undefined) req.body.email = email.trim().toLowerCase();
  next();
}
module.exports = validateAuthorBody;
