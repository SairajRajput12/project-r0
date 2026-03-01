import bcrypt from 'bcrypt';
import crypto from "crypto";
import userRepository from '../repositories/user.repository.js';


const generateSecretKey = (email,userName) => {
    const hash = `${email}:${userName}`; 
    return crypto.createHmac("sha256",process.env.SECRET_KEY).update(hash).digest("hex");
}

const register = async (userData) => {
    console.log(userData); 
    const existing = await userRepository.findByEmail(userData.email);
    if(existing){
        const err = new Error('Email already in use');
        err.statusCode = 400;
        throw err; 
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const secretKey = generateSecretKey(userData.email, userData.name);
    const user = await userRepository.createUser({
        ...userData,
        password: hashedPassword,
    });

    return {
        response: "User Data created Succesfully",    
        secretKey
    }
}

export default {register};