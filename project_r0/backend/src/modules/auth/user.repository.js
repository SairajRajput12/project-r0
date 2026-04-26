import prisma from '../../config/prisma.js'; 
const findByEmail = async (email) => {
    return prisma.user.findUnique({ where: { email } });
}

const createUser = (data) => {
  return prisma.user.create({ data });
};

const storeUserActivityLog = (data) => {
	return prisma.activityLog.create({data});
}

export default { findByEmail, createUser, storeUserActivityLog };