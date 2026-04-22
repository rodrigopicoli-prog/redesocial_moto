const { body, validationResult } = require('express-validator');
const bandService = require('../services/bandService');

const validateBand = [
  body('stage_name').trim().notEmpty().withMessage('Nome artístico é obrigatório.'),
  body('city').trim().notEmpty().withMessage('Cidade é obrigatória.'),
  body('state').trim().notEmpty().withMessage('Estado é obrigatório.'),
];

async function list(req, res, next) {
  try {
    const isAdmin = req.user?.role === 'admin';
    const status = isAdmin && req.query.status ? req.query.status : 'aprovado';
    const result = await bandService.listBands({ ...req.query, status });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function get(req, res, next) {
  try {
    const band = await bandService.getBand(
      parseInt(req.params.id),
      req.user?.id,
      req.user?.role
    );
    res.json(band);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
  try {
    const photo_url = req.file ? `/uploads/${req.file.filename}` : null;
    const band = await bandService.createBand({ ...req.body, photo_url }, req.user.id);
    res.status(201).json(band);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
  try {
    const photo_url = req.file ? `/uploads/${req.file.filename}` : null;
    const band = await bandService.updateBand(
      parseInt(req.params.id),
      { ...req.body, photo_url },
      req.user.id,
      req.user.role
    );
    res.json(band);
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const band = await bandService.updateBandStatus(
      parseInt(req.params.id),
      req.body.status,
      req.user.role
    );
    res.json(band);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, get, create, update, updateStatus, validateBand };
