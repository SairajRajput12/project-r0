import getUsers from '../repositories/test-db.repository.js';

const getUsers1 = async (req, res, next) => {
  try {
    const users = await getUsers()
    res.json(users)
  } catch (err) {
    next(err)
  }
}
export default getUsers1;