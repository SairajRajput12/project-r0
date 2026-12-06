import { validateSession } from "../../modules/session/session.service.js";


export const validateWebSession = async (req,res,next) => {
    try {
        const token = req.cookies?.sessionToken;
        if (!token) {
            return res.status(401).json({
                success: false,
                code: 'UNAUTHORIZED',
                message: 'Authentication required'
            });
        }
        const session = await validateSession(token);
        req.user = {
            userId: session.userId
        };
        req.session = session;
        return next();
    }
    catch(error){
        if(error.statusCode === 401){
            return res.status(401).json({
                success: false,
                code: 'INVALID_SESSION',
                message: error.message
            });
        }
        return next(error);
    }
}