const { body, validationResult } = require('express-validator');
const eventService = require('../services/eventService');

const validateEvent = [
  body('title').trim().notEmpty().withMessage('Título é obrigatório.'),
  body('start_date').isISO8601().withMessage('Data de início inválida.'),
  body('city').trim().notEmpty().withMessage('Cidade é obrigatória.'),
  body('state').trim().notEmpty().withMessage('Estado é obrigatório.'),
];

async function list(req, res, next) {
  try {
    const isAdmin = req.user?.role === 'admin';
    const status = isAdmin && req.query.status ? req.query.status : 'aprovado';
    const result = await eventService.listEvents({ ...req.query, status });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function get(req, res, next) {
  try {
    const event = await eventService.getEvent(
      parseInt(req.params.id),
      req.user?.id,
      req.user?.role
    );
    res.json(event);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
  try {
    const cover_url = req.file ? `/uploads/${req.file.filename}` : null;
    const event = await eventService.createEvent({ ...req.body, cover_url }, req.user.id);
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
  try {
    const cover_url = req.file ? `/uploads/${req.file.filename}` : null;
    const event = await eventService.updateEvent(
      parseInt(req.params.id),
      { ...req.body, cover_url },
      req.user.id,
      req.user.role
    );
    res.json(event);
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const event = await eventService.updateStatus(
      parseInt(req.params.id),
      req.body.status,
      req.user.role
    );
    res.json(event);
  } catch (err) {
    next(err);
  }
}

async function myEvents(req, res, next) {
  try {
    const events = await eventService.listMyEvents(req.user.id);
    res.json(events);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, get, create, update, updateStatus, myEvents, validateEvent };
