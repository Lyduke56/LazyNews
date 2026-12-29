import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * Whether a request's Authorization header carries the cron secret
 * ("Bearer <CRON_SECRET>"). Without CRON_SECRET set, only development allows it,
 * so a deployment that forgot the secret refuses instead of staying open.
 */
export function isAuthorizedCron(
  authorization: string | null,
  secret = process.env.CRON_SECRET,
  isProduction = process.env.NODE_ENV === 'production',
): boolean {
  if (!secret) return !isProduction;
  if (!authorization) return false;
  // Hashing gives both sides the same length, which timingSafeEqual needs.
  const digest = (s: string) => createHash('sha256').update(s).digest();
  return timingSafeEqual(digest(authorization), digest(`Bearer ${secret}`));
}
