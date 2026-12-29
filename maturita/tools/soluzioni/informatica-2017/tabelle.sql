CREATE TABLE autista (
  id_autista INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL,
  cognome VARCHAR(50) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  num_patente VARCHAR(20) NOT NULL UNIQUE,
  scadenza_patente DATE NOT NULL,
  foto VARCHAR(255) NOT NULL,
  auto_modello VARCHAR(50) NOT NULL,
  auto_targa VARCHAR(10) NOT NULL
);
CREATE TABLE passeggero (
  id_passeggero INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL,
  cognome VARCHAR(50) NOT NULL,
  documento VARCHAR(20) NOT NULL UNIQUE,
  telefono VARCHAR(20) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);
CREATE TABLE viaggio (
  id_viaggio INT AUTO_INCREMENT PRIMARY KEY,
  id_autista INT NOT NULL,
  citta_partenza VARCHAR(60) NOT NULL,
  citta_destinazione VARCHAR(60) NOT NULL,
  data_partenza DATE NOT NULL,
  ora_partenza TIME NOT NULL,
  durata_minuti INT NOT NULL CHECK (durata_minuti > 0),
  contributo DECIMAL(6,2) NOT NULL CHECK (contributo >= 0),
  soste VARCHAR(255),
  bagagli BOOLEAN NOT NULL DEFAULT FALSE,
  animali BOOLEAN NOT NULL DEFAULT FALSE,
  prenotazioni_chiuse BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (id_autista) REFERENCES autista(id_autista)
);
CREATE TABLE prenotazione (
  id_prenotazione INT AUTO_INCREMENT PRIMARY KEY,
  id_viaggio INT NOT NULL,
  id_passeggero INT NOT NULL,
  stato VARCHAR(10) NOT NULL DEFAULT 'in attesa'
    CHECK (stato IN ('in attesa', 'accettata', 'rifiutata')),
  data_prenotazione DATE NOT NULL,
  UNIQUE (id_viaggio, id_passeggero),
  FOREIGN KEY (id_viaggio) REFERENCES viaggio(id_viaggio),
  FOREIGN KEY (id_passeggero)
    REFERENCES passeggero(id_passeggero)
);
CREATE TABLE feedback (
  id_prenotazione INT NOT NULL,
  destinatario VARCHAR(10) NOT NULL
    CHECK (destinatario IN ('autista', 'passeggero')),
  voto INT NOT NULL CHECK (voto BETWEEN 1 AND 5),
  giudizio VARCHAR(500) NOT NULL,
  PRIMARY KEY (id_prenotazione, destinatario),
  FOREIGN KEY (id_prenotazione)
    REFERENCES prenotazione(id_prenotazione)
);
