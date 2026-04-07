import {registerService,loginService} from './auth.service.js'; 


export const registerController = async (req,res,next) => {
    try{
        const user = await registerService(req.body); 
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

export const loginController = async(req,res,next) => {
    try{
        const user = await loginService(req.body); 
        res.status(200).json({
            success: true, 
            message: "User Logged in succesfully", 
            data: user
        });
    }
    catch(error){
        next(error); 
    }
}

