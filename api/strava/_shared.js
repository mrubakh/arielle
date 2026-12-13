// Shared helpers for the Strava sign-in functions. The client secret stays here on the server.
const TOKEN_URL = 'https://www.strava.com/oauth/token';

function config() {
  const id = process.env.STRAVA_CLIENT_ID;
  const secret = process.env.STRAVA_CLIENT_SECRET;
  if (!id || !secret) throw new Error('Strava is not set up yet: add STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET in Vercel.');
  return { id, secret };
}

async function token(params) {
  const { id, secret } = config();
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: id, client_secret: secret, ...params }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.message || `Strava said ${res.status}`);
  return json;
}

function origin(req) {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  return `${proto}://${req.headers['x-forwarded-host'] || req.headers.host}`;
}

module.exports = { config, token, origin };
