function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint();
  // Never log request bodies, cookies, authorization headers or query values.
  res.on('finish', () => {
    if (process.env.NODE_ENV === 'test') return;
    console.log('[HTTP]', {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      responseTimeMs: Number((Number(process.hrtime.bigint() - startedAt) / 1e6).toFixed(2)),
    });
  });
  next();
}
module.exports = requestLogger;
