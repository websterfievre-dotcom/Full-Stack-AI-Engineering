function isPositiveId(value) {
  return (typeof value === 'number' || typeof value === 'string') &&
    /^\d+$/.test(String(value)) && Number.isInteger(Number(value)) &&
    Number(value) > 0 && Number(value) <= 2147483647;
}
function validateIdParam(paramName) {
  return function (req, res, next) {
    if (!isPositiveId(req.params[paramName])) {
      return res.status(400).json({ error: `${paramName} must be a positive integer` });
    }
    next();
  };
}
module.exports = validateIdParam;
module.exports.isPositiveId = isPositiveId;
