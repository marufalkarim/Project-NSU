const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcrypt');
const { signAccess, signRefresh, verifyRefresh } = require('../utils/jwt');
const { generateOTP } = require('../utils/otp');

const otpTTLMinutes = 10;

router.post('/register', async (req, res) => {
  try{
    const { email, password, phone, name } = req.body;
    if(!email || !password || !phone) return res.status(400).json({ error: 'Missing required' });
    const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { phone }] } });
    if(existing) return res.status(400).json({ error: 'User with email or phone already exists' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { email, passwordHash, phone, name, role: 'unverified' } });
    // produce OTP for phone verification
    const code = generateOTP();
    const expiresAt = new Date(Date.now() + otpTTLMinutes * 60 * 1000);
    await prisma.oTP.create({ data: { code, userId: user.id, purpose: 'verify_phone', expiresAt } });
    // NOTE: This is a stub: don't actually send SMS. In prod connect Twilio, Nexmo etc.
    console.log(`OTP for ${phone}: ${code}`);
    res.json({ message: 'Registered. Confirm OTP sent to phone to verify user.', userId: user.id });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error', detail: err.message });
  }
});

router.post('/login', async (req, res) => {
  try{
    const { email, password } = req.body;
    if(!email || !password) return res.status(400).json({ error: 'Missing credentials' });
    const user = await prisma.user.findUnique({ where: { email } });
    if(!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if(!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const payload = { userId: user.id, role: user.role };
    const access = signAccess(payload);
    const refresh = signRefresh(payload);
    await prisma.refreshToken.create({ data: { token: refresh, userId: user.id } });
    res.json({ access, refresh });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/refresh', async (req, res) => {
  try{
    const { refresh } = req.body;
    if(!refresh) return res.status(400).json({ error: 'Missing refresh' });
    try{
      const payload = verifyRefresh(refresh);
      // ensure token exists and not revoked
      const tokenRow = await prisma.refreshToken.findUnique({ where: { token: refresh } });
      if(!tokenRow || tokenRow.revoked) return res.status(401).json({ error: 'Invalid refresh token' });
      const user = await prisma.user.findUnique({ where: { id: tokenRow.userId } });
      const newAccess = signAccess({ userId: user.id, role: user.role });
      const newRefresh = signRefresh({ userId: user.id, role: user.role });
      // revoke old, store new
      await prisma.refreshToken.update({ where: { id: tokenRow.id }, data: { revoked: true } });
      await prisma.refreshToken.create({ data: { token: newRefresh, userId: user.id } });
      res.json({ access: newAccess, refresh: newRefresh });
    }catch(e){
      return res.status(401).json({ error: 'Invalid or expired refresh token', detail: e.message });
    }
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/request-otp', async (req, res) => {
  try{
    const { phoneOrEmail, purpose } = req.body; // purpose: verify_phone or password_reset
    if(!phoneOrEmail || !purpose) return res.status(400).json({ error: 'Missing params' });
    const user = await prisma.user.findFirst({ where: { OR: [{ phone: phoneOrEmail }, { email: phoneOrEmail }] } });
    if(!user) return res.status(404).json({ error: 'User not found' });
    const code = generateOTP();
    const expiresAt = new Date(Date.now() + otpTTLMinutes * 60 * 1000);
    await prisma.oTP.create({ data: { code, userId: user.id, purpose, expiresAt } });
    console.log(`OTP for ${phoneOrEmail} (${purpose}): ${code}`);
    res.json({ message: 'OTP generated (stub). Check logs.' });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/verify-otp', async (req, res) => {
  try{
    const { userId, code, purpose } = req.body;
    if(!userId || !code) return res.status(400).json({ error: 'Missing params' });
    const otp = await prisma.oTP.findFirst({ where: { userId: userId, code, used: false, purpose } });
    if(!otp) return res.status(400).json({ error: 'Invalid OTP' });
    if(otp.expiresAt < new Date()) return res.status(400).json({ error: 'OTP expired' });
    await prisma.oTP.update({ where: { id: otp.id }, data: { used: true } });
    if(purpose === 'verify_phone'){
      await prisma.user.update({ where: { id: userId }, data: { role: 'verified' } });
    }
    res.json({ message: 'OTP verified' });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/change-password', async (req, res) => {
  try{
    const { email, oldPassword, newPassword } = req.body;
    if(!email || !oldPassword || !newPassword) return res.status(400).json({ error: 'Missing params' });
    const user = await prisma.user.findUnique({ where: { email } });
    if(!user) return res.status(404).json({ error: 'User not found' });
    const ok = await bcrypt.compare(oldPassword, user.passwordHash);
    if(!ok) return res.status(401).json({ error: 'Invalid old password' });
    const newHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { email }, data: { passwordHash: newHash } });
    res.json({ message: 'Password changed' });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/reset-password', async (req, res) => {
  try{
    const { userId, code, newPassword } = req.body;
    if(!userId || !code || !newPassword) return res.status(400).json({ error: 'Missing params' });
    const otp = await prisma.oTP.findFirst({ where: { userId, code, used: false, purpose: 'password_reset' } });
    if(!otp || otp.expiresAt < new Date()) return res.status(400).json({ error: 'Invalid or expired OTP' });
    await prisma.oTP.update({ where: { id: otp.id }, data: { used: true } });
    const hash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { id: userId }, data: { passwordHash: hash } });
    res.json({ message: 'Password reset' });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
