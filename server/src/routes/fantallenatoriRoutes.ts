import { Router } from 'express';
import { body, oneOf, param } from 'express-validator';
import {
  createFantallenatore,
  deleteFantallenatore,
  getFantallenatoriAsta,
  updateFantallenatore,
} from '../controllers/fantallenatoriController.js';
import { validate } from '../middlewares/validate.js';
import { regolaIntero, regolaNome } from './regole.js';

const regolaIdAsta = () =>
  param('astaId', "L'id dell'asta deve essere un intero maggiore di 0").isInt({ min: 1 }).toInt();

const regolaIdFantallenatore = () =>
  param('id', "L'id del fantallenatore deve essere un intero maggiore di 0").isInt({ min: 1 }).toInt();

const POSTI: [campo: string, etichetta: string][] = [
  ['classicP', 'Il numero di portieri classic'],
  ['classicD', 'Il numero di difensori classic'],
  ['classicC', 'Il numero di centrocampisti classic'],
  ['classicA', 'Il numero di attaccanti classic'],
  ['mantraPMin', 'Il minimo di portieri mantra'],
  ['mantraPMax', 'Il massimo di portieri mantra'],
  ['mantraMovMin', 'Il minimo di giocatori di movimento mantra'],
  ['mantraMovMax', 'Il massimo di giocatori di movimento mantra'],
];

const CAMPI = ['nome', 'maxCrediti', ...POSTI.map(([campo]) => campo)];

const regoleDati = () => [
  regolaNome(),
  regolaIntero('maxCrediti', 'Il numero massimo di crediti', 1),
  ...POSTI.map(([campo, etichetta]) => regolaIntero(campo, etichetta, 0)),
];

export const fantallenatoriAstaRouter = Router({ mergeParams: true });

fantallenatoriAstaRouter.get('/', regolaIdAsta(), validate, getFantallenatoriAsta);

fantallenatoriAstaRouter.post('/', regolaIdAsta(), ...regoleDati(), validate, createFantallenatore);

const router = Router();

router.patch(
  '/:id',
  regolaIdFantallenatore(),
  ...regoleDati().map((regola) => regola.optional()),
  oneOf(
    CAMPI.map((campo) => body(campo).exists()),
    { message: `Indicare almeno un campo da modificare: ${CAMPI.join(', ')}` },
  ),
  validate,
  updateFantallenatore,
);

router.delete('/:id', regolaIdFantallenatore(), validate, deleteFantallenatore);

export default router;
