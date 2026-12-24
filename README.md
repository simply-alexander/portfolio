# Portfolio

This Next.js example uses Node.js 24. Run `npm ci` and `npm run dev`, then open
http://localhost:3000. For the production build, run `npm run build` and
`npm start`. Run `npm test` to check access controls.

## Optional Auth0 login

The public pages work without a tenant. Login stays hidden and the protected
API returns 401 until you set both public values in `.env.local` before building.

- `NEXT_PUBLIC_AUTH0_DOMAIN` is the tenant hostname without a protocol.
- `NEXT_PUBLIC_AUTH0_CLIENT_ID` is the single-page application's public client ID.

Register `http://localhost:3000/callback` as the callback and
`http://localhost:3000` as the web origin and logout URL. This local example
uses the implicit flow with ID and access tokens. Never put a client secret
in these variables.
