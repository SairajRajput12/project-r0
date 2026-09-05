import NotesRepository from './notes.repository.js';
import {AppError} from '../../shared/utils/error.js';
import prisma from '../../config/prisma.js';

// ── Create or Update ──────────────────────────────────────
async function noteAdditionOrUpdationService(noteData) {
  return await prisma.$transaction(async (tx) => {
    // ── Update ──
    if (noteData.id) {
      // ✅ 404 — note must exist before update
      const existing = await NotesRepository.getNoteById(noteData.id, tx);
      if (!existing) {
        throw new AppError(
          `Note with ID ${noteData.id} not found.`,
          404
        );
      }

      const { id, ...updates } = noteData;
      const updatedNote = await NotesRepository.updateNote(id, updates,tx); // ✅ pass only updates not full noteData

      // ✅ 500 — update failed silently
      if (!updatedNote) {
        throw new AppError('Failed to update note. Please try again.', 500);
      }

      const activity = await NotesRepository.storeActivity({
        entity_type: 'NOTE',
        entity_id:   id,
        action:      'UPDATE_NOTE',
        metadata:    updatedNote
      },tx);

      return {
        message:  'Note updated successfully.',
        note:     updatedNote,
        activity: activity
      };
    }

    // ── Create ──
    const createdNote = await NotesRepository.addNote(noteData,tx);

    // ✅ 500 — creation failed silently
    if (!createdNote) {
      throw new AppError('Failed to create note. Please try again.', 500);
    }

    const activity = await NotesRepository.storeActivity({
      entity_type: 'NOTE',
      entity_id:   createdNote.id,
      action:      'CREATE_NOTE',
      metadata:    createdNote
    },tx);

    return {
      message:  'Note created successfully.',
      note:     createdNote,   // ✅ was 'task' — renamed to 'note'
      activity: activity
    };
  });
}

// ── Get Notes by Task ─────────────────────────────────────
async function getNotesByTaskId(task_id, query = {}) {
  // ✅ 422 — missing field
  if (!task_id) throw new AppError('Task ID is required', 422);

  const {
    page = 1,
    limit = 20,
    fromDate,
    toDate
  } = query;

  const skip = (page - 1) * limit;

  const notes = await NotesRepository.getNotesByTaskId(task_id, { skip, take: limit, fromDate, toDate });

  // ✅ 404 — no notes found
  if (!notes || notes.length === 0) {
    throw new AppError(
      'No notes found for this task.',
      204
    );
  }

  const activity = await NotesRepository.storeActivity({
    entity_type: 'NOTE',
    entity_id:   task_id,
    action:      'GET_NOTES_BY_TASK',
    metadata:    { task_id, count: notes.length, page, limit, fromDate, toDate }   
  });

  return {
    message:  'Notes fetched successfully.',
    notes:    notes,
    count:    notes.length,
    page,
    limit,
    fromDate,
    toDate,
    activity: activity
  };
}

// ── Get Note Detail ───────────────────────────────────────
async function getNoteDetailsService(id) {
  // ✅ 422 — missing field
  if (!id) throw new AppError('Note ID is required', 422);

  const note = await NotesRepository.getNoteById(id);

  // ✅ 404 — note not found
  if (!note) {
    throw new AppError(
      `Note with ID ${id} not found.`,
      404
    );
  }

  const activity = await NotesRepository.storeActivity({
    entity_type: 'NOTE',
    entity_id:   id,
    action:      'GET_NOTE_DETAIL',
    metadata:    { id }      // ✅ don't log full note content in metadata
  });

  return {
    message:  'Note details fetched successfully.',
    note:     note,          // ✅ was 'task' — renamed to 'note'
    activity: activity
  };
}

// ── Delete Note ───────────────────────────────────────────
async function deleteNoteService(id) {
  // ✅ 422 — missing field
  if (!id) throw new AppError('Note ID is required', 422);

  
  
  return await prisma.$transaction(async (tx) => {
      // ✅ 404 — check existence before delete
      const existing = await NotesRepository.getNoteById(id,tx);
      if (!existing) {
        throw new AppError(
          `Note with ID ${id} not found.`,
          404
        );
      }
      const deletedNote = await NotesRepository.deleteNote(id,tx);

      const activity = await NotesRepository.storeActivity({  // ✅ log delete activity
        entity_type: 'NOTE',
        entity_id:   id,
        action:      'DELETE_NOTE',
        metadata:    { id }
      },tx);

      return {
        message:     'Note deleted successfully.',
        note:        deletedNote,
        activity:    activity
      };
  });
}

export default {
  noteAdditionOrUpdationService,
  getNotesByTaskId,
  getNoteDetailsService,
  deleteNoteService
};