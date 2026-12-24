function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.code === '23505') return res.status(400).json({ error: 'duplicate value violates a unique constraint' });
  if (err.code === '23503') return res.status(400).json({ error: 'referenced resource does not exist' });
  if (['22P02', '22001', '22003', '23502', '23514'].includes(err.code)) {
    return res.status(400).json({ error: 'invalid input' });
  }
  if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.type === 'entity.parse.failed' ? 'invalid JSON' : err.message });
  }
  if (process.env.NODE_ENV !== 'test') console.error('Request failed', err.code || 'internal');
  res.status(500).json({ error: 'internal server error' });
}
module.exports = errorHandler;
