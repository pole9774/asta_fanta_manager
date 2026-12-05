import { Router } from 'express';
import { body, oneOf, param } from 'express-validator';
import { createAsta, deleteAsta, getAllAste, getAsta, updateAsta } from '../controllers/asteController.js';
import { validate } from '../middlewares/validate.js';
import { regolaNome } from './regole.js';

const regolaIdAsta = () =>
  param('id', "L'id dell'asta deve essere un intero maggiore di 0").isInt({ min: 1 }).toInt();

const regolaTipo = () =>
  body('tipo', "Il tipo deve essere 'classic' o 'mantra'").isString().bail().isIn(['classic', 'mantra']);

const regolaNFantallenatori = () =>
  body('nFantallenatori', 'Il numero di fantallenatori deve essere un intero maggiore di 0')
    .not()
    .isArray()
    .bail()
    .isInt({ min: 1 })
    .toInt();

const router = Router();

router.get('/', getAllAste);

router.get('/:id', regolaIdAsta(), validate, getAsta);

router.post('/', regolaNome(), regolaTipo(), regolaNFantallenatori(), validate, createAsta);

router.patch(
  '/:id',
  regolaIdAsta(),
  regolaNome().optional(),
  regolaNFantallenatori().optional(),
  body('tipo').not().exists().withMessage('Il tipo non è modificabile'),
  oneOf([body('nome').exists(), body('nFantallenatori').exists()], {
    message: 'Indicare almeno un campo da modificare: nome o nFantallenatori',
  }),
  validate,
  updateAsta,
);

router.delete('/:id', regolaIdAsta(), validate, deleteAsta);

export default router;
