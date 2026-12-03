DROP TABLE IF EXISTS Acquistati;
DROP TABLE IF EXISTS Giocatori;
DROP TABLE IF EXISTS Fantallenatori;
DROP TABLE IF EXISTS Aste;

CREATE TABLE Aste (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('classic', 'mantra')),
  n_fantallenatori INTEGER NOT NULL CHECK (n_fantallenatori > 0)
);

CREATE TABLE Giocatori (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asta_id INTEGER NOT NULL REFERENCES Aste (id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  squadra TEXT NOT NULL,
  ruolo TEXT NOT NULL,
  index_ruolo INTEGER,
  ruolo_mantra TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  acquistato INTEGER NOT NULL DEFAULT 0 CHECK (acquistato IN (0, 1))
);

CREATE TABLE Fantallenatori (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asta_id INTEGER NOT NULL REFERENCES Aste (id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  max_crediti INTEGER NOT NULL CHECK (max_crediti > 0),
  classic_p INTEGER NOT NULL CHECK (classic_p >= 0),
  classic_d INTEGER NOT NULL CHECK (classic_d >= 0),
  classic_c INTEGER NOT NULL CHECK (classic_c >= 0),
  classic_a INTEGER NOT NULL CHECK (classic_a >= 0),
  mantra_p_min INTEGER NOT NULL CHECK (mantra_p_min >= 0),
  mantra_p_max INTEGER NOT NULL,
  mantra_mov_min INTEGER NOT NULL CHECK (mantra_mov_min >= 0),
  mantra_mov_max INTEGER NOT NULL,
  UNIQUE (asta_id, nome),
  CHECK (mantra_p_min <= mantra_p_max),
  CHECK (mantra_mov_min <= mantra_mov_max)
);

CREATE TABLE Acquistati (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asta_id INTEGER NOT NULL REFERENCES Aste (id) ON DELETE CASCADE,
  giocatore_id INTEGER NOT NULL UNIQUE REFERENCES Giocatori (id) ON DELETE CASCADE,
  fantallenatore_id INTEGER NOT NULL REFERENCES Fantallenatori (id) ON DELETE CASCADE,
  crediti INTEGER NOT NULL CHECK (crediti > 0)
);
