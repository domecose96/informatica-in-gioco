CREATE TABLE fonte (
  id_fonte INT AUTO_INCREMENT PRIMARY KEY,
  tipologia VARCHAR(40) NOT NULL,
  nome VARCHAR(80),
  dominio VARCHAR(120) NOT NULL
);
CREATE TABLE topic (
  id_topic INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(40) NOT NULL UNIQUE
);
CREATE TABLE motivazione (
  id_motivazione INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(60) NOT NULL UNIQUE
);
CREATE TABLE esperto (
  id_esperto INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL,
  cognome VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  ruolo VARCHAR(10) NOT NULL CHECK (ruolo IN ('junior', 'senior'))
);
CREATE TABLE news (
  id_news INT AUTO_INCREMENT PRIMARY KEY,
  url VARCHAR(500) NOT NULL,
  data_pubblicazione DATE NOT NULL,
  titolo VARCHAR(200),
  autore VARCHAR(100),
  testo TEXT NOT NULL,
  id_fonte INT NOT NULL,
  FOREIGN KEY (id_fonte) REFERENCES fonte(id_fonte)
);
CREATE TABLE commento (
  id_commento INT AUTO_INCREMENT PRIMARY KEY,
  testo TEXT NOT NULL,
  id_news INT NOT NULL,
  FOREIGN KEY (id_news) REFERENCES news(id_news)
);
CREATE TABLE contenuto (
  id_contenuto INT AUTO_INCREMENT PRIMARY KEY,
  id_news INT NOT NULL,
  tipo VARCHAR(10) NOT NULL
    CHECK (tipo IN ('audio', 'video', 'immagine')),
  url VARCHAR(500) NOT NULL,
  FOREIGN KEY (id_news) REFERENCES news(id_news)
);
CREATE TABLE etichetta (
  id_news INT NOT NULL,
  id_topic INT NOT NULL,
  result VARCHAR(10) NOT NULL
    CHECK (result IN ('Fake', 'Vera', 'Dubbia')),
  id_motivazione INT,
  nota VARCHAR(500),
  id_junior INT NOT NULL,
  data_etichettatura DATE NOT NULL,
  id_senior INT,
  data_validazione DATE,
  PRIMARY KEY (id_news),
  FOREIGN KEY (id_news) REFERENCES news(id_news),
  FOREIGN KEY (id_topic) REFERENCES topic(id_topic),
  FOREIGN KEY (id_motivazione)
    REFERENCES motivazione(id_motivazione),
  FOREIGN KEY (id_junior) REFERENCES esperto(id_esperto),
  FOREIGN KEY (id_senior) REFERENCES esperto(id_esperto),
  CHECK ((result = 'Fake' AND id_motivazione IS NOT NULL
          AND nota IS NOT NULL)
      OR (result <> 'Fake' AND id_motivazione IS NULL)),
  CHECK ((id_senior IS NULL AND data_validazione IS NULL)
      OR (id_senior IS NOT NULL AND data_validazione IS NOT NULL))
);
