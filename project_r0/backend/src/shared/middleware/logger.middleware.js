import jwt from "jsonwebtoken";
import { validateSession } from "../../modules/session/session.service.js";

export const validateWebToken = async (req, res, next) => {
    const sessionToken = req.cookies?.sessionToken;

    if (sessionToken) {
        try {
            const session = await validateSession(sessionToken);
            req.user = { userId: session.userId };
            req.session = session;
            req.log?.info({ userId: session.userId }, "Auth Success");
            return next();
        } catch (error) {
            req.log?.warn({ event: "AUTH_FAILURE", reason: "INVALID_SESSION" });
            return res.status(error.statusCode || 401).json({
                success: false,
                code: "INVALID_SESSION",
                message: error.message || "Invalid session"
            });
        }
    }

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        req.log.warn({ event: "AUTH_FAILURE", reason: "NO_HEADER" });
        return res.status(401).json({ success: false,message: "Unauthorized" });
    }

    const parts = authHeader.split(" "); 
    if(parts.length !== 2 || parts[0] !== 'Bearer'){
        req.log.warn({ event: "AUTH_FAILURE", reason: "INVALID_HEADER_FORMAT" });
        return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const token = parts[1]; 

    if (!token) {
        req.log.warn({ event: "AUTH_FAILURE", reason: "NO_TOKEN" });
        return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        req.log.info(
            { userId: decoded.userId }, "Auth Success"
        );

        return next();

    } catch (err) {
        const decoded = jwt.decode(token); // untrusted

        if (err.name === "TokenExpiredError") {
            req.log.warn({
                event: "AUTH_FAILURE",
                reason: "TOKEN_EXPIRED",
                userId: decoded?.userId,
                verified: false,
            }, "token expired");
        } else {
            req.log.error({
                event: "AUTH_FAILURE",
                reason: "INVALID_TOKEN",
                userId: decoded?.userId,
                verified: false,
                error: err.message
            }, "invalid token");
        }

        return res.status(401).json({
            success: false,
            code: (err.name === "TokenExpiredError" )? "TOKEN_EXPIRED" : "INVALID_TOKEN",
            message: (err.name === "TokenExpiredError" )? "Token expired" : "Invalid token",
            action: (err.name === "TokenExpiredError") ? "REFRESH_TOKEN" : "RELOGIN"
        });
    }
};