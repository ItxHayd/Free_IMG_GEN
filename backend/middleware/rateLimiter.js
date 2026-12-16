import { generateLimiter, dailyLimiter, authLimiter as authBucket } from "../config/redis.js";

/** Seconds until the window reopens, from an Upstash result's retryAt. */
function secondsUntil(result) {
    if (result?.success) return 0;
    const retryAt = result?.retryAt ?? 0;
    return Math.max(1, Math.ceil((retryAt - Date.now()) / 1000));
}

/**
 * Per-user cap on generation: 5 a minute and 30 a day (the free plan).
 * Mounted after the JWT middleware so the limit follows the account, not the IP.
 */
export async function userGenerateLimiter(req, res, next) {
    try {
        const userId = req.user?._id;
        if (!userId) {
            return res.status(401).json({ message: "Authentication required." });
        }

        const minuteResult = await generateLimiter.limit(`gen:minute:${userId}`);
        if (!minuteResult.success) {
            const retryAfter = secondsUntil(minuteResult);
            res.set("Retry-After", String(retryAfter));
            return res.status(429).json({
                message: "Minute limit reached. Your meter is back in a moment.",
                retryAfter,
            });
        }

        const dailyResult = await dailyLimiter.limit(`gen:daily:${userId}`);
        if (!dailyResult.success) {
            const retryAfter = secondsUntil(dailyResult);
            res.set("Retry-After", String(retryAfter));
            return res.status(429).json({
                message: "Daily free allowance used up. The full plans on /pricing buy more headroom.",
                retryAfter,
            });
        }

        next();
    } catch (error) {
        res.status(503).json({ message: "The limiter is unavailable. Try again shortly." });
    }
}

/** Per-IP cap on the login and signup routes. */
export async function authLimiter(req, res, next) {
    try {
        const ip =
            req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ?? req.ip ?? "unknown";
        const result = await authBucket.limit(`auth:${ip}`);
        if (!result.success) {
            const retryAfter = secondsUntil(result);
            res.set("Retry-After", String(retryAfter));
            return res.status(429).json({
                message: "Too many sign-in attempts. Wait a moment and try again.",
                retryAfter,
            });
        }
        next();
    } catch (error) {
        res.status(503).json({ message: "The limiter is unavailable. Try again shortly." });
    }
}
