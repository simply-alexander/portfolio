const domain = process.env.NEXT_PUBLIC_AUTH0_DOMAIN;
const clientID = process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID;

module.exports = {
  domain,
  clientID,
  issuer: domain && `https://${domain}/`,
  configured: Boolean(domain && clientID)
};
