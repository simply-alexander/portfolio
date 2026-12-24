import auth0 from 'auth0-js';
import Cookies from 'js-cookie';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { domain, clientID, issuer, configured } from '../server/config/auth';

import { getCookieFromReq } from '../helpers/utils';

const keys = configured && createRemoteJWKSet(new URL(issuer + '.well-known/jwks.json'));

class Auth0 {
  constructor() {
    this.auth0 = configured && typeof window !== 'undefined' && new auth0.WebAuth({
      domain,
      clientID,
      redirectUri: 'http://localhost:3000/callback',
      responseType: 'token id_token',
      scope: 'openid'
    });

    this.login = this.login.bind(this);
    this.logout = this.logout.bind(this);
    this.handleAuthentication = this.handleAuthentication.bind(this);
  }

  handleAuthentication() {
    return new Promise((resolve, reject) => {
      this.auth0.parseHash((err, authResult) => {
        if (authResult && authResult.accessToken && authResult.idToken) {
          this.setSession(authResult);
          resolve();
        } else {
          reject(err || new Error("Login failed"));
        }
      });
    });
  }

  setSession(authResult) {
    const expiresAt = JSON.stringify(
      authResult.expiresIn * 1000 + new Date().getTime()
    );

    Cookies.set('jwt', authResult.idToken, { sameSite: 'lax', secure: window.location.protocol === 'https:' });
    Cookies.set('expiresAt', expiresAt);
  }

  logout() {
    Cookies.remove('user');
    Cookies.remove('jwt');
    Cookies.remove('expiresAt');

    this.auth0.logout({
      returnTo: window.location.origin,
      clientID
    });
  }

  login() {
    if (this.auth0) this.auth0.authorize();
  }

  async verifyToken(token) {
    if (!token || !keys) return undefined;

    try {
      const { payload } = await jwtVerify(token, keys, {
        algorithms: ['RS256'],
        audience: clientID,
        issuer,
        requiredClaims: ['exp']
      });
      return payload;
    } catch {
      return undefined;
    }
  }

  async clientAuth() {
    const token = Cookies.get('jwt');
    const verifiedToken = await this.verifyToken(token);
    return verifiedToken;
  }

  async serverAuth(req) {
    if (req?.headers.cookie) {
      const token = getCookieFromReq(req, 'jwt');
      const verifiedToken = await this.verifyToken(token);
      return verifiedToken;
    }

    return undefined;
  }
}

const auth0Client = new Auth0();

export default auth0Client;
