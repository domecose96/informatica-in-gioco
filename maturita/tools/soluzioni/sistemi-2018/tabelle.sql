CREATE TABLE sede (
  id_sede INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(60) NOT NULL,
  citta VARCHAR(60) NOT NULL,
  tipo ENUM('SO', 'CSR') NOT NULL,
  id_csr INT NULL,
  FOREIGN KEY (id_csr) REFERENCES sede(id_sede)
);
CREATE TABLE spedizione (
  codice CHAR(13) PRIMARY KEY,
  data_richiesta DATETIME NOT NULL,
  mittente VARCHAR(100) NOT NULL,
  destinatario VARCHAR(100) NOT NULL,
  indirizzo_consegna VARCHAR(200) NOT NULL,
  data_ritiro DATETIME NULL,
  data_consegna DATETIME NULL,
  file_firma VARCHAR(200) NULL
);
CREATE TABLE passaggio (
  id_passaggio INT AUTO_INCREMENT PRIMARY KEY,
  codice CHAR(13) NOT NULL,
  id_sede INT NOT NULL,
  ingresso DATETIME NOT NULL,
  uscita DATETIME NULL,
  FOREIGN KEY (codice) REFERENCES spedizione(codice),
  FOREIGN KEY (id_sede) REFERENCES sede(id_sede)
);
