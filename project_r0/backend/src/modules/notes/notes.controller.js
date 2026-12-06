import notesService from "./notes.service.js";

export const noteCreationController = async (req,res,next) => {
    req.body = {
        ...req.validated.body,
        userId: req.user.userId
    };
    const task = await notesService.noteAdditionOrUpdationService(req.body, req.user.userId); 
    // Determine status code: 201 for Created, 200 for Updated
    const statusCode = req.body.id ? 200 : 201;
    const actionLabel = req.body.id ? "updated" : "created";
    res.status(statusCode).json({
        success: true,
        message: `Note ${actionLabel} successfully`,
        data: task
    }); 
};

/**
 * Fetches all tasks for a specific user (Dashboard View)
*/

export const getNotesController = async (req, res, next) => {
    const { task_id } = req.validated.query;
    const notes = await notesService.getNotesByTaskId(task_id, req.validated.query, req.user.userId);
    const statusCode = (notes.count === 0) ? 204 : 200; 
    const actionLabel = (statusCode === 204) ? 'No Notes Found' : 'Notes Found Successfully'; 
    const totalPages = notes.count > 0 ? Math.ceil(notes.count / notes.limit) : 0;
    res.status(statusCode).json({
        success: true,
        message: actionLabel, 
        count: notes.count,
        page: notes.page,
        limit: notes.limit,
        fromDate: notes.fromDate,
        toDate: notes.toDate,
        pagination: {
            page: notes.page,
            limit: notes.limit,
            count: notes.count,
            totalItems: notes.count,
            totalPages
        },
        data: notes.notes
    });
};

/**
 * Fetches a single task by ID (for Edit Mode)
 */
export const getNotesDetailsController = async (req, res, next) => {
    const { task_id } = req.params;
    const notes = await notesService.getNoteDetailsService(task_id, req.user.userId);
    
    res.status(200).json({
        success: true,
        data: notes
    });
};

/**
 * Deletes a task
 */
export const deleteNoteController = async (req, res, next) => {
    const { id } = req.params;
    await notesService.deleteNoteService(id, req.user.userId);
    
    res.status(200).json({
        success: true,
        message: "Note deleted successfully"
    });
};