import clerkSync from './_handlers/auth/clerk-sync.js';
import login from './_handlers/auth/login.js';
import me from './_handlers/auth/me.js';
import signup from './_handlers/auth/signup.js';
import communityComments from './_handlers/community/comments.js';
import communityMedia from './_handlers/community/media.js';
import communityPosts from './_handlers/community/posts.js';
import dietLogs from './_handlers/diet/logs.js';
import scanFood from './_handlers/nutrition/scan-food.js';
import paymentsWebhook from './_handlers/payments/webhook.js';
import calibrateLadder from './_handlers/skills/calibrate-ladder.js';
import resetDiagnostic from './_handlers/skills/reset-diagnostic.js';
import verifyMastery from './_handlers/skills/verify-mastery.js';
import workoutHistory from './_handlers/workouts/history.js';
import workoutLog from './_handlers/workouts/log.js';

const ROUTES = {
  'auth/clerk-sync': clerkSync,
  'auth/login': login,
  'auth/me': me,
  'auth/signup': signup,
  'community/comments': communityComments,
  'community/media': communityMedia,
  'community/posts': communityPosts,
  'diet/logs': dietLogs,
  'nutrition/scan-food': scanFood,
  'payments/webhook': paymentsWebhook,
  'skills/calibrate-ladder': calibrateLadder,
  'skills/reset-diagnostic': resetDiagnostic,
  'skills/verify-mastery': verifyMastery,
  'workouts/history': workoutHistory,
  'workouts/log': workoutLog,
};

export default async function handler(req, res) {
  const rawRoute = req.query?.route || (req.url || '').split('?')[0].replace(/^\/api\//, '').replace(/\/$/, '');
  const fn = ROUTES[rawRoute];
  if (!fn) {
    return res.status(404).json({ error: `API route not found: ${rawRoute}` });
  }
  return fn(req, res);
}
