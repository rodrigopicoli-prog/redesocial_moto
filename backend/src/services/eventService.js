const pool = require('../config/database');

async function listEvents({ status = 'aprovado', page = 1, limit = 12, city, state, category } = {}) {
  const offset = (page - 1) * limit;
  const conditions = ['e.status = $1'];
  const params = [status];
  let i = 2;

  if (city) { conditions.push(`e.city ILIKE $${i++}`); params.push(`%${city}%`); }
  if (state) { conditions.push(`e.state = $${i++}`); params.push(state); }
  if (category) { conditions.push(`e.category = $${i++}`); params.push(category); }

  const where = conditions.join(' AND ');
  const countRes = await pool.query(`SELECT COUNT(*) FROM events e WHERE ${where}`, params);
  const total = parseInt(countRes.rows[0].count);

  params.push(limit, offset);
  const result = await pool.query(
    `SELECT e.*, u.name AS author_name
     FROM events e
     JOIN users u ON u.id = e.created_by
     WHERE ${where}
     ORDER BY e.start_date ASC
     LIMIT $${i} OFFSET $${i + 1}`,
    params
  );

  return { events: result.rows, total, page: Number(page), limit: Number(limit) };
}

async function getEvent(id, userId = null, userRole = null) {
  const result = await pool.query(
    `SELECT e.*, u.name AS author_name
     FROM events e JOIN users u ON u.id = e.created_by
     WHERE e.id = $1`,
    [id]
  );
  if (result.rows.length === 0) throw { status: 404, message: 'Evento não encontrado.' };
  const event = result.rows[0];

  if (event.status !== 'aprovado' && userRole !== 'admin' && event.created_by !== userId) {
    throw { status: 403, message: 'Evento não disponível.' };
  }
  return event;
}

async function createEvent(data, userId) {
  const { title, description, start_date, end_date, city, state, place_name, category, cover_url } = data;
  const result = await pool.query(
    `INSERT INTO events (title, description, start_date, end_date, city, state, place_name, category, cover_url, created_by, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pendente') RETURNING *`,
    [title, description, start_date, end_date || null, city, state, place_name, category || 'geral', cover_url || null, userId]
  );
  return result.rows[0];
}

async function updateEvent(id, data, userId, userRole) {
  const current = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
  if (current.rows.length === 0) throw { status: 404, message: 'Evento não encontrado.' };
  const ev = current.rows[0];
  if (ev.created_by !== userId && userRole !== 'admin') throw { status: 403, message: 'Sem permissão.' };

  const { title, description, start_date, end_date, city, state, place_name, category, cover_url } = data;
  const result = await pool.query(
    `UPDATE events SET title=$1, description=$2, start_date=$3, end_date=$4, city=$5, state=$6,
     place_name=$7, category=$8, cover_url=COALESCE($9, cover_url)
     WHERE id=$10 RETURNING *`,
    [title, description, start_date, end_date || null, city, state, place_name, category, cover_url || null, id]
  );
  return result.rows[0];
}

async function updateStatus(id, status, userRole) {
  if (userRole !== 'admin') throw { status: 403, message: 'Apenas admins podem alterar o status.' };
  const valid = ['pendente', 'aprovado', 'reprovado', 'oculto'];
  if (!valid.includes(status)) throw { status: 400, message: 'Status inválido.' };
  const result = await pool.query('UPDATE events SET status=$1 WHERE id=$2 RETURNING *', [status, id]);
  if (result.rows.length === 0) throw { status: 404, message: 'Evento não encontrado.' };
  return result.rows[0];
}

async function listMyEvents(userId) {
  const result = await pool.query(
    'SELECT * FROM events WHERE created_by = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
}

module.exports = { listEvents, getEvent, createEvent, updateEvent, updateStatus, listMyEvents };
