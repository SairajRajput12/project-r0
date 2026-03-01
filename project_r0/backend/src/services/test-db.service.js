import userRepo from '../repositories/test-db.repository.js'; 

getUsers = async () => {
    return await userRepo.getAllUsers(); 
}

export default getUsers;