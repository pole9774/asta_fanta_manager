import { Router } from 'express';
import { body, oneOf, param, query } from 'express-validator';
import {
  createGiocatore,
  deleteGiocatore,
  getGiocatoriAsta,
  importaGiocatori,
  importaNote,
  updateClassificato,
  updateGiocatore,
  updateIndexRuolo,
} from '../controllers/giocatoriController.js';
import { validate } from '../middlewares/validate.js';
import { regolaNome, regolaTestoObbligatorio } from './regole.js';

const regolaIdAsta = () =>
  param('astaId', "L'id dell'asta deve essere un intero maggiore di 0").isInt({ min: 1 }).toInt();

const regolaIdGiocatore = () =>
  param('id', "L'id del giocatore deve essere un intero maggiore di 0").isInt({ min: 1 }).toInt();

const regolaSquadra = () => regolaTestoObbligatorio(body('squadra'), 'La squadra', 100, true);
const regolaRuolo = () => regolaTestoObbligatorio(body('ruolo'), 'Il ruolo', 20);

const regolaRuoloMantra = () => regolaTestoObbligatorio(body('ruoloMantra'), 'Il ruolo mantra', 50);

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
  regolaRuolo().optional(),
  regolaRuoloMantra().optional(),
  body('note').default(''),
  regolaNote(),
  validate,
  createGiocatore,
);

const regolaTestoFacoltativo = (campo: string, etichetta: string, max: number) =>
  body(campo)
    .default('')
    .isString()
    .withMessage(`${etichetta} deve essere un testo`)
    .bail()
    .trim()
    .isLength({ max })
    .withMessage(`${etichetta} può avere al massimo ${max} caratteri`);

const MAX_IMPORTAZIONE = 5000;

giocatoriAstaRouter.post(
  '/importa',
  regolaIdAsta(),
  body('giocatori', `giocatori deve essere un elenco da 1 a ${MAX_IMPORTAZIONE} elementi`).isArray({
    min: 1,
    max: MAX_IMPORTAZIONE,
  }),
  regolaTestoObbligatorio(body('giocatori.*.nome'), 'Il nome', 100),
  regolaTestoObbligatorio(body('giocatori.*.squadra'), 'La squadra', 100, true),
  regolaTestoFacoltativo('giocatori.*.ruolo', 'Il ruolo', 20),
  regolaTestoFacoltativo('giocatori.*.ruoloMantra', 'Il ruolo mantra', 50),
  validate,
  importaGiocatori,
);

giocatoriAstaRouter.post(
  '/importa-note',
  regolaIdAsta(),
  body('note', `note deve essere un elenco da 1 a ${MAX_IMPORTAZIONE} elementi`).isArray({
    min: 1,
    max: MAX_IMPORTAZIONE,
  }),
  regolaTestoObbligatorio(body('note.*.nome'), 'Il nome', 100),
  regolaTestoObbligatorio(body('note.*.note'), 'La nota', 1000, true),
  validate,
  importaNote,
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

router.patch(
  '/:id',
  regolaIdGiocatore(),
  regolaSquadra().optional(),
  regolaNote().optional(),
  body('nome').not().exists().withMessage('Il nome non è modificabile'),
  body('ruolo').not().exists().withMessage('Il ruolo non è modificabile'),
  body('ruoloMantra').not().exists().withMessage('Il ruolo mantra non è modificabile'),
  body('indexRuolo').not().exists().withMessage('La posizione si cambia con PUT /api/giocatori/:id/index-ruolo'),
  oneOf([body('squadra').exists(), body('note').exists()], {
    message: 'Indicare almeno un campo da modificare: squadra o note',
  }),
  validate,
  updateGiocatore,
);

router.delete('/:id', regolaIdGiocatore(), validate, deleteGiocatore);

export default router;
