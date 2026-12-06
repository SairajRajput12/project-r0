import rateLimit from 'express-rate-limit'; 

export const authRateLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        code: "RATE_LIMIT_EXCEEDED",
        message: "Too many requests. Try again later."
    }
})

export const apiRateLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        code: "RATE_LIMIT_EXCEEDED",
        message: "Too many requests. Try again later"
    }
});

export const focusRateLimiter = rateLimit({
    windowMs: 60*1000, 
    max: 20, 
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        code: "RATE_LIMIT_EXCEEDED",
        message: "Too many requests. Try again later"
    }
})

export const metricsRateLimiter = rateLimit({
    windowMs: 60*1000, 
    max: 30, 
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        code: "RATE_LIMIT_EXCEEDED",
        message: "Too many requests. Try again later"
    }
})