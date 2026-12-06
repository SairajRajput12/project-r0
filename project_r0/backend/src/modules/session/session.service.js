
import prisma from '../../config/prisma.js';
import { AppError } from '../../shared/utils/error.js';
import { SESSION_DURATION } from '../../shared/constants/session.constant.js';
import { generateSessionToken, hashSessionToken } from '../../shared/utils/session.utils.js';


export const getSessionUser = async (session) => {
  const user = await prisma.user.findUnique({
    where: { userId: session.userId },
    select: {
      userId: true,
      name: true,
      email: true,
      metadata: true
    }
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return {
    id: user.userId,
    name: user.name,
    email: user.email,
    metadata: user.metadata
  };
};

export const createSession = async (userId,db = prisma) => {
    const token = generateSessionToken(); 
    const tokenHash = hashSessionToken(token); 
    const expiresAt = new Date(Date.now() + SESSION_DURATION);

    await db.session.create({
        data: {
        tokenHash,
        userId,
        expiresAt
        }
    });

    return {
        token,
        expiresAt
    };
}

export const validateSession = async (token) => {
  if (!token) {
    throw new AppError('Unauthorized', 401);
  }

  const tokenHash = hashSessionToken(token);

  const session = await prisma.session.findUnique({
    where: { tokenHash }
  });

  if (!session) {
    throw new AppError('Invalid session', 401);
  }

  if (session.expiresAt <= new Date()) {
    await prisma.session.delete({
      where: { sessionId: session.sessionId }
    });

    throw new AppError('Session expired', 401);
  }

  return session;
};

export const revokeSession = async (token) => {
  if (!token) return;

  const tokenHash = hashSessionToken(token);

  await prisma.session.deleteMany({
    where: { tokenHash }
  });
};


export const deleteExpiredSessions = async () => {
  const result = await prisma.session.deleteMany({
    where: {
      expiresAt: {
        lt: new Date()
      }
    }
  });

  return result.count;
};
