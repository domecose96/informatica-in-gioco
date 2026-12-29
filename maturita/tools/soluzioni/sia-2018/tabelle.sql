CREATE TABLE onlus (
  id_onlus INT AUTO_INCREMENT PRIMARY KEY,
  denominazione VARCHAR(100) NOT NULL,
  codice_fiscale VARCHAR(16) NOT NULL UNIQUE,
  indirizzo VARCHAR(150) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  iban VARCHAR(34) NOT NULL,
  password_hash VARCHAR(255) NOT NULL
);
CREATE TABLE progetto (
  id_progetto INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(100) NOT NULL,
  obiettivi TEXT NOT NULL,
  beneficiari VARCHAR(255) NOT NULL,
  video VARCHAR(255) NOT NULL,
  importo_richiesto DECIMAL(10,2) NOT NULL
    CHECK (importo_richiesto > 0),
  data_scadenza DATE NOT NULL,
  soglia_minima DECIMAL(8,2) NOT NULL CHECK (soglia_minima > 0),
  ricompensa VARCHAR(200),
  id_onlus INT NOT NULL,
  FOREIGN KEY (id_onlus) REFERENCES onlus(id_onlus)
);
CREATE TABLE ambito (
  id_ambito INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(40) NOT NULL UNIQUE
);
CREATE TABLE appartenenza (
  id_progetto INT NOT NULL,
  id_ambito INT NOT NULL,
  PRIMARY KEY (id_progetto, id_ambito),
  FOREIGN KEY (id_progetto) REFERENCES progetto(id_progetto),
  FOREIGN KEY (id_ambito) REFERENCES ambito(id_ambito)
);
CREATE TABLE donatore (
  id_donatore INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL,
  cognome VARCHAR(50) NOT NULL,
  codice_fiscale CHAR(16) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);
CREATE TABLE donazione (
  id_donazione INT AUTO_INCREMENT PRIMARY KEY,
  importo DECIMAL(8,2) NOT NULL CHECK (importo > 0),
  modalita VARCHAR(30) NOT NULL,
  data_pagamento DATE NOT NULL,
  data_restituzione DATE,
  id_progetto INT NOT NULL,
  id_donatore INT NOT NULL,
  FOREIGN KEY (id_progetto) REFERENCES progetto(id_progetto),
  FOREIGN KEY (id_donatore) REFERENCES donatore(id_donatore)
);
