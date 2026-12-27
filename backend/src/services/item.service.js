const prisma = require('../config/db');
const AppError = require('../utils/AppError');

exports.create = (data, ownerId) => prisma.item.create({
  data: {
    title: data.title, description: data.description, category: data.category,
    location: data.location, dateLost: new Date(data.dateLost),
    imageUrl: data.imageUrl || null, contactInfo: data.contactInfo || null,
    status: data.status || 'LOST', ownerId
  },
  include: { owner: { select: { id: true, name: true, email: true, phone: true } } }
});

exports.list = async ({ page = 1, limit = 9, status, search, category, includeClaimed = false }) => {
  page = Number(page); limit = Number(limit);
  const where = {
    ...(status ? { status } : includeClaimed ? {} : { status: { in: ['LOST', 'FOUND'] } }),
    ...(category ? { category: { equals: category, mode: 'insensitive' } } : {}),
    ...(search ? { OR: [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { location: { contains: search, mode: 'insensitive' } },
      { category: { contains: search, mode: 'insensitive' } }
    ] } : {})
  };
  const [items, total] = await Promise.all([
    prisma.item.findMany({
      where, skip: (page - 1) * limit, take: limit,
      orderBy: { createdAt: 'desc' },
      include: { owner: { select: { id: true, name: true, email: true, phone: true } } }
    }),
    prisma.item.count({ where })
  ]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

exports.getOne = async (id) => {
  const item = await prisma.item.findUnique({
    where: { id: Number(id) },
    include: { owner: { select: { id: true, name: true, email: true, phone: true } } }
  });
  if (!item) throw new AppError('Item not found.', 404);
  return item;
};

exports.update = async (id, userId, data) => {
  const item = await prisma.item.findUnique({ where: { id: Number(id) } });
  if (!item) throw new AppError('Item not found.', 404);
  if (item.ownerId !== userId) throw new AppError('You can only edit your own posts.', 403);
  const allowed = {};
  ['title', 'description', 'category', 'location', 'imageUrl', 'contactInfo', 'status'].forEach(k => {
    if (data[k] !== undefined) allowed[k] = data[k] || null;
  });
  if (data.dateLost) allowed.dateLost = new Date(data.dateLost);
  return prisma.item.update({
    where: { id: Number(id) }, data: allowed,
    include: { owner: { select: { id: true, name: true, email: true, phone: true } } }
  });
};

exports.remove = async (id, userId) => {
  const item = await prisma.item.findUnique({ where: { id: Number(id) } });
  if (!item) throw new AppError('Item not found.', 404);
  if (item.ownerId !== userId) throw new AppError('You can only delete your own posts.', 403);
  await prisma.item.delete({ where: { id: Number(id) } });
};
