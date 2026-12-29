CREATE TABLE membro (
  id_membro INT AUTO_INCREMENT PRIMARY KEY,
  nickname VARCHAR(30) NOT NULL UNIQUE,
  nome VARCHAR(50) NOT NULL,
  cognome VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  provincia VARCHAR(40) NOT NULL
);
CREATE TABLE categoria (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(40) NOT NULL UNIQUE
);
CREATE TABLE evento (
  id_evento INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(100) NOT NULL,
  data_evento DATE NOT NULL,
  luogo VARCHAR(100) NOT NULL,
  provincia VARCHAR(40) NOT NULL,
  id_categoria INT NOT NULL,
  id_membro INT NOT NULL,
  FOREIGN KEY (id_categoria) REFERENCES categoria(id_categoria),
  FOREIGN KEY (id_membro) REFERENCES membro(id_membro)
);
CREATE TABLE interesse (
  id_membro INT NOT NULL,
  id_categoria INT NOT NULL,
  PRIMARY KEY (id_membro, id_categoria),
  FOREIGN KEY (id_membro) REFERENCES membro(id_membro),
  FOREIGN KEY (id_categoria) REFERENCES categoria(id_categoria)
);
CREATE TABLE artista (
  id_artista INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);
CREATE TABLE partecipazione (
  id_evento INT NOT NULL,
  id_artista INT NOT NULL,
  PRIMARY KEY (id_evento, id_artista),
  FOREIGN KEY (id_evento) REFERENCES evento(id_evento),
  FOREIGN KEY (id_artista) REFERENCES artista(id_artista)
);
CREATE TABLE post (
  id_membro INT NOT NULL,
  id_evento INT NOT NULL,
  voto INT NOT NULL CHECK (voto BETWEEN 1 AND 5),
  commento VARCHAR(1000) NOT NULL,
  data_post DATE NOT NULL,
  PRIMARY KEY (id_membro, id_evento),
  FOREIGN KEY (id_membro) REFERENCES membro(id_membro),
  FOREIGN KEY (id_evento) REFERENCES evento(id_evento)
);
