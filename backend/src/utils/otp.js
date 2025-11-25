const crypto = require('crypto');

function generateOTP(){
  // 6-digit numeric
  return Math.floor(100000 + Math.random() * 900000).toString();
}

module.exports = { generateOTP };
