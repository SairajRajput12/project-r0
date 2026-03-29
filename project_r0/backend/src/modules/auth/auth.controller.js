import authService from './auth.service.js'; 


const registerController = async (req,res,next) => {
    try{
        const user = await authService.registerService(req.body); 
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user
        }); 
    }
    catch(error){
        next(error); 
    }
};

export default registerController; 