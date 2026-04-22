const favoriteService = require('../services/favoriteService');

async function add(req, res, next) {
  try {
    const fav = await favoriteService.addFavorite(parseInt(req.params.id), req.user.id);
    res.status(201).json(fav);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await favoriteService.removeFavorite(parseInt(req.params.id), req.user.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const favorites = await favoriteService.listFavorites(req.user.id);
    res.json(favorites);
  } catch (err) {
    next(err);
  }
}

module.exports = { add, remove, list };
