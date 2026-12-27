const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const credentials = require('../services/admin-credentials.service');

exports.login = async (req, res) => {
  const valid = await credentials.verify(req.body.email, req.body.password);
  if (!valid) return res.status(401).json({ success:false, message:'Incorrect administrator email or password.' });
  const token = jwt.sign({ role:'ADMIN' }, process.env.JWT_SECRET, { expiresIn:'2h' });
  res.json({ success:true, token, email: await credentials.getEmail() });
};

exports.changeCredentials = async (req, res) => {
  const currentValid = await credentials.verify(req.body.currentEmail, req.body.currentPassword);
  if (!currentValid) return res.status(401).json({ success:false, message:'Current email or password is incorrect.' });
  try {
    const result = await credentials.update(req.body.newEmail, req.body.newPassword);
    res.json({ success:true, message:'Admin credentials updated. Please sign in again with the new credentials.', email:result.email });
  } catch (err) {
    res.status(400).json({ success:false, message:err.message });
  }
};

exports.overview = async (req, res) => {
  const [users, reports, lost, found, claimed, latest] = await Promise.all([
    prisma.user.count(), prisma.item.count(),
    prisma.item.count({where:{status:'LOST'}}), prisma.item.count({where:{status:'FOUND'}}),
    prisma.item.count({where:{status:'CLAIMED'}}),
    prisma.item.findMany({take:8, orderBy:{createdAt:'desc'}, include:{owner:{select:{name:true,email:true}}}})
  ]);
  res.json({success:true, stats:{users,reports,lost,found,claimed}, latest});
};
exports.reports = async (req,res) => {
  const reports = await prisma.item.findMany({orderBy:{createdAt:'desc'}, include:{owner:{select:{name:true,email:true}}}, take:200});
  res.json({success:true,reports});
};
exports.updateStatus = async (req,res) => {
  const status = String(req.body.status || '').toUpperCase();
  if (!['LOST','FOUND','CLAIMED'].includes(status)) return res.status(400).json({success:false,message:'Invalid report status.'});
  const item = await prisma.item.update({where:{id:Number(req.params.id)},data:{status}});
  res.json({success:true,item});
};
exports.removeReport = async (req,res) => {
  await prisma.item.delete({where:{id:Number(req.params.id)}});
  res.json({success:true,message:'Report deleted.'});
};
exports.users = async (req,res) => {
  const users = await prisma.user.findMany({select:{id:true,name:true,email:true,phone:true,createdAt:true,_count:{select:{items:true}}},orderBy:{createdAt:'desc'},take:200});
  res.json({success:true,users});
};


// Permanently remove a student account. The Prisma relation uses onDelete: Cascade,
// so reports submitted by this user are deleted in the same database operation.
exports.removeUser = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ success:false, message:'Invalid user ID.' });
  }
  try {
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id },
        select: { id:true, email:true }
      });
      if (!user) return null;
      // Delete the user's reports first so this works even if the existing
      // Prisma relation does not use onDelete: Cascade.
      const deleted = await tx.item.deleteMany({ where: { ownerId: id } });
      await tx.user.delete({ where: { id } });
      return { email:user.email, deletedReports:deleted.count };
    });
    if (!result) return res.status(404).json({ success:false, message:'User not found.' });
    res.json({
      success:true,
      message:`User ${result.email} and ${result.deletedReports} associated report(s) deleted.`,
      deletedReports:result.deletedReports
    });
  } catch (err) {
    console.error('Admin delete user failed:', err);
    res.status(500).json({ success:false, message:'Could not delete this user. Check the backend terminal for details.' });
  }
};
