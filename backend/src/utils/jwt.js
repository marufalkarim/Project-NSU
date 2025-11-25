const jwt = require('jsonwebtoken');

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || 'dev_access_secret';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'dev_refresh_secret';

function signAccess(payload, expiresIn='15m'){
  return jwt.sign(payload, ACCESS_TOKEN_SECRET, { expiresIn });
}

function signRefresh(payload, expiresIn='7d'){
  return jwt.sign(payload, REFRESH_TOKEN_SECRET, { expiresIn });
}

function verifyAccess(token){
  return jwt.verify(token, ACCESS_TOKEN_SECRET);
}

function verifyRefresh(token){
  return jwt.verify(token, REFRESH_TOKEN_SECRET);
}

module.exports = { signAccess, signRefresh, verifyAccess, verifyRefresh };
