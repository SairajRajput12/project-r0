import prisma from '../../config/prisma.js'; 


const findByEmail = async (email,db=prisma) => {
    return db.user.findUnique({ where: { email } });
}

const createUser = (data,db=prisma) => {
  return db.user.create({ data });
};

const storeUserActivityLog = (data, db = prisma) => {
    // Normalize entity_id: convert to integer only if it's a numeric string
    const normalizedData = {
        ...data,
        entity_id: typeof data.entity_id === 'string' && /^\d+$/.test(data.entity_id)
            ? parseInt(data.entity_id, 10)
            : data.entity_id
    };

    return db.activityLog.create({ data: normalizedData });
};

const findById = async (userId, db = prisma) => {
  return db.user.findUnique({
    where: { userId: Number(userId) }
  });
};

const updateMetadata = async (userId, metadata, db = prisma) => {
  return db.user.update({
    where: { userId: Number(userId) },
    data: { metadata },
    select: {
      userId: true,
      metadata: true
    }
  });
};

export default {
  findByEmail,
  findById,
  createUser,
  updateMetadata,
  storeUserActivityLog
};
