const { expressjwt: jwt } = require('express-jwt');
const jwksRsa = require('jwks-rsa');

const { configured, issuer, clientID } = require('../config/auth');
const namespace = 'http://localhost:3000';

exports.checkJWT = configured ? jwt({
  secret: jwksRsa.expressJwtSecret({
    cache: true,
    rateLimit: true,
    jwksRequestsPerMinute: 50,
    jwksUri: issuer + '.well-known/jwks.json'
  }),
  audience: clientID,
  issuer,
  isRevoked: async (req, token) => !Number.isFinite(token.payload.exp),
  algorithms: ['RS256']
}) : (req, res) => res.status(401).json({ title: 'Login unavailable' });

exports.checkRole = role => (req, res, next) => {
  const user = req.auth;

  if (user && user[namespace + '/role'] && (user[namespace + '/role'] === role)) {
    next();
  } else {
    return res.status(401).send({title: 'Not Authorized', detail: 'You are not authorized to access this data'})
  }
}
