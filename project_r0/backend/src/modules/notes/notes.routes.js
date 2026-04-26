import express from 'express'; 
import { noteCreationController, getNotesController, getNotesDetailsController, deleteNoteController } from './notes.controller.js';
import { validateWebToken } from '../../shared/middleware/logger.middleware.js';
const router = express.Router(); 

router.post('/addNote',validateWebToken,noteCreationController); 
router.get('/getNotesDetails/:task_id',validateWebToken,getNotesDetailsController); 
router.get('/getNotes',validateWebToken,getNotesController); 
router.post('/deleteNote/:id',validateWebToken,deleteNoteController); 


export default router;