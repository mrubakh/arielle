// Refreshes an expired Strava access token. POST { refresh_token }.
const { token } = require('./_shared');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('POST only');
  const refresh = req.body?.refresh_token;
  if (!refresh) return res.status(400).json({ error: 'refresh_token is required' });
  try {
    const t = await token({ refresh_token: refresh, grant_type: 'refresh_token' });
    res.json({ access_token: t.access_token, refresh_token: t.refresh_token, expires_at: t.expires_at });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
};
