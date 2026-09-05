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

export default { findByEmail, createUser, storeUserActivityLog };