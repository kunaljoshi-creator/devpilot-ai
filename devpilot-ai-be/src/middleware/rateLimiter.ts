import rateLimit from "express-rate-limit";
import { logger } from "../utils/logger";
import { RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX_REQUESTS } from "../config";

const windowMs = parseInt(RATE_LIMIT_WINDOW_MS, 10);
const maxRequests = parseInt(RATE_LIMIT_MAX_REQUESTS, 10);

export const generalRateLimiter = rateLimit({
  windowMs,
  max: maxRequests,
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: any, res: any) => {
    logger.warn({ ip: req.ip, path: req.path }, "Rate limit exceeded");
    res.status(429).json({
      error: "Too many requests",
      message: "Please try again later.",
    });
  },
});

export const strictRateLimiter = rateLimit({
  windowMs: 60000, // 1 minute
  max: 10,
  message: "Too many requests, please slow down.",
  standardHeaders: true,
  legacyHeaders: false,
});

export const aiRateLimiter = rateLimit({
  windowMs: 60000, // 1 minute
  max: 5, // Lower limit for AI endpoints
  message: "Too many AI requests, please try again in a minute.",
  standardHeaders: true,
  legacyHeaders: false,
});
