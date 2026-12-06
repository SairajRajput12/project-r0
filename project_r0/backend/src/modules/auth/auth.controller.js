import { setSessionCookie } from '../session/session.cookie.js';
import {registerService,loginService,updateMetadataService} from './auth.service.js'; 
import {
  getSessionUser,
  revokeSession
} from '../session/session.service.js';

import { clearSessionCookie } from '../session/session.cookie.js';


export const registerController = async (req,res,next) => {
    const result = await registerService(req.body,req.log); 
    const { sessionToken, ...user } = result;
    setSessionCookie(res, sessionToken);
    res.status(201).json({
        success: true,
        message: "User registered successfully",
        ...user
    }); 
};

export const loginController = async(req,res,next) => {
    const result = await loginService(req.body); 
    const { sessionToken, ...response } = result;

    setSessionCookie(res, sessionToken);

    res.status(200).json({
        success: true, 
        message: "User Logged in succesfully", 
        ...response
    });
}

export const updateMetadataController = async (req, res, next) => {
  const userId = req.user.userId;
  const result = await updateMetadataService(userId, req.body);

  res.status(200).json({
    success: true,
    message: 'Metadata updated successfully',
    data: result
  });
};


export const getCurrentUserController = async (req, res) => {
  const user = await getSessionUser(req.session);

  return res.status(200).json({
    success: true,
    data: user
  });
};

export const logoutController = async (req, res) => {
  const token = req.cookies?.sessionToken;

  await revokeSession(token);

  clearSessionCookie(res);

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
};