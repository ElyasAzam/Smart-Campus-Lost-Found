const service = require('../services/item.service');
const matching = require('../services/matching.service');
const catchAsync = require('../utils/catchAsync');

exports.create = catchAsync(async (req, res) => {
  const item = await service.create(req.body, req.user.id);
  res.status(201).json({ success: true, item });
});
exports.list = catchAsync(async (req, res) => {
  const result = await service.list(req.query);
  res.json({ success: true, ...result });
});
exports.getOne = catchAsync(async (req, res) => {
  res.json({ success: true, item: await service.getOne(req.params.id) });
});
exports.update = catchAsync(async (req, res) => {
  const item = await service.update(req.params.id, req.user.id, req.body);
  res.json({ success: true, item });
});
exports.remove = catchAsync(async (req, res) => {
  await service.remove(req.params.id, req.user.id);
  res.json({ success: true, message: 'Item deleted.' });
});
exports.matches = catchAsync(async (req, res) => {
  const result = await matching.findMatches(req.params.id, req.user.id);
  res.json({ success: true, ...result });
});
exports.mine = catchAsync(async (req, res) => {
  const result = await service.list({ ...req.query, limit: 50, includeClaimed: true });
  res.json({ success: true, items: result.items.filter(i => i.ownerId === req.user.id) });
});
