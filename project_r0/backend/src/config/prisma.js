const {PrismaClient} = require('@prisma/client'); 

const newPrismaClient = new PrismaClient(); 

module.exports = newPrismaClient;