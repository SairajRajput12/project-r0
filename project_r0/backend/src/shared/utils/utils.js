import constants from '../constants/enums.js';
import bcrypt from 'bcrypt'; 
import crypto from 'crypto'; 

export const generateRecoveryKey = () => {
    return crypto.randomBytes(32).toString('hex'); 
}

export const createHash = async (password) => {
    return await bcrypt.hash(password, 10);
}

const validator = (fieldName, data, min, max, regex) => {
    const value = String(data || "").trim();
    let pattern = ''; 
    if(regex){
        pattern = new RegExp(regex);
    }
    if (!value) return `${fieldName} is required`;
    if (value.length < min) return `${fieldName} must be at least ${min} characters`;
    if (value.length > max) return `${fieldName} cannot exceed ${max} characters`    
    if (pattern && !pattern.test(value)) return `Invalid ${fieldName} format`;

    return null; 
};



export const validateData = (data, type) => {
    switch (type) {
        case 'userName':
            return validator('userName', data, 3, 200); 
        case 'noteContent':
            return validator('Note', data, 1, 500);
        case 'password': 
            return validator('password',data,0,200); 
        case 'email': 
            return validator('email',data,3,200,constants.EMAIL_REGEX);
        default:
            return null;
    }
};