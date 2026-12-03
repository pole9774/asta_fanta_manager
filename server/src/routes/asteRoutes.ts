import { Router } from 'express';
import { body } from 'express-validator';
import { createAsta, getAllAste } from '../controllers/asteController.js';
import { validate } from '../middlewares/validate.js';

const router = Router();

router.get('/', getAllAste);

router.post(
  '/',
  body('nome')
    .isString()
    .withMessage('Il nome deve essere un testo')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Il nome è obbligatorio')
    .isLength({ max: 100 })
    .withMessage('Il nome può avere al massimo 100 caratteri'),
  body('tipo', "Il tipo deve essere 'classic' o 'mantra'")
    .isString()
    .bail()
    .isIn(['classic', 'mantra']),
  body('nFantallenatori', 'Il numero di fantallenatori deve essere un intero maggiore di 0')
    .not()
    .isArray()
    .bail()
    .isInt({ min: 1 })
    .toInt(),
  validate,
  createAsta,
);

export default router;
