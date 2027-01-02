import { Router } from 'express';
import noteController from '../controllers/noteController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import validate from '../middlewares/validate.js';
import { createNoteSchema, updateNoteSchema } from '../validators/noteValidator.js';

const router = Router();

router.use(authMiddleware);

router.post('/', validate(createNoteSchema), noteController.createNote);
router.get('/', noteController.getNotes);
router.get('/:id', noteController.getNoteById);
router.patch('/:id', validate(updateNoteSchema), noteController.updateNote);
router.delete('/:id', noteController.deleteNote);

export default router;
