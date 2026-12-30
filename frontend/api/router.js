import clerkSync from './_handlers/auth/clerk-sync.js';
import deleteAccount from './_handlers/auth/delete-account.js';
import login from './_handlers/auth/login.js';
import me from './_handlers/auth/me.js';
import prefs from './_handlers/auth/prefs.js';
import signup from './_handlers/auth/signup.js';
import communityBlock from './_handlers/community/block.js';
import communityComments from './_handlers/community/comments.js';
import communityMedia from './_handlers/community/media.js';
import communityPosts from './_handlers/community/posts.js';
import communityReport from './_handlers/community/report.js';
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
  'auth/delete-account': deleteAccount,
  'auth/login': login,
  'auth/me': me,
  'auth/prefs': prefs,
  'auth/signup': signup,
  'community/block': communityBlock,
  'community/comments': communityComments,
  'community/media': communityMedia,
  'community/posts': communityPosts,
  'community/report': communityReport,
  'diet/logs': dietLogs,
  'nutrition/scan-food': scanFood,
  'payments/webhook': paymentsWebhook,
  'payments/webhook/cashfree': paymentsWebhook,
  'payments/webhook/dodo': paymentsWebhook,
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
