const { body, query, param } = require('express-validator');

exports.createItemRules = [
  body('title').trim().isLength({ min: 3, max: 100 }).withMessage('Title must be 3–100 characters.'),
  body('description').trim().isLength({ min: 10, max: 1500 }).withMessage('Description must be 10–1500 characters.'),
  body('category').trim().isLength({ min: 2, max: 40 }).withMessage('Choose a category.'),
  body('location').trim().isLength({ min: 2, max: 120 }).withMessage('Enter where it was lost/found.'),
  body('dateLost').isISO8601().withMessage('Enter a valid date.'),
  body('status').optional().isIn(['LOST', 'FOUND']).withMessage('Status must be LOST or FOUND.'),
  body('imageUrl').optional({ checkFalsy: true }).isURL({ require_protocol: true }).withMessage('Image URL must start with http:// or https://'),
  body('contactInfo').optional({ checkFalsy: true }).trim().isLength({ max: 120 })
];

exports.listRules = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('status').optional().isIn(['LOST', 'FOUND', 'CLAIMED'])
];

exports.idRules = [param('id').isInt({ min: 1 }).withMessage('Invalid item id.')];
