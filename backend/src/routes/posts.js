const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { requireAuth } = require('../middleware/auth');
const { processImage } = require('../utils/image');
const { generateDescriptionFromImage } = require('../utils/ai');

// create post - requires verified user
router.post('/', requireAuth, upload.fields([{ name: 'images', maxCount: 10 }, { name: 'video', maxCount: 1 }]), async (req, res) => {
  try{
    if(req.user.role !== 'verified') return res.status(403).json({ error: 'Only verified users can report crimes' });
    const { title, division, district, crimeTime, isAnonymous } = req.body;
    const files = req.files || {};
    const images = files.images || [];
    const video = files.video || [];
    if(images.length === 0) return res.status(400).json({ error: 'At least one image required' });
    // process images, compress and store
    const processed = [];
    for(const img of images){
      const path = await processImage(img.buffer, { watermarkText: 'CrimeReporter' });
      processed.push(path);
    }

    let description = req.body.description || '';
    if(!video.length){
      // auto-generate based on first image
      description = await generateDescriptionFromImage(processed[0]);
    }
    // store post
    const newPost = await prisma.post.create({
      data: {
        title,
        description,
        division,
        district,
        isAnonymous: !!isAnonymous,
        crimeTime: crimeTime ? new Date(crimeTime) : new Date(),
        authorId: req.user.id
      }
    });
    // store images
    for(const url of processed){
      await prisma.postImage.create({ data: { url, postId: newPost.id } });
    }

    // TODO: handle videos
    res.json({ post: newPost });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error', detail: err.message });
  }
});

// get posts with pagination, filters, search
router.get('/', async (req, res) => {
  try{
    const page = parseInt(req.query.page || '1');
    const perPage = parseInt(req.query.perPage || '10');
    const { division, district, minScore, search, sortBy } = req.query;
    const where = {};
    if(division) where.division = division;
    if(district) where.district = district;
    if(minScore) where.verificationScore = { gte: parseFloat(minScore) };
    if(search){
      where.OR = [{ title: { contains: search, mode: 'insensitive' } }, { description: { contains: search, mode: 'insensitive' } }];
    }
    const orderBy = {};
    if(sortBy === 'date') orderBy.postTime = 'desc';
    else if(sortBy === 'upvotes') orderBy.verificationScore = 'desc';
    else orderBy.postTime = 'desc';

    const posts = await prisma.post.findMany({
      where,
      skip: (page - 1) * perPage,
      take: perPage,
      include: { images: true, video: true, author: { select: { id: true, name: true, avatarUrl: true } }, comments: { take: 2 }, votes: true }
    });
    res.json({ posts, page, perPage });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// get post by id
router.get('/:id', async (req, res) => {
  try{
    const id = parseInt(req.params.id);
    const post = await prisma.post.findUnique({ where: { id }, include: { images: true, video: true, comments: { include: { author: true } }, votes: true, author: true } });
    if(!post) return res.status(404).json({ error: 'Post not found' });
    res.json({ post });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// comment on a post - must be verified user and include proof
router.post('/:id/comment', requireAuth, upload.single('proof'), async (req, res) => {
  try{
    if(req.user.role !== 'verified') return res.status(403).json({ error: 'Only verified users can comment' });
    const postId = parseInt(req.params.id);
    const { text } = req.body;
    const proof = req.file;
    if(!proof) return res.status(400).json({ error: 'Proof image/video required for comments' });
    let proofPath = proof.originalname; // fallback
    // process uploaded proof
    if(proof.mimetype.startsWith('image/')){
      proofPath = await processImage(proof.buffer);
    } else {
      // store video
      const fs = require('fs');
      const path = require('path');
      const fileName = `${Date.now()}-${proof.originalname}`;
      const outDir = path.join('uploads', 'videos');
      if(!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
      const fullPath = path.join(outDir, fileName);
      fs.writeFileSync(fullPath, proof.buffer);
      proofPath = fullPath.replace(/\\/g, '/');
    }

    const comment = await prisma.comment.create({ data: { text, proofUrl: proofPath, postId, authorId: req.user.id } });
    res.json({ comment });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// vote on post
router.post('/:id/vote', requireAuth, async (req, res) => {
  try{
    if(req.user.role !== 'verified') return res.status(403).json({ error: 'Only verified users can vote' });
    const postId = parseInt(req.params.id);
    const { value } = req.body; // +1 or -1
    const v = parseInt(value) >= 0 ? 1 : -1;
    // prevent multiple votes by same user - update instead
    const existing = await prisma.vote.findFirst({ where: { userId: req.user.id, postId } });
    if(existing){
      const updated = await prisma.vote.update({ where: { id: existing.id }, data: { value: v } });
      // recalc verification score
      await recalcVerificationScore(postId);
      return res.json({ vote: updated });
    }
    const vote = await prisma.vote.create({ data: { userId: req.user.id, postId, value: v } });
    await recalcVerificationScore(postId);
    res.json({ vote });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

async function recalcVerificationScore(postId){
  const votes = await prisma.vote.findMany({ where: { postId } });
  const score = votes.reduce((acc, v) => acc + v.value, 0);
  // consider verified comments: additional weight for verified comments
  const verifiedComments = await prisma.comment.findMany({ where: { postId, verified: true } });
  const final = score + verifiedComments.length * 2; // 2 points per verified comment
  await prisma.post.update({ where: { id: postId }, data: { verificationScore: final } });
}

module.exports = router;
