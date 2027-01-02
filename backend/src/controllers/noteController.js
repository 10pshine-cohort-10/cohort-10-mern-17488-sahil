import AppError from '../errors/AppError.js';
import noteService from '../services/noteService.js';

function parseNoteId(rawId) {
  if (!/^[1-9]\d*$/.test(rawId)) {
    throw new AppError('Invalid note ID', 400, 'INVALID_NOTE_ID');
  }

  const noteId = Number(rawId);
  if (!Number.isSafeInteger(noteId)) {
    throw new AppError('Invalid note ID', 400, 'INVALID_NOTE_ID');
  }

  return noteId;
}

async function createNote(req, res) {
  const note = await noteService.createNote(req.user.id, req.body);

  res.status(201).json({
    success: true,
    message: 'Note created successfully',
    data: note,
  });
}

async function getNotes(req, res) {
  const notes = await noteService.getNotes(req.user.id);

  res.status(200).json({
    success: true,
    data: notes,
  });
}

async function getNoteById(req, res) {
  const noteId = parseNoteId(req.params.id);
  const note = await noteService.getNoteById(req.user.id, noteId);

  res.status(200).json({
    success: true,
    data: note,
  });
}

async function updateNote(req, res) {
  const noteId = parseNoteId(req.params.id);
  const note = await noteService.updateNote(req.user.id, noteId, req.body);

  res.status(200).json({
    success: true,
    message: 'Note updated successfully',
    data: note,
  });
}

async function deleteNote(req, res) {
  const noteId = parseNoteId(req.params.id);
  await noteService.deleteNote(req.user.id, noteId);

  res.status(200).json({
    success: true,
    message: 'Note deleted successfully',
  });
}

export default {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
};
