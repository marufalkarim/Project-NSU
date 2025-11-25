const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { requireAuth } = require('../middleware/auth');
const multer = require('multer');
const upload = multer();
const { processImage } = require('../utils/image');

router.get('/:id', async (req, res) => {
  try{
    const id = parseInt(req.params.id);
    const user = await prisma.user.findUnique({ where: { id }, select: { id: true, email: true, name: true, avatarUrl: true, bio: true, role: true, posts: { include: { images: true } } } });
    if(!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', requireAuth, upload.single('avatar'), async (req, res) => {
  try{
    const id = parseInt(req.params.id);
    if(req.user.id !== id && req.user.role !== 'admin') return res.status(403).json({ error: 'Not allowed' });
    const { name, bio } = req.body;
    const data = {};
    if(name) data.name = name;
    if(bio) data.bio = bio;
    if(req.file){
      const out = await processImage(req.file.buffer, { quality: 70 });
      data.avatarUrl = out;
    }
    const updated = await prisma.user.update({ where: { id }, data });
    res.json({ user: { id: updated.id, name: updated.name, avatarUrl: updated.avatarUrl, bio: updated.bio } });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
