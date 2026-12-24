const { test } = require('node:test');
const assert = require('node:assert/strict');
const { generateKeyPair, SignJWT, exportSPKI } = require('jose');
const jwks = require('jwks-rsa');

test('only a verified site owner can reach the owner route', async t => {
  process.env.NEXT_PUBLIC_AUTH0_DOMAIN = 'tenant.example';
  process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID = 'portfolio-test';
  const { privateKey, publicKey } = await generateKeyPair('RS256');
  t.mock.method(jwks, 'expressJwtSecret', () => async () => exportSPKI(publicKey));
  const { checkJWT, checkRole } = require('../server/services/auth');

  async function request(claims) {
    const token = await new SignJWT({
      iss: 'https://tenant.example/',
      aud: 'portfolio-test',
      exp: Math.floor(Date.now() / 1000) + 60,
      'http://localhost:3000/role': 'siteOwner',
      ...claims
    }).setProtectedHeader({ alg: 'RS256' }).sign(privateKey);

    const req = { headers: { authorization: 'Bearer ' + token } };
    return new Promise(resolve => {
      const res = { status: status => ({ send: () => resolve(status) }) };
      checkJWT(req, res, err => {
        if (err) return resolve(err.status);
        checkRole('siteOwner')(req, res, () => resolve(200));
      });
    });
  }

  assert.equal(await request({}), 200);
  assert.equal(await request({ 'http://localhost:3000/role': 'reader' }), 401);
  assert.equal(await request({ iss: 'https://another.example/' }), 401);
  assert.equal(await request({ aud: 'another-app' }), 401);
  assert.equal(await request({ exp: 1 }), 401);
  assert.equal(await request({ exp: undefined }), 401);
});
