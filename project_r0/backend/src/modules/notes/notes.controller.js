import notesService from "./notes.service.js";

export const noteCreationController = async (req,res,next) => {
    try{
        
        const task = await notesService.noteAdditionOrUpdationService(req.body); 
        // Determine status code: 201 for Created, 200 for Updated
        const statusCode = req.body.id ? 200 : 201;
        const actionLabel = req.body.id ? "updated" : "created";
        res.status(statusCode).json({
            success: true,
            message: `Note ${actionLabel} successfully`,
            data: task
        }); 
    }
    catch(error){
        next(error); 
    }
};

/**
 * Fetches all tasks for a specific user (Dashboard View)
*/

export const getNotesController = async (req, res, next) => {
    try {
        const { task_id } = req.body; // or req.query depending on your route
        const notes = await notesService.getNotesByTaskId(task_id);
        const statusCode = (notes.length === 0) ? 204 : 200; 
        const actionLabel = (statusCode === 204) ? 'No Notes Found' : 'Notes Found Succesfully'; 
        res.status(statusCode).json({
            success: true,
            message: actionLabel, 
            count: notes.length,
            data: notes
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Fetches a single task by ID (for Edit Mode)
 */
export const getNotesDetailsController = async (req, res, next) => {
    try {
        const { task_id } = req.params;
        const notes = await notesService.getNoteDetailsService(task_id);
        
        res.status(200).json({
            success: true,
            data: notes
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Deletes a task
 */
export const deleteNoteController = async (req, res, next) => {
    try {
        const { id } = req.params;
        await notesService.deleteNoteService(id);
        
        res.status(200).json({
            success: true,
            message: "Note deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};