import userRepository from './user.repository.js'; 
import {validateData,createHash,generateRecoveryKey} from '../../shared/utils/utils.js';
import bcrypt from 'bcrypt'; 
import { toUserDTO, toActivityDTO } from './auth.dto.js';
import jwt from 'jsonwebtoken'; 

function validateUserData(userData){
    const {email,password,name} = userData; 
    if(!email.trim() || !password.trim() || !name.trim()){
        return {valid: false, error: "Email, password and name are required"};
    }
    let isValidData =  (validateData(email,'email') == null)  && (validateData(password,'password') == null) && (validateData(name,'userName') == null);
    return (isValidData) ? {valid: true, error: null} : {valid: false, error: "Invalid user data"};  
}

export const registerService = async (userData) => {
    const validation = validateUserData(userData);
    if(!validation.valid){
        const err = new Error(validation.error); 
        err.statusCode = 400; 
        throw err; 
    }

    const existingUser = await userRepository.findByEmail(userData.email.trim()); 
    if(existingUser){
        const error = new Error("Email already in use"); 
        error.statusCode = 409;
        throw error; 
    }

    const hashedPassword = await createHash(userData.password); 
    const generatedKey = await generateRecoveryKey(); 
    const hashedRecoveryKey = await bcrypt.hash(generatedKey, 10);
    const user = await userRepository.createUser({
        ...userData,
        password: hashedPassword,
        recovery_key: hashedRecoveryKey
    });
    
    const activity = await userRepository.storeUserActivityLog({
        entity_type: 'USER', 
        entity_id: 1, 
        action: 'REGISTER', 
        metadata: userData
    })


    return {
        message: "User created succesfully",
        user: toActivityDTO(user), 
        activity: activity
    };
}

export const loginService = async (userData) => {
    const validation = validateUserData(userData); 
    if(!validation.valid){
        const err = new Error(validation.error); 
        err.statusCode = 400; 
        throw err; 
    }

    // error in case if email is not present
    const existingUser = await userRepository.findByEmail(userData.email); 
    if(!existingUser){
        const error = new Error('Invalid Email !'); 
        error.statusCode = 400; 
        throw error; 
    }

    // now we got user with that email now we will compare the credentials. 
    const isMatch = await bcrypt.compare(userData.password,existingUser.password); 
    if(!isMatch){
        const error = new Error('Unauthorized User invalid credentials'); 
        error.statusCode = 401; 
        throw error; 
    }


    // now we will generate the token 
    const token = jwt.sign(
        {userId: existingUser.userId, email: existingUser.email}, 
        process.env.JWT_SECRET, 
        {expiresIn: '1h'}
    ); 

    const activityLogin = await userRepository.storeUserActivityLog({
        entity_type: 'USER', 
        entity_id: existingUser.userId, 
        action: 'LOGIN', 
        metadata: toUserDTO(userData)
    }); 
    return { 
        token, 
        user: 
        { 
            id: existingUser.userId, 
            email: existingUser.email 
        }, 
        activityLogin: activityLogin
    };
}