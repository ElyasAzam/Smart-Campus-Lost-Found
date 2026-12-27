const service = require('../services/auth.service');
const catchAsync = require('../utils/catchAsync');

exports.register = catchAsync(async (req, res) => {
  const result = await service.register(req.body);
  res.status(201).json({ success: true, message: 'Account created.', ...result });
});
exports.login = catchAsync(async (req, res) => {
  const result = await service.login(req.body);
  res.json({ success: true, message: 'Welcome back.', ...result });
});
exports.me = (req, res) => res.json({ success: true, user: req.user });
