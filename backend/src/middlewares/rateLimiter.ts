import rateLimit from "express-rate-limit";

export const createRateLimiter = (
  windowMs: number = 15 * 60 * 1000,
  max: number = 100
) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      status: "error",
      message: "Too many requests from this IP, please try again later.",
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

export const strictRateLimiter = createRateLimiter(5 * 60 * 1000, 10); // 10 requests per 5 minutes
export const moderateRateLimiter = createRateLimiter(15 * 60 * 1000, 50); // 50 requests per 15 minutes
export const defaultRateLimiter = createRateLimiter(); // 100 requests per 15 minutes
