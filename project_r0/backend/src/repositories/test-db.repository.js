import  Prisma  from "../config/prisma.js";
const getAllUsers = () => {
  return Prisma.user.findMany()
}

export default getAllUsers; 
