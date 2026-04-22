const pool = require('../config/database');

async function listBands({ status = 'aprovado', page = 1, limit = 12, city, state } = {}) {
  const offset = (page - 1) * limit;
  const conditions = ['b.status = $1'];
  const params = [status];
  let i = 2;

  if (city) { conditions.push(`b.city ILIKE $${i++}`); params.push(`%${city}%`); }
  if (state) { conditions.push(`b.state = $${i++}`); params.push(state); }

  const where = conditions.join(' AND ');
  const countRes = await pool.query(`SELECT COUNT(*) FROM bands b WHERE ${where}`, params);
  const total = parseInt(countRes.rows[0].count);

  params.push(limit, offset);
  const result = await pool.query(
    `SELECT b.*, u.name AS owner_name
     FROM bands b JOIN users u ON u.id = b.owner_id
     WHERE ${where}
     ORDER BY b.stage_name ASC
     LIMIT $${i} OFFSET $${i + 1}`,
    params
  );
  return { bands: result.rows, total, page: Number(page), limit: Number(limit) };
}

async function getBand(id, userId = null, userRole = null) {
  const result = await pool.query(
    `SELECT b.*, u.name AS owner_name FROM bands b JOIN users u ON u.id = b.owner_id WHERE b.id = $1`,
    [id]
  );
  if (result.rows.length === 0) throw { status: 404, message: 'Banda não encontrada.' };
  const band = result.rows[0];
  if (band.status !== 'aprovado' && userRole !== 'admin' && band.owner_id !== userId) {
    throw { status: 403, message: 'Banda não disponível.' };
  }
  return band;
}

async function createBand(data, userId) {
  const { stage_name, description, city, state, whatsapp, instagram, photo_url } = data;
  const result = await pool.query(
    `INSERT INTO bands (owner_id, stage_name, description, city, state, whatsapp, instagram, photo_url, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'pendente') RETURNING *`,
    [userId, stage_name, description, city, state, whatsapp || null, instagram || null, photo_url || null]
  );
  return result.rows[0];
}

async function updateBand(id, data, userId, userRole) {
  const current = await pool.query('SELECT * FROM bands WHERE id = $1', [id]);
  if (current.rows.length === 0) throw { status: 404, message: 'Banda não encontrada.' };
  const band = current.rows[0];
  if (band.owner_id !== userId && userRole !== 'admin') throw { status: 403, message: 'Sem permissão.' };

  const { stage_name, description, city, state, whatsapp, instagram, photo_url } = data;
  const result = await pool.query(
    `UPDATE bands SET stage_name=$1, description=$2, city=$3, state=$4, whatsapp=$5, instagram=$6,
     photo_url=COALESCE($7, photo_url)
     WHERE id=$8 RETURNING *`,
    [stage_name, description, city, state, whatsapp || null, instagram || null, photo_url || null, id]
  );
  return result.rows[0];
}

async function updateBandStatus(id, status, userRole) {
  if (userRole !== 'admin') throw { status: 403, message: 'Apenas admins podem alterar o status.' };
  const valid = ['pendente', 'aprovado', 'reprovado', 'oculto'];
  if (!valid.includes(status)) throw { status: 400, message: 'Status inválido.' };
  const result = await pool.query('UPDATE bands SET status=$1 WHERE id=$2 RETURNING *', [status, id]);
  if (result.rows.length === 0) throw { status: 404, message: 'Banda não encontrada.' };
  return result.rows[0];
}

module.exports = { listBands, getBand, createBand, updateBand, updateBandStatus };
