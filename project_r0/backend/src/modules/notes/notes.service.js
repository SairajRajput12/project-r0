import NotesRepository from './notes.repository.js'; 

/**
 * 1. Data Validations
 */
function validateNoteData(noteData) {
    const { task_id, title, content } = noteData;

    // Check mandatory fields
    if (!title || title.trim() === "") return { valid: false, error: "Title is mandatory" };
    if (!content || content.trim() === "") return { valid: false, error: "Content is mandatory" };
    if (!task_id) return { valid: false, error: "Task ID is required" };

    // Validate keys against Schema
    const allowedKeys = [
        'title', 'content'
    ];
    
    const keys = Object.keys(noteData);
    const isValidData = allowedKeys.every(key => keys.includes(key));

    return isValidData 
        ? { valid: true, error: null } 
        : { valid: false, error: "Invalid fields found in Notes data" };
}

/**
 * 2. Main Logic: Addition or Updation Flow
 */
async function noteAdditionOrUpdationService(NoteData) {
    const validation = validateNoteData(NoteData);
    if (!validation.valid) throw new Error(validation.error);

    if (NoteData.id) {
        const { id, ...updates } = NoteData;
        console.log(`Updating Note: ${id}`);
        const updatedNote =  await NotesRepository.updateNote(id,NoteData); 
        const activity = await NotesRepository.storeActivity({
            entity_type: 'NOTE', 
            entity_id: id, 
            action: 'UPDATING_NOTE_BY_NOTE_ID', 
            metadata: updatedNote
        });
        return {
            message: 'Note Data Updated Succesfully', 
            note: updatedNote, 
            activity: activity
        }
    } else {
        console.log("Creating new Note...");
        const createdNote = await NotesRepository.addNote(NoteData); 
        const activity = await NotesRepository.storeActivity({
            entity_type: 'NOTE', 
            entity_id: createdNote.id, 
            action: 'CREATING_NOTE', 
            metadata: createdNote
        });
        return {
            message: 'Note Data Created Succesfully!', 
            task: createdNote, 
            activity: activity
        }
    }
}

/**
 * 3. Fetch Dashboard Data
 */
async function getNotesByTaskId(task_id) {
    if (!task_id) throw new Error("Task ID is required");
    const tasks =  await NotesRepository.getNotesByTaskId(task_id);
    const activity = await NotesRepository.storeActivity({
        entity_type: 'NOTE', 
        entity_id: task_id, 
        action: 'GETTING_NOTES_BY_TASKS', 
        metadata: tasks
    });
    return {
        message: 'Notes fetched Succesfully!', 
        task: tasks, 
        activity: activity
    }
}

/**
 * 4. Fetch Single Note Detail (for Edit Mode)
 */
async function getNoteDetailsService(id) {
    const notes = await NotesRepository.getNoteById(id);
    if (!notes) throw new Error("Note not found");
    const activity = await NotesRepository.storeActivity({
        entity_type: 'NOTE', 
        entity_id: id, 
        action: 'FETCHED_NOTE_DETAILS', 
        metadata: notes
    });
    return {
        message: 'Notes Details fetched Succesfully!', 
        task: notes, 
        activity: activity
    }
}

/**
 * 5. Delete Logic
 */
async function deleteNoteService(id) {
    try {
        const deletedNote =  await NotesRepository.deleteNote(id);
        const activity = await NotesRepository.storeActivity({
            entity_type: 'NOTE', 
            entity_id: id, 
            action: 'DELETING_NOTE', 
            metadata: deletedNote
        }); 
        return {
            deletedNote: deletedNote, 
            message: 'Note Data Deleted Succesfully !', 
            activity: activity
        }; 
    } catch (error) {
        if (error.code === 'P2025') throw new Error("Record not found");
        throw error;
    }
}

export default {
    deleteNoteService,
    getNotesByTaskId,
    getNoteDetailsService,
    noteAdditionOrUpdationService
};