// A more robust validator that returns { isValid: boolean, error: string | null }
const validator = (fieldName, data, min, max, regex) => {
    const value = String(data || "").trim(); // Safe handling for non-strings

    if (!value) return `${fieldName} is required`;
    if (value.length < min) return `${fieldName} must be at least ${min} characters`;
    if (value.length > max) return `${fieldName} cannot exceed ${max} characters`    
    if (regex && !regex.test(value)) return `Invalid ${fieldName} format`;

    return null; // Success
};

export const validateData = (data, type) => {
    switch (type) {
        case 'userId':
            return validator('User ID', data, 3, 10, /^[a-zA-Z0-9]+$/); 
        case 'noteContent':
            return validator('Note', data, 1, 500);
        case 'password': 
            return validator('password',data,0,6); 
        case 'email': 
            return validator('email',data,3,50,/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
        default:
            return null;
    }
};