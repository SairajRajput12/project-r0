import bcrypt from 'bcrypt';
import userRepository from '../repositories/user.repository.js';

const register = async (userData) => {
    console.log(userData); 
    const existing = await userRepository.findByEmail(userData.email);
    if(existing){
        throw new Error('Email already in use'); 
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);

    return userRepository.createUser({
        ...userData,
        password: hashedPassword,
    });
}

export default {register};