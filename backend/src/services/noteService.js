import AppError from '../errors/AppError.js';
import noteRepository from '../repositories/noteRepository.js';

function toPublicNote(note) {
  return {
    id: note.id,
    userId: note.user_id,
    title: note.title,
    content: note.content,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

async function createNote(userId, { title, content }) {
  const note = await noteRepository.createNote({ userId, title, content });
  return toPublicNote(note);
}

async function getNotes(userId) {
  const notes = await noteRepository.findNotesByUserId(userId);
  return notes.map(toPublicNote);
}

async function getNoteById(userId, noteId) {
  const note = await noteRepository.findNoteByIdAndUserId(noteId, userId);

  if (!note) {
    throw new AppError('Note not found', 404, 'NOTE_NOT_FOUND');
  }

  return toPublicNote(note);
}

async function updateNote(userId, noteId, { title, content }) {
  const updates = {};
  if (title !== undefined) updates.title = title;
  if (content !== undefined) updates.content = content;

  const note = await noteRepository.updateNoteByIdAndUserId(noteId, userId, updates);

  if (!note) {
    throw new AppError('Note not found', 404, 'NOTE_NOT_FOUND');
  }

  return toPublicNote(note);
}

async function deleteNote(userId, noteId) {
  const deletedCount = await noteRepository.deleteNoteByIdAndUserId(noteId, userId);

  if (!deletedCount) {
    throw new AppError('Note not found', 404, 'NOTE_NOT_FOUND');
  }
}

export default {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
};
