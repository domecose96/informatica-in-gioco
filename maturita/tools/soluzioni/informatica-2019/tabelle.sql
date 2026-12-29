CREATE TABLE tariffa (
  id_tariffa INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL UNIQUE,
  prezzo DECIMAL(5,2) NOT NULL CHECK (prezzo > 0)
);
CREATE TABLE infopoint (
  id_infopoint INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL,
  indirizzo VARCHAR(100) NOT NULL
);
CREATE TABLE minitablet (
  id_minitablet INT AUTO_INCREMENT PRIMARY KEY,
  modello VARCHAR(50) NOT NULL,
  certificato VARCHAR(100) NOT NULL UNIQUE,
  stato VARCHAR(15) NOT NULL DEFAULT 'disponibile'
);
CREATE TABLE biglietto (
  id_biglietto INT AUTO_INCREMENT PRIMARY KEY,
  password VARCHAR(20) NOT NULL UNIQUE,
  data DATE NOT NULL,
  lingua CHAR(2),
  garanzia VARCHAR(10) NOT NULL
    CHECK (garanzia IN ('documento', 'carta')),
  riferimento VARCHAR(50) NOT NULL,
  id_tariffa INT NOT NULL,
  id_vendita INT NOT NULL,
  id_ritorno INT,
  id_minitablet INT NOT NULL,
  CHECK (garanzia = 'carta' OR id_ritorno IS NULL
         OR id_ritorno = id_vendita),
  FOREIGN KEY (id_tariffa) REFERENCES tariffa(id_tariffa),
  FOREIGN KEY (id_vendita) REFERENCES infopoint(id_infopoint),
  FOREIGN KEY (id_ritorno) REFERENCES infopoint(id_infopoint),
  FOREIGN KEY (id_minitablet) REFERENCES minitablet(id_minitablet)
);
CREATE TABLE poi (
  id_poi INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL,
  tipo VARCHAR(15) NOT NULL
    CHECK (tipo IN ('monumentale', 'artistico')),
  indirizzo VARCHAR(100) NOT NULL,
  rete VARCHAR(20) NOT NULL UNIQUE
);
CREATE TABLE scelta (
  id_biglietto INT NOT NULL,
  id_poi INT NOT NULL,
  PRIMARY KEY (id_biglietto, id_poi),
  FOREIGN KEY (id_biglietto) REFERENCES biglietto(id_biglietto),
  FOREIGN KEY (id_poi) REFERENCES poi(id_poi)
);
CREATE TABLE video (
  id_video INT AUTO_INCREMENT PRIMARY KEY,
  id_poi INT NOT NULL,
  formato VARCHAR(10) NOT NULL
    CHECK (formato IN ('base', 'avanzato')),
  lingua CHAR(2) NOT NULL,
  file VARCHAR(100) NOT NULL,
  sottotitoli VARCHAR(100),
  UNIQUE (id_poi, formato, lingua),
  FOREIGN KEY (id_poi) REFERENCES poi(id_poi)
);
CREATE TABLE immagine (
  id_immagine INT AUTO_INCREMENT PRIMARY KEY,
  id_poi INT NOT NULL,
  formato VARCHAR(10) NOT NULL
    CHECK (formato IN ('base', 'avanzato')),
  file VARCHAR(100) NOT NULL,
  FOREIGN KEY (id_poi) REFERENCES poi(id_poi)
);
CREATE TABLE descrizione (
  id_immagine INT NOT NULL,
  lingua CHAR(2) NOT NULL,
  testo VARCHAR(1000) NOT NULL,
  PRIMARY KEY (id_immagine, lingua),
  FOREIGN KEY (id_immagine) REFERENCES immagine(id_immagine)
);
