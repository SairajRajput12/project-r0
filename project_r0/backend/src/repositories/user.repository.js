import prisma from '../config/prisma.js';

const findByEmail = async (email) => {
    return prisma.user.findUnique({ where: { email } }); // it checks via unique attribute which is email in the user model
}

const createUser = (data) => {
  return prisma.user.create({ data });
};

export default { findByEmail, createUser };
