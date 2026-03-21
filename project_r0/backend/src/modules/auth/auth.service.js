import bcrypt from 'brcypt'; 
import crypto from 'crypto'; 
import userRepository from './user.repository.js'; 

function validateUserData(userData){
    const {email,password,userName} = userData; 
    if(!email || !password || !userName){
        throw new Error("All fields are required");  
    }

    
}