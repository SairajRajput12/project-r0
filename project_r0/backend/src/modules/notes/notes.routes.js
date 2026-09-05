import express from 'express'; 
import { noteCreationController, getNotesController, getNotesDetailsController, deleteNoteController } from './notes.controller.js';
import { validateWebToken } from '../../shared/middleware/logger.middleware.js';
import { deleteNote, getNoteSchema, getNoteDetailsSchema } from './notes.schema.js';
import { validate } from '../../shared/middleware/vallidation.middleware.js';
import { addOrUpdateNote } from './notes.schema.js';
const router = express.Router(); 

router.post('/addNote',validate(addOrUpdateNote),validateWebToken,noteCreationController); 
router.get('/getNotesDetails/:task_id',validate(getNoteDetailsSchema,"params"),validateWebToken,getNotesDetailsController); 
router.get('/getNotes',validate(getNoteSchema, "query"),validateWebToken,getNotesController); 
router.post('/deleteNote/:id',validate(deleteNote,"params"),validateWebToken,deleteNoteController); 


export default router;