import userRepository from './user.repository.js'; 
import {validateData,createHash,generateRecoveryKey} from '../../shared/utils/utils.js';
import bcrypt from 'bcrypt'; 

function validateUserData(userData){
    const {email,password,userName} = userData; 
    if(!email || !password || !userName){
        return {valid: false, error: "Email, password and username are required"};
    }

    let isValidData =  validateData(email,'email') && validateData(password,'password') && validateData(userName,'userName');
    return (!isValidData) ? {valid: false, error: "Invalid user data"} : {valid: true, error: null};  
}

const registerService = async (userData) => {
    const validation = validateUserData(userData);
    if(!validation.valid){
        const err = new Error(validation.error); 
        err.statusCode = 400; 
        throw err; 
    }

    const existingUser = await userRepository.findByEmail(userData.email); 
    if(existingUser){
        const error = new Error("Email already in use"); 
        error.statusCode = 409;
        throw error; 
    }

    const hashedPassword = await createHash(userData.password); 
    const generatedKey = await generateRecoveryKey(); 
    const hashedRecoveryKey = await bcrypt.hash(recoveryKey, 10);
    const user = await userRepository.createUser({
        ...userData,
        password: hashedPassword,
        recovery_key: hashedRecoveryKey
    });

    return {
        message: "User created succesfully",
        recoveryKey   
    };
}

export default registerService; 