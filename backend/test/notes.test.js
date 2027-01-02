import { afterEach, beforeEach, describe, it } from 'mocha';
import { expect } from 'chai';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app.js';
import noteRepository from '../src/repositories/noteRepository.js';

const SAMPLE_DOC = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 1 },
      content: [{ type: 'text', text: 'Meeting notes' }],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Remember to ' },
        { type: 'text', text: 'push changes', marks: [{ type: 'bold' }] },
      ],
    },
  ],
};

function makeAuthCookie(userId) {
  const token = jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });
  return `token=${token}`;
}

describe('Notes endpoints', () => {
  const originalEnv = { ...process.env };
  const originalCreateNote = noteRepository.createNote;
  const originalFindNotesByUserId = noteRepository.findNotesByUserId;
  const originalFindNoteByIdAndUserId = noteRepository.findNoteByIdAndUserId;
  const originalUpdateNoteByIdAndUserId = noteRepository.updateNoteByIdAndUserId;
  const originalDeleteNoteByIdAndUserId = noteRepository.deleteNoteByIdAndUserId;

  let notes;
  let nextId;

  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret-key';
    notes = [];
    nextId = 1;

    noteRepository.createNote = async ({ userId, title, content }) => {
      const now = new Date();
      const note = {
        id: nextId++,
        user_id: userId,
        title,
        content,
        createdAt: now,
        updatedAt: now,
      };
      notes.push(note);
      return note;
    };

    noteRepository.findNotesByUserId = async (userId) =>
      notes
        .filter((note) => note.user_id === userId)
        .sort((a, b) => b.updatedAt - a.updatedAt || b.id - a.id);

    noteRepository.findNoteByIdAndUserId = async (id, userId) =>
      notes.find((note) => note.id === id && note.user_id === userId) || null;

    noteRepository.updateNoteByIdAndUserId = async (id, userId, updates) => {
      const note = notes.find((item) => item.id === id && item.user_id === userId);
      if (!note) return null;

      Object.assign(note, updates, { updatedAt: new Date() });
      return note;
    };

    noteRepository.deleteNoteByIdAndUserId = async (id, userId) => {
      const index = notes.findIndex((note) => note.id === id && note.user_id === userId);
      if (index === -1) return 0;

      notes.splice(index, 1);
      return 1;
    };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    noteRepository.createNote = originalCreateNote;
    noteRepository.findNotesByUserId = originalFindNotesByUserId;
    noteRepository.findNoteByIdAndUserId = originalFindNoteByIdAndUserId;
    noteRepository.updateNoteByIdAndUserId = originalUpdateNoteByIdAndUserId;
    noteRepository.deleteNoteByIdAndUserId = originalDeleteNoteByIdAndUserId;
  });

  it('requires authentication for all note endpoints', async () => {
    const responses = await Promise.all([
      request(app).get('/api/notes'),
      request(app).get('/api/notes/1'),
      request(app).post('/api/notes').send({ title: 'Test', content: SAMPLE_DOC }),
      request(app).patch('/api/notes/1').send({ title: 'Updated' }),
      request(app).delete('/api/notes/1'),
    ]);

    for (const response of responses) {
      expect(response.status).to.equal(401);
      expect(response.body.error.code).to.equal('UNAUTHORIZED');
    }
  });

  it('creates a note for the authenticated user and ignores body user_id', async () => {
    const response = await request(app).post('/api/notes').set('Cookie', makeAuthCookie(1)).send({
      user_id: 99,
      title: '  My first note  ',
      content: SAMPLE_DOC,
    });

    expect(response.status).to.equal(201);
    expect(response.body.success).to.equal(true);
    expect(response.body.data.userId).to.equal(1);
    expect(response.body.data.title).to.equal('My first note');
    expect(response.body.data.content).to.deep.equal(SAMPLE_DOC);
  });

  it('rejects missing title and invalid note content', async () => {
    const cookie = makeAuthCookie(1);

    const missingTitle = await request(app)
      .post('/api/notes')
      .set('Cookie', cookie)
      .send({ title: '   ', content: SAMPLE_DOC });
    expect(missingTitle.status).to.equal(400);
    expect(missingTitle.body.error.code).to.equal('VALIDATION_ERROR');

    const badDoc = await request(app)
      .post('/api/notes')
      .set('Cookie', cookie)
      .send({ title: 'Bad doc', content: { type: 'html', value: '<script>' } });
    expect(badDoc.status).to.equal(400);
    expect(badDoc.body.error.code).to.equal('VALIDATION_ERROR');

    const badNode = await request(app)
      .post('/api/notes')
      .set('Cookie', cookie)
      .send({
        title: 'Bad node',
        content: { type: 'doc', content: [{ type: 'iframe' }] },
      });
    expect(badNode.status).to.equal(400);
    expect(badNode.body.error.code).to.equal('VALIDATION_ERROR');

    const oversized = await request(app)
      .post('/api/notes')
      .set('Cookie', cookie)
      .send({
        title: 'Too big',
        content: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'a'.repeat(51 * 1024) }],
            },
          ],
        },
      });
    expect(oversized.status).to.equal(400);
    expect(oversized.body.error.code).to.equal('VALIDATION_ERROR');

    let deeplyNested = 'leaf';
    for (let i = 0; i < 80; i += 1) {
      deeplyNested = [deeplyNested];
    }
    const tooDeepAttrs = await request(app)
      .post('/api/notes')
      .set('Cookie', cookie)
      .send({
        title: 'Deep attrs',
        content: { type: 'doc', attrs: deeplyNested, content: [] },
      });
    expect(tooDeepAttrs.status).to.equal(400);
    expect(tooDeepAttrs.body.error.code).to.equal('VALIDATION_ERROR');

    const nulTitle = await request(app)
      .post('/api/notes')
      .set('Cookie', cookie)
      .send({ title: 'Bad\u0000title', content: SAMPLE_DOC });
    expect(nulTitle.status).to.equal(400);
    expect(nulTitle.body.error.code).to.equal('VALIDATION_ERROR');

    const nulContent = await request(app)
      .post('/api/notes')
      .set('Cookie', cookie)
      .send({
        title: 'Bad content',
        content: {
          type: 'doc',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'a\u0000b' }] }],
        },
      });
    expect(nulContent.status).to.equal(400);
    expect(nulContent.body.error.code).to.equal('VALIDATION_ERROR');

    const loneSurrogate = await request(app)
      .post('/api/notes')
      .set('Cookie', cookie)
      .send({
        title: 'Bad surrogate',
        content: {
          type: 'doc',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: '\uD800' }] }],
        },
      });
    expect(loneSurrogate.status).to.equal(400);
    expect(loneSurrogate.body.error.code).to.equal('VALIDATION_ERROR');
  });

  it('rejects invalid note IDs', async () => {
    const cookie = makeAuthCookie(1);

    for (const id of ['abc', '0', '-5']) {
      const response = await request(app).get(`/api/notes/${id}`).set('Cookie', cookie);

      expect(response.status).to.equal(400);
      expect(response.body.error.code).to.equal('INVALID_NOTE_ID');
    }
  });

  it('allows the owner to list, read, update, and delete a note', async () => {
    const cookie = makeAuthCookie(1);

    const created = await request(app)
      .post('/api/notes')
      .set('Cookie', cookie)
      .send({ title: 'Original', content: SAMPLE_DOC });
    const noteId = created.body.data.id;

    const list = await request(app).get('/api/notes').set('Cookie', cookie);
    expect(list.status).to.equal(200);
    expect(list.body.data).to.have.lengthOf(1);
    expect(list.body.data[0].title).to.equal('Original');

    const single = await request(app).get(`/api/notes/${noteId}`).set('Cookie', cookie);
    expect(single.status).to.equal(200);
    expect(single.body.data.id).to.equal(noteId);

    const emptyPatch = await request(app)
      .patch(`/api/notes/${noteId}`)
      .set('Cookie', cookie)
      .send({});
    expect(emptyPatch.status).to.equal(400);
    expect(emptyPatch.body.error.code).to.equal('VALIDATION_ERROR');

    const updated = await request(app)
      .patch(`/api/notes/${noteId}`)
      .set('Cookie', cookie)
      .send({ title: 'Updated title' });
    expect(updated.status).to.equal(200);
    expect(updated.body.data.title).to.equal('Updated title');
    expect(updated.body.data.content).to.deep.equal(SAMPLE_DOC);

    const deleted = await request(app).delete(`/api/notes/${noteId}`).set('Cookie', cookie);
    expect(deleted.status).to.equal(200);

    const afterDelete = await request(app).get(`/api/notes/${noteId}`).set('Cookie', cookie);
    expect(afterDelete.status).to.equal(404);
    expect(afterDelete.body.error.code).to.equal('NOTE_NOT_FOUND');
  });

  it('prevents user B from viewing, editing, or deleting user A notes', async () => {
    const userACookie = makeAuthCookie(1);
    const userBCookie = makeAuthCookie(2);

    const created = await request(app)
      .post('/api/notes')
      .set('Cookie', userACookie)
      .send({ title: 'Private note', content: SAMPLE_DOC });
    const noteId = created.body.data.id;

    const listB = await request(app).get('/api/notes').set('Cookie', userBCookie);
    expect(listB.status).to.equal(200);
    expect(listB.body.data).to.deep.equal([]);

    const getB = await request(app).get(`/api/notes/${noteId}`).set('Cookie', userBCookie);
    expect(getB.status).to.equal(404);
    expect(getB.body.error.code).to.equal('NOTE_NOT_FOUND');

    const patchB = await request(app)
      .patch(`/api/notes/${noteId}`)
      .set('Cookie', userBCookie)
      .send({ title: 'Hacked', user_id: 1 });
    expect(patchB.status).to.equal(404);
    expect(patchB.body.error.code).to.equal('NOTE_NOT_FOUND');

    const deleteB = await request(app).delete(`/api/notes/${noteId}`).set('Cookie', userBCookie);
    expect(deleteB.status).to.equal(404);
    expect(deleteB.body.error.code).to.equal('NOTE_NOT_FOUND');

    const checkA = await request(app).get(`/api/notes/${noteId}`).set('Cookie', userACookie);
    expect(checkA.status).to.equal(200);
    expect(checkA.body.data.title).to.equal('Private note');
    expect(checkA.body.data.content).to.deep.equal(SAMPLE_DOC);
  });
});
