import { Router } from 'express';
import { body, param, query } from 'express-validator';
import type { ValidationChain } from 'express-validator';
import {
  createGiocatore,
  getGiocatoriAsta,
  updateClassificato,
  updateIndexRuolo,
  updateNote,
  updateSquadra,
} from '../controllers/giocatoriController.js';
import { validate } from '../middlewares/validate.js';

const regolaIdAsta = () =>
  param('astaId', "L'id dell'asta deve essere un intero maggiore di 0").isInt({ min: 1 }).toInt();

const regolaIdGiocatore = () =>
  param('id', "L'id del giocatore deve essere un intero maggiore di 0").isInt({ min: 1 }).toInt();

const regolaTestoObbligatorio = (catena: ValidationChain, etichetta: string, max: number, femminile = false) =>
  catena
    .isString()
    .withMessage(`${etichetta} deve essere un testo`)
    .bail()
    .trim()
    .notEmpty()
    .withMessage(`${etichetta} è ${femminile ? 'obbligatoria' : 'obbligatorio'}`)
    .isLength({ max })
    .withMessage(`${etichetta} può avere al massimo ${max} caratteri`);

const regolaNome = () => regolaTestoObbligatorio(body('nome'), 'Il nome', 100);
const regolaSquadra = () => regolaTestoObbligatorio(body('squadra'), 'La squadra', 100, true);
const regolaRuolo = () => regolaTestoObbligatorio(body('ruolo'), 'Il ruolo', 20);

const regolaRuoloMantra = () =>
  body('ruoloMantra')
    .isString()
    .withMessage('Il ruolo mantra deve essere un testo')
    .bail()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Il ruolo mantra può avere al massimo 50 caratteri');

const regolaNote = () =>
  body('note')
    .isString()
    .withMessage('Le note devono essere un testo')
    .bail()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Le note possono avere al massimo 1000 caratteri');

const regolaIndexRuolo = () =>
  body('indexRuolo', 'La posizione deve essere un intero maggiore di 0').not().isArray().bail().isInt({ min: 1 }).toInt();

export const giocatoriAstaRouter = Router({ mergeParams: true });

giocatoriAstaRouter.get(
  '/',
  regolaIdAsta(),
  regolaTestoObbligatorio(query('ruolo'), 'Il ruolo', 20),
  validate,
  getGiocatoriAsta,
);

giocatoriAstaRouter.post(
  '/',
  regolaIdAsta(),
  regolaNome(),
  regolaSquadra(),
  regolaRuolo(),
  regolaRuoloMantra(),
  body('note').default(''),
  regolaNote(),
  validate,
  createGiocatore,
);

const router = Router();

router.put('/:id/index-ruolo', regolaIdGiocatore(), regolaIndexRuolo(), validate, updateIndexRuolo);

router.put(
  '/:id/classificato',
  regolaIdGiocatore(),
  body('classificato', 'classificato deve essere true o false').custom((v) => typeof v === 'boolean'),
  validate,
  updateClassificato,
);

router.put('/:id/note', regolaIdGiocatore(), regolaNote(), validate, updateNote);

router.put('/:id/squadra', regolaIdGiocatore(), regolaSquadra(), validate, updateSquadra);

export default router;
