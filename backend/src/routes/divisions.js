const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

router.get('/', async (req, res) => {
  try{
    const p = path.join(__dirname, '..', '..', 'prisma', 'divisions.json');
    if(!fs.existsSync(p)) return res.json({ divisions: [] });
    const data = JSON.parse(fs.readFileSync(p));
    res.json({ divisions: data });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
