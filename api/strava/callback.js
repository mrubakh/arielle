// Strava sends the runner back here with a one-time code. We trade it for tokens
// and hand them to the app in the URL fragment, which never reaches a server log.
const { token } = require('./_shared');

module.exports = async (req, res) => {
  const back = req.query.state === 'app' ? 'arielle://strava' : '/settings';
  const send = (fields) => res.redirect(302, `${back}#${new URLSearchParams(fields)}`);
  if (req.query.error || !req.query.code) return send({ strava_error: req.query.error || 'cancelled' });
  try {
    const t = await token({ code: req.query.code, grant_type: 'authorization_code' });
    send({
      strava_access: t.access_token,
      strava_refresh: t.refresh_token,
      strava_expires: String(t.expires_at),
      strava_name: t.athlete?.firstname || '',
      strava_scope: String(req.query.scope || ''),
    });
  } catch (e) {
    send({ strava_error: e.message });
  }
};
