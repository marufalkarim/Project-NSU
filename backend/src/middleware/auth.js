const { verifyAccess } = require('../utils/jwt');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function requireAuth(req, res, next){
  const authHeader = req.headers.authorization;
  if(!authHeader) return res.status(401).json({ error: 'Missing Authorization header' });
  const token = authHeader.split(' ')[1];
  try{
    const payload = verifyAccess(token);
    // fetch user and attach
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if(!user) return res.status(401).json({ error: 'Invalid user.' });
    if(user.role === 'banned') return res.status(403).json({ error: 'User banned' });
    req.user = user;
    next();
  }catch(err){
    return res.status(401).json({ error: 'Invalid token', details: err.message });
  }
}

function requireRole(roles){
  return (req, res, next) => {
    if(!req.user) return res.status(401).json({ error: 'Not authorized' });
    if(Array.isArray(roles)){
      if(!roles.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
    }else{
      if(req.user.role !== roles) return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  }
}

module.exports = { requireAuth, requireRole };
