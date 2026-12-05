import { body } from 'express-validator';
import type { ValidationChain } from 'express-validator';

export const regolaTestoObbligatorio = (catena: ValidationChain, etichetta: string, max: number, femminile = false) =>
  catena
    .isString()
    .withMessage(`${etichetta} deve essere un testo`)
    .bail()
    .trim()
    .notEmpty()
    .withMessage(`${etichetta} è ${femminile ? 'obbligatoria' : 'obbligatorio'}`)
    .isLength({ max })
    .withMessage(`${etichetta} può avere al massimo ${max} caratteri`);

export const regolaNome = () => regolaTestoObbligatorio(body('nome'), 'Il nome', 100);

export const regolaIntero = (campo: string, etichetta: string, min: number) =>
  body(campo, `${etichetta} deve essere un intero maggiore o uguale a ${min}`)
    .not()
    .isArray()
    .bail()
    .isInt({ min })
    .toInt();
