/**
 * Recursively removes MongoDB operator keys (starting with '$' or containing '.')
 * in place to defend against NoSQL injection payloads.
 */
function sanitizeObject(target) {
  if (!target || typeof target !== 'object') return;

  if (Array.isArray(target)) {
    for (const item of target) {
      sanitizeObject(item);
    }
    return;
  }

  for (const key of Object.keys(target)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete target[key];
    } else {
      sanitizeObject(target[key]);
    }
  }
}

function sanitizeMiddleware(req, _res, next) {
  sanitizeObject(req.body);
  sanitizeObject(req.params);
  sanitizeObject(req.query);
  next();
}

module.exports = sanitizeMiddleware;
