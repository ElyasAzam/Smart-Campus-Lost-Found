const bcrypt = require('bcryptjs');
const prisma = require('../config/db');
const AppError = require('../utils/AppError');
const generateToken = require('../utils/generateToken');

exports.register = async ({ name, email, password, phone }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError('An account with this email already exists.', 409);
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, phone: phone || null },
    select: { id: true, name: true, email: true, phone: true }
  });
  return { user, token: generateToken(user) };
};

exports.login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError('Incorrect email or password.', 401);
  }
  const safeUser = { id: user.id, name: user.name, email: user.email, phone: user.phone };
  return { user: safeUser, token: generateToken(safeUser) };
};
