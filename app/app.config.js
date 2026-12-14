// Reads GROQ_API_KEY / VISION_MODEL from app/.env (loaded by Expo) and exposes them to the app.
// Leave GROQ_API_KEY empty to run in Demo Mode. Restart with `npx expo start -c` after changing .env.
module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...(config.extra || {}),
    groqApiKey: process.env.GROQ_API_KEY || '',
    visionModel: process.env.VISION_MODEL || 'qwen/qwen3.8-27b',
  },
});
