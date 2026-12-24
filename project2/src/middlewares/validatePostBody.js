const { isPositiveId } = require('./validateIdParam');
function validatePostBody(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ error: 'JSON object required' });
  }
  const { title, content, author_id, published } = req.body;
  if (req.method === 'POST' && (title === undefined || content === undefined || author_id === undefined)) {
    return res.status(400).json({ error: 'title, content and author_id are required' });
  }
  if (title !== undefined && (typeof title !== 'string' || !title.trim() || title.trim().length > 200)) {
    return res.status(400).json({ error: 'title must contain 1–200 characters' });
  }
  if (content !== undefined && (typeof content !== 'string' || !content.trim())) {
    return res.status(400).json({ error: 'content must not be empty' });
  }
  if (author_id !== undefined && !isPositiveId(author_id)) {
    return res.status(400).json({ error: 'author_id must be a positive integer' });
  }
  if (published !== undefined && typeof published !== 'boolean') {
    return res.status(400).json({ error: 'published must be a boolean' });
  }
  if (title !== undefined) req.body.title = title.trim();
  if (content !== undefined) req.body.content = content.trim();
  next();
}
module.exports = validatePostBody;
