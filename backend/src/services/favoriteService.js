const pool = require('../config/database');

async function addFavorite(eventId, userId) {
  const ev = await pool.query('SELECT id FROM events WHERE id=$1 AND status=$2', [eventId, 'aprovado']);
  if (ev.rows.length === 0) throw { status: 404, message: 'Evento não encontrado.' };

  try {
    const result = await pool.query(
      'INSERT INTO favorites (user_id, event_id) VALUES ($1,$2) RETURNING *',
      [userId, eventId]
    );
    return result.rows[0];
  } catch (err) {
    if (err.code === '23505') throw { status: 409, message: 'Evento já está nos favoritos.' };
    throw err;
  }
}

async function removeFavorite(eventId, userId) {
  const result = await pool.query(
    'DELETE FROM favorites WHERE user_id=$1 AND event_id=$2 RETURNING id',
    [userId, eventId]
  );
  if (result.rows.length === 0) throw { status: 404, message: 'Favorito não encontrado.' };
  return { removed: true };
}

async function listFavorites(userId) {
  const result = await pool.query(
    `SELECT e.*, f.created_at AS favorited_at
     FROM favorites f
     JOIN events e ON e.id = f.event_id
     WHERE f.user_id = $1
     ORDER BY f.created_at DESC`,
    [userId]
  );
  return result.rows;
}

module.exports = { addFavorite, removeFavorite, listFavorites };
