import userRepository from './user.repository.js'; 
import {validateData,createHash,generateRecoveryKey} from '../../shared/utils/utils.js';
import bcrypt from 'bcrypt'; 

function validateUserData(userData){
    const {email,password,name} = userData; 
    if(!email || !password || !name){
        return {valid: false, error: "Email, password and name are required"};
    }
    console.log(validateData(email,'email')); 
    console.log(validateData(password,'password')); 
    console.log(validateData(name,'userName')); 

    let isValidData =  (validateData(email,'email') == null)  && (validateData(password,'password') == null) && (validateData(name,'userName') == null);
    return (isValidData) ? {valid: true, error: null} : {valid: false, error: "Invalid user data"};  
}

const registerService = async (userData) => {
    const validation = validateUserData(userData);
    console.log(userData); 
    console.log(validation); 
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
    const hashedRecoveryKey = await bcrypt.hash(generatedKey, 10);
    const user = await userRepository.createUser({
        ...userData,
        password: hashedPassword,
        recovery_key: hashedRecoveryKey
    });

    return {
        message: "User created succesfully",
        user: user
    };
}

export default registerService; 