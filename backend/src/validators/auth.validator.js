const { body } = require('express-validator');

exports.registerRules = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2–60 characters.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Enter a valid email address.'),
  body('password').isLength({ min: 8 }).withMessage('Password must contain at least 8 characters.'),
  body('phone').optional({ checkFalsy: true }).trim().isLength({ max: 30 })
];

exports.loginRules = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Enter a valid email address.'),
  body('password').notEmpty().withMessage('Password is required.')
];
