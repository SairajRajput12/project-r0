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
        return await NotesRepository.updateNote(id,NoteData); 
    } else {
        console.log("Creating new Note...");
        return await NotesRepository.addNote(NoteData); 
    }
}

/**
 * 3. Fetch Dashboard Data
 */
async function getNotesByTaskId(task_id) {
    if (!task_id) throw new Error("Task ID is required");
    return await NotesRepository.getNotesByTaskId(task_id);
}

/**
 * 4. Fetch Single Note Detail (for Edit Mode)
 */
async function getNoteDetailsService(id) {
    const notes = await NotesRepository.getNoteById(id);
    if (!notes) throw new Error("Note not found");
    return notes;
}

/**
 * 5. Delete Logic
 */
async function deleteNoteService(id) {
    try {
        return await NotesRepository.deleteNote(id);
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