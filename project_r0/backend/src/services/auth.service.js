import bcrypt from 'bcrypt';
import crypto from "crypto";
import userRepository from '../repositories/user.repository.js';

const generateRecoveryKey = () => {
    return crypto.randomBytes(32).toString("hex");
};

const vallidateUserData = (userData) => {
    const { name, email, password } = userData;

    if (!name || !email || !password) {
        return { valid: false, message: "All fields are required" };
    }

    if (name.length < 3) {
        return { valid: false, message: "Name must be at least 3 characters" };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { valid: false, message: "Invalid email format" };
    }

    if (password.length < 6) {
        return { valid: false, message: "Password must be at least 6 characters" };
    }

    return { valid: true };
};

const register = async (userData) => {
    const existing = await userRepository.findByEmail(userData.email);
    const validation = vallidateUserData(userData);

    if (!validation.valid) {
        const err = new Error(validation.message);
        err.statusCode = 400;
        throw err;
    }

    if(existing){
        const err = new Error('Email already in use');
        err.statusCode = 400;
        throw err; 
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const recoveryKey = generateRecoveryKey(); 

    // hash it before storing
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

export default {register};