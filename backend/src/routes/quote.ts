import { Router } from 'express';
import * as quoteController from '../controllers/quote';

const router = Router();

router.get('/', quoteController.list);
router.post('/', quoteController.create);
router.get('/:id', quoteController.get);
router.put('/:id', quoteController.update);
router.delete('/:id', quoteController.remove);
router.post('/:id/generate', quoteController.generateAiContent);
router.post('/:id/export-pdf', quoteController.exportPdf);
router.post('/:id/generate-email', quoteController.generateEmail);
router.post('/:id/duplicate', quoteController.duplicate);

export default router;
