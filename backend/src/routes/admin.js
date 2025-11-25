const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth);
router.use(requireRole('admin'));

router.post('/ban-user/:id', async (req, res) => {
  try{
    const id = parseInt(req.params.id);
    await prisma.user.update({ where: { id }, data: { role: 'banned' } });
    res.json({ message: 'User banned' });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/post/:id', async (req, res) => {
  try{
    const id = parseInt(req.params.id);
    await prisma.post.delete({ where: { id } });
    res.json({ message: 'Post deleted' });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/comment/:id', async (req, res) => {
  try{
    const id = parseInt(req.params.id);
    await prisma.comment.delete({ where: { id } });
    res.json({ message: 'Comment deleted' });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/comment/:id/verify', async (req, res) => {
  try{
    const id = parseInt(req.params.id);
    const comment = await prisma.comment.update({ where: { id }, data: { verified: true } });
    // recalc post score
    const postId = comment.postId;
    // simple weight for verified comment already in recalc function; but we'll recalc
    const votes = await prisma.vote.findMany({ where: { postId } });
    const score = votes.reduce((acc, v) => acc + v.value, 0);
    const verifiedComments = await prisma.comment.findMany({ where: { postId, verified: true } });
    const final = score + verifiedComments.length * 2;
    await prisma.post.update({ where: { id: postId }, data: { verificationScore: final } });
    res.json({ comment });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/post/:id/verify', async (req, res) => {
  try{
    const id = parseInt(req.params.id);
    await prisma.post.update({ where: { id }, data: { isVerified: true } });
    res.json({ message: 'Post verified' });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
