CREATE TABLE tipo (
  id_tipo INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE prodotto (
  id_prodotto INT AUTO_INCREMENT PRIMARY KEY,
  modello VARCHAR(50) NOT NULL,
  classe_acustica VARCHAR(5) NOT NULL,
  classe_termica VARCHAR(5) NOT NULL,
  classe_effrazione VARCHAR(5) NOT NULL,
  colore VARCHAR(30) NOT NULL,
  telaio VARCHAR(50) NOT NULL,
  innovativo BOOLEAN NOT NULL DEFAULT FALSE,
  id_tipo INT NOT NULL,
  FOREIGN KEY (id_tipo) REFERENCES tipo(id_tipo)
);
CREATE TABLE materiale (
  id_materiale INT AUTO_INCREMENT PRIMARY KEY,
  denominazione VARCHAR(50) NOT NULL,
  descrizione VARCHAR(255) NOT NULL,
  prezzo_unitario DECIMAL(8,2) NOT NULL CHECK (prezzo_unitario >= 0),
  note VARCHAR(255),
  categoria VARCHAR(15) NOT NULL
    CHECK (categoria IN ('materia prima', 'semilavorato'))
);
CREATE TABLE fornitore (
  id_fornitore INT AUTO_INCREMENT PRIMARY KEY,
  ragione_sociale VARCHAR(100) NOT NULL,
  indirizzo VARCHAR(150) NOT NULL,
  nazione VARCHAR(50) NOT NULL,
  partita_iva VARCHAR(20) NOT NULL UNIQUE,
  telefono VARCHAR(20),
  email VARCHAR(100) NOT NULL,
  tempo_consegna INT COMMENT 'giorni, in media',
  non_idoneita DECIMAL(5,2) CHECK (non_idoneita BETWEEN 0 AND 100)
);
CREATE TABLE fornitura (
  id_fornitore INT NOT NULL,
  id_materiale INT NOT NULL,
  PRIMARY KEY (id_fornitore, id_materiale),
  FOREIGN KEY (id_fornitore) REFERENCES fornitore(id_fornitore),
  FOREIGN KEY (id_materiale) REFERENCES materiale(id_materiale)
);
CREATE TABLE composizione (
  id_prodotto INT NOT NULL,
  id_materiale INT NOT NULL,
  quantita DECIMAL(8,2) NOT NULL CHECK (quantita > 0),
  PRIMARY KEY (id_prodotto, id_materiale),
  FOREIGN KEY (id_prodotto) REFERENCES prodotto(id_prodotto),
  FOREIGN KEY (id_materiale) REFERENCES materiale(id_materiale)
);
