-- Rede Social de Motociclistas - Migration inicial

CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(150) NOT NULL,
  email       VARCHAR(255) NOT NULL UNIQUE,
  phone       VARCHAR(20),
  password_hash TEXT,
  auth_provider VARCHAR(20) NOT NULL DEFAULT 'local',
  google_id   VARCHAR(100),
  city        VARCHAR(100),
  state       VARCHAR(50),
  profile_type VARCHAR(50) DEFAULT 'motociclista',
  avatar_url  TEXT,
  bio         TEXT,
  role        VARCHAR(20) NOT NULL DEFAULT 'user',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  description TEXT,
  start_date  TIMESTAMPTZ NOT NULL,
  end_date    TIMESTAMPTZ,
  city        VARCHAR(100),
  state       VARCHAR(50),
  place_name  VARCHAR(200),
  cover_url   TEXT,
  category    VARCHAR(100) DEFAULT 'geral',
  status      VARCHAR(20) NOT NULL DEFAULT 'pendente',
  created_by  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bands (
  id          SERIAL PRIMARY KEY,
  owner_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stage_name  VARCHAR(150) NOT NULL,
  description TEXT,
  city        VARCHAR(100),
  state       VARCHAR(50),
  whatsapp    VARCHAR(30),
  instagram   VARCHAR(100),
  photo_url   TEXT,
  status      VARCHAR(20) NOT NULL DEFAULT 'pendente',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS favorites (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id    INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, event_id)
);

CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_start_date ON events(start_date);
CREATE INDEX IF NOT EXISTS idx_bands_status ON bands(status);
CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);
