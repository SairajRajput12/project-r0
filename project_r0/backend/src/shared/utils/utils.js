import constants from '../constants/enums.js';
import bcrypt from 'bcrypt'; 
import crypto from 'crypto'; 
import { format } from 'path';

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

/**
 * Timezone & Date Utilities
 */

/**
 * Get current UTC time as ISO string
 * @returns {string} ISO 8601 formatted UTC timestamp
 */
export const getCurrentUTCTime = () => {
    return new Date().toISOString();
};

/**
 * Get the start of today in UTC (00:00:00.000Z)
 * @returns {Date} Date object representing start of today UTC
 */
export const getTodayUTCStart = (timezone) => {
    const now = new Date();

    const formatter = new Intl.DateTimeFormat("en-CA", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    });

    const parts = formatter.formatToParts(now);
    const y = parts.find(p => p.type === "year").value;
    const m = parts.find(p => p.type === "month").value;
    const d = parts.find(p => p.type === "day").value;

    const start = new Date(`${y}-${m}-${d}T00:00:00`);
    const end = new Date(`${y}-${m}-${d}T00:00:00`);
    end.setDate(end.getDate() + 1);

    return {
        startUTC: new Date(start.toISOString()),
        endUTC: new Date(end.toISOString())
    };
};

/**
 * Get the end of today in UTC (23:59:59.999Z)
 * @returns {Date} Date object representing end of today UTC
 */
export const getTodayUTCEnd = () => {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999));
};

/**
 * Convert any date to UTC start of that day
 * @param {Date|string|number} date - Date to convert
 * @returns {Date} Date object at start of that day in UTC
 */
export const getUTCStartOfDay = (date) => {
    const d = new Date(date);
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
};

/**
 * Get current UTC time in milliseconds (for duration calculations)
 * @returns {number} Current time in milliseconds
 */
export const getCurrentUTCTimestamp = () => {
    return Date.now();
};

// utils/date.js
export function getUTCDate(date = new Date()) {
    return new Date(Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate()
    ));
}