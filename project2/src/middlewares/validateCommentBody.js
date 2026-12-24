const { isPositiveId } = require('./validateIdParam');
function validateCommentBody(req, res, next) {
  const { post_id, author_id, content } = req.body || {};
  if (!isPositiveId(post_id) || !isPositiveId(author_id) ||
      typeof content !== 'string' || !content.trim()) {
    return res.status(400).json({ error: 'post_id, author_id and non-empty content are required' });
  }
  req.body.content = content.trim();
  next();
}
module.exports = validateCommentBody;
