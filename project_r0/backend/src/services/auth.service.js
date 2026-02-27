import bcrypt from 'bcrypt';
import userRepository from '../repositories/user.repository.js';

const register = async (userData) => {
    console.log(userData); 
    const existing = await userRepository.findByEmail(userData.email);
    if(existing){
        const err = new Error('Email already in use');
        err.statusCode = 400;
        throw err; 
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);

    return userRepository.createUser({
        ...userData,
        password: hashedPassword,
    });
}

export default {register};