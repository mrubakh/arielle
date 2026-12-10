// Sends the runner to Strava to approve Arielle. ?state=app (phone app) or ?state=web.
const { config, origin } = require('./_shared');

module.exports = (req, res) => {
  try {
    const { id } = config();
    const state = req.query.state === 'app' ? 'app' : 'web';
    const params = new URLSearchParams({
      client_id: id,
      response_type: 'code',
      redirect_uri: `${origin(req)}/api/strava/callback`,
      approval_prompt: 'auto',
      scope: 'read,activity:read_all,activity:write',
      state,
    });
    res.redirect(302, `https://www.strava.com/oauth/authorize?${params}`);
  } catch (e) {
    res.status(500).send(e.message);
  }
};
