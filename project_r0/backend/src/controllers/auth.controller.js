import authService from '../services/auth.service.js'; 

const registerUser = async (req,res,next) => {
    try {
        const user = await authService.register(req.body); 
        res.status(201).json(user); 
    }
    catch(err){
        next(err); 
    }
}

export default registerUser;