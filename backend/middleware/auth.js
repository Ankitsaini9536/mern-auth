
const jwt = require('jsonwebtoken');

function verifyAccessToken(req, res, next){
  const authHeader = req.headers.authorization;
  if(!authHeader) return res.status(401).json({ message: 'No token provided' });
  const token = authHeader.split(' ')[1];
  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, payload) => {
    if(err) return res.status(403).json({ message: 'Invalid token' });
    req.user = payload;
    next();
  });
}

module.exports = { verifyAccessToken };
