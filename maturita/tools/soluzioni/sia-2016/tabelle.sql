CREATE TABLE collegamento (
  id_collegamento INT AUTO_INCREMENT PRIMARY KEY,
  citta VARCHAR(50) NOT NULL,
  giorno_settimana VARCHAR(10) NOT NULL,
  ora_partenza TIME NOT NULL,
  ora_arrivo TIME NOT NULL,
  verso VARCHAR(7) NOT NULL CHECK (verso IN ('andata', 'ritorno'))
);
CREATE TABLE autobus (
  id_autobus INT AUTO_INCREMENT PRIMARY KEY,
  targa VARCHAR(10) NOT NULL UNIQUE,
  modello VARCHAR(50) NOT NULL,
  posti INT NOT NULL CHECK (posti > 0),
  comfort VARCHAR(20) NOT NULL,
  data_acquisto DATE,
  prossima_revisione DATE
);
CREATE TABLE personale (
  id_personale INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL,
  cognome VARCHAR(50) NOT NULL,
  codice_fiscale CHAR(16) UNIQUE,
  data_nascita DATE,
  telefono VARCHAR(20),
  ruolo VARCHAR(25) NOT NULL CHECK (ruolo IN
    ('autista principale', 'secondo autista', 'assistente di viaggio'))
);
CREATE TABLE ditta (
  id_ditta INT AUTO_INCREMENT PRIMARY KEY,
  ragione_sociale VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  email VARCHAR(100)
);
CREATE TABLE manutenzione (
  id_manutenzione INT AUTO_INCREMENT PRIMARY KEY,
  data DATE NOT NULL,
  descrizione VARCHAR(255) NOT NULL,
  costo DECIMAL(8,2),
  id_autobus INT NOT NULL,
  id_ditta INT NOT NULL,
  FOREIGN KEY (id_autobus) REFERENCES autobus(id_autobus),
  FOREIGN KEY (id_ditta) REFERENCES ditta(id_ditta)
);
CREATE TABLE viaggio (
  id_viaggio INT AUTO_INCREMENT PRIMARY KEY,
  id_collegamento INT NOT NULL,
  id_autobus INT NOT NULL,
  partenza_effettiva DATETIME NOT NULL,
  arrivo_effettivo DATETIME,
  passeggeri INT NOT NULL CHECK (passeggeri >= 0),
  FOREIGN KEY (id_collegamento)
    REFERENCES collegamento(id_collegamento),
  FOREIGN KEY (id_autobus) REFERENCES autobus(id_autobus)
);
CREATE TABLE impiego (
  id_viaggio INT NOT NULL,
  id_personale INT NOT NULL,
  PRIMARY KEY (id_viaggio, id_personale),
  FOREIGN KEY (id_viaggio) REFERENCES viaggio(id_viaggio),
  FOREIGN KEY (id_personale) REFERENCES personale(id_personale)
);
