import {registerService,loginService} from './auth.service.js'; 


export const registerController = async (req,res,next) => {
    const user = await registerService(req.body,req.log); 
    res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: user
    }); 
};

export const loginController = async(req,res,next) => {
    const user = await loginService(req.body); 
    res.status(200).json({
        success: true, 
        message: "User Logged in succesfully", 
        data: user
    });
}

