import { Router } from 'express';
import { body, param, query } from 'express-validator';
import {
  createGiocatore,
  deleteGiocatore,
  getGiocatoriAsta,
  updateClassificato,
  updateIndexRuolo,
  updateNote,
  updateSquadra,
} from '../controllers/giocatoriController.js';
import { validate } from '../middlewares/validate.js';
import { regolaNome, regolaTestoObbligatorio } from './regole.js';

const regolaIdAsta = () =>
  param('astaId', "L'id dell'asta deve essere un intero maggiore di 0").isInt({ min: 1 }).toInt();

const regolaIdGiocatore = () =>
  param('id', "L'id del giocatore deve essere un intero maggiore di 0").isInt({ min: 1 }).toInt();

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

router.delete('/:id', regolaIdGiocatore(), validate, deleteGiocatore);

export default router;
