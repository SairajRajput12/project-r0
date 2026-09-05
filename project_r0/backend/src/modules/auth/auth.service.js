import userRepository from './user.repository.js'; 
import { createHash, generateRecoveryKey } from '../../shared/utils/utils.js';
import bcrypt from 'bcrypt'; 
import { toActivityDTO } from './auth.dto.js';
import jwt from 'jsonwebtoken'; 
import { AppError } from '../../shared/utils/error.js';
import prisma from '../../config/prisma.js';
import { registerSchema, loginSchema } from './auth.schema.js';




// ── Register ──────────────────────────────────────────────
export const registerService = async (userData,log) => {
  const parsed = registerSchema.safeParse(userData);
  if (!parsed.success) {
    const errors = parsed.error.flatten();
    const message = (errors.formErrors && errors.formErrors.length) ? errors.formErrors.join(', ') : 'Validation error';
    throw new AppError(message, 422);
  }

  return await prisma.$transaction(async (tx) => {
    const existingUser = await userRepository.findByEmail(userData.email.trim(),tx);
    if (existingUser) {
      throw new AppError(
        'An account with this email already exists. Please login instead.',
        409
      );
    }

    const hashedPassword    = await createHash(userData.password);
    const generatedKey      = await generateRecoveryKey();
    const hashedRecoveryKey = await bcrypt.hash(generatedKey, 10);

    const user = await userRepository.createUser({
      ...userData,
      password:     hashedPassword,
      recovery_key: hashedRecoveryKey
    },tx);

    if (!user) {
      throw new AppError('Failed to create account. Please try again.', 500);
    }

    const token = jwt.sign(
      { userId: user.userId, email: userData.email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );


    return {
      token,
      message:  'Account created successfully.',
      user:     toActivityDTO(user),
      recoveryKey: generatedKey           
    };
  });   
};

// ── Login ─────────────────────────────────────────────────
export const loginService = async (userData) => {
  const parsed = loginSchema.safeParse(userData);
  if (!parsed.success) {
    const errors = parsed.error.flatten();
    const message = (errors.formErrors && errors.formErrors.length) ? errors.formErrors.join(', ') : 'Validation error';
    throw new AppError(message, 422);
  }

  const existingUser = await userRepository.findByEmail(userData.email.trim());
  if (!existingUser) {
    throw new AppError(
      'No account found with this email. Please register first.',
      404
    );
  }

  const isMatch = await bcrypt.compare(userData.password, existingUser.password);
  if (!isMatch) {
    throw new AppError(
      'Incorrect password. Please try again or reset your password.',
      401
    );
  }

  const token = jwt.sign(
    { userId: existingUser.userId, email: existingUser.email },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  return {
    token,
    message: 'Login successful.',
    user: {
      id:    existingUser.userId,
      email: existingUser.email,
      name:  existingUser.name           
    }
  };
};