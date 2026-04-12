import jwt from 'jsonwebtoken'; 

export const validateWebToken = async(req,res,next) => {
    // 1. Get token from authorization header (Bearer <token>) 
    const authHeader = req.headers['authorization']; 
    const token = authHeader && authHeader.split(' ')[1]; 

    if(!token){
        return res.status(401).json({
            success: false, 
            message: 'Access denied. No token provided.'
        });
    }

    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET); 
        req.user = decoded; 
        next(); 
    }
    catch(error){
        res.status(403).json({
            success: false, 
            message: 'Invalid or expired token provided.'
        });
    }
}

