import bcrypt from 'bcrypt';
import userRepository from '../repositories/user.repository.js';

const register = async (userData) => {
    const existing = await userRepository.findByEmail(userData.email);
    if(existing){
        throw new Error('Email already in use'); 
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    return userRepository.createUser({
        ...data,
        password: hashedPassword,
    });
}

export default {register};