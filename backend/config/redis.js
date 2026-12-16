import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import dotenv from "dotenv";

dotenv.config();

const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// Generation is the expensive call: per-user sliding windows, not one shared bucket.
const generateLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, "1 m"),
});

// Daily allowance mirrors the free plan published on the frontend (30 a day).
const dailyLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, "1 d"),
});

// Login and signup stay on a light per-IP cap so a stuffing loop can't
// hammer the password routes.
const authLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, "90 s"),
});

export { generateLimiter, dailyLimiter, authLimiter };
