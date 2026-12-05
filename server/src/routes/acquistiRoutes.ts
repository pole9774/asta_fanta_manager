import { Router } from 'express';
import { body, oneOf, param } from 'express-validator';
import {
  createAcquisto,
  deleteAcquisto,
  getAcquistiAsta,
  updateAcquisto,
} from '../controllers/acquistiController.js';
import { validate } from '../middlewares/validate.js';
import { regolaIntero } from './regole.js';

const regolaIdAsta = () =>
  param('astaId', "L'id dell'asta deve essere un intero maggiore di 0").isInt({ min: 1 }).toInt();

const regolaIdAcquisto = () =>
  param('id', "L'id dell'acquisto deve essere un intero maggiore di 0").isInt({ min: 1 }).toInt();

const regolaGiocatoreId = () => regolaIntero('giocatoreId', "L'id del giocatore", 1);
const regolaFantallenatoreId = () => regolaIntero('fantallenatoreId', "L'id del fantallenatore", 1);
const regolaCrediti = () => regolaIntero('crediti', 'Il numero di crediti', 1);

export const acquistiAstaRouter = Router({ mergeParams: true });

acquistiAstaRouter.get('/', regolaIdAsta(), validate, getAcquistiAsta);

acquistiAstaRouter.post(
  '/',
  regolaIdAsta(),
  regolaGiocatoreId(),
  regolaFantallenatoreId(),
  regolaCrediti(),
  validate,
  createAcquisto,
);

const router = Router();

router.patch(
  '/:id',
  regolaIdAcquisto(),
  regolaFantallenatoreId().optional(),
  regolaCrediti().optional(),
  oneOf([body('fantallenatoreId').exists(), body('crediti').exists()], {
    message: 'Indicare almeno un campo da modificare: fantallenatoreId o crediti',
  }),
  validate,
  updateAcquisto,
);

router.delete('/:id', regolaIdAcquisto(), validate, deleteAcquisto);

export default router;
