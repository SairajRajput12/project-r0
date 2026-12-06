import crypto from 'node:crypto';

export const generateSessionToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

export const hashSessionToken = (token) => {
  return crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
};