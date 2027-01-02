import Note from '../models/Note.js';

function createNote({ userId, title, content }) {
  return Note.create({
    user_id: userId,
    title,
    content,
  });
}

function findNotesByUserId(userId) {
  return Note.findAll({
    where: { user_id: userId },
    order: [
      ['updated_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });
}

function findNoteByIdAndUserId(id, userId) {
  return Note.findOne({
    where: { id, user_id: userId },
  });
}

async function updateNoteByIdAndUserId(id, userId, updates) {
  const [updatedCount, updatedNotes] = await Note.update(updates, {
    where: { id, user_id: userId },
    returning: true,
  });

  return updatedCount > 0 ? updatedNotes[0] : null;
}

function deleteNoteByIdAndUserId(id, userId) {
  return Note.destroy({
    where: { id, user_id: userId },
  });
}

export default {
  createNote,
  findNotesByUserId,
  findNoteByIdAndUserId,
  updateNoteByIdAndUserId,
  deleteNoteByIdAndUserId,
};
