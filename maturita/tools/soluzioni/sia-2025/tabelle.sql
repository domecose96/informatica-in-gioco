CREATE TABLE utente (
  id_utente INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL,
  cognome VARCHAR(50) NOT NULL,
  data_nascita DATE,
  nazionalita VARCHAR(40) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255),
  scadenza_contratto DATE NOT NULL
);
CREATE TABLE artista (
  id_artista INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL,
  biografia TEXT,
  nazionalita VARCHAR(40) NOT NULL
);
CREATE TABLE genere (
  id_genere INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(40) NOT NULL UNIQUE
);
CREATE TABLE album (
  id_album INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(100) NOT NULL,
  copertina VARCHAR(255),
  data_pubblicazione DATE NOT NULL,
  id_artista INT NOT NULL,
  FOREIGN KEY (id_artista) REFERENCES artista(id_artista)
);
CREATE TABLE brano (
  id_brano INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(100) NOT NULL,
  durata INT NOT NULL CHECK (durata > 0),
  data_pubblicazione DATE NOT NULL,
  url_audio VARCHAR(255) NOT NULL,
  id_artista INT NOT NULL,
  id_genere INT NOT NULL,
  id_album INT,
  FOREIGN KEY (id_artista) REFERENCES artista(id_artista),
  FOREIGN KEY (id_genere) REFERENCES genere(id_genere),
  FOREIGN KEY (id_album) REFERENCES album(id_album)
);
CREATE TABLE playlist (
  id_playlist INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(100) NOT NULL,
  data_creazione DATE NOT NULL,
  id_utente INT NOT NULL,
  FOREIGN KEY (id_utente) REFERENCES utente(id_utente)
);
CREATE TABLE contenuto (
  id_playlist INT NOT NULL,
  id_brano INT NOT NULL,
  PRIMARY KEY (id_playlist, id_brano),
  FOREIGN KEY (id_playlist) REFERENCES playlist(id_playlist),
  FOREIGN KEY (id_brano) REFERENCES brano(id_brano)
);
CREATE TABLE ascolto (
  id_ascolto INT AUTO_INCREMENT PRIMARY KEY,
  id_utente INT NOT NULL,
  id_brano INT NOT NULL,
  data_ora DATETIME NOT NULL,
  gradito BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (id_utente) REFERENCES utente(id_utente),
  FOREIGN KEY (id_brano) REFERENCES brano(id_brano)
);
