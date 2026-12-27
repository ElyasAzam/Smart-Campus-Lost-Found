const jwt = require('jsonwebtoken');
module.exports = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ success:false, message:'Administrator login required.' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'ADMIN') return res.status(403).json({ success:false, message:'Administrator access only.' });
    req.admin = true;
    next();
  } catch { return res.status(401).json({ success:false, message:'Admin session expired. Please log in again.' }); }
};
