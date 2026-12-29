CREATE TABLE redattore (
  id_redattore INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL,
  cognome VARCHAR(50) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);
CREATE TABLE news (
  id_news INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(150) NOT NULL,
  testo TEXT NOT NULL,
  file_media VARCHAR(200) NULL,
  tipo_media ENUM('immagine', 'video', 'audio') NULL,
  data_inserimento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_redattore INT NOT NULL,
  FOREIGN KEY (id_redattore) REFERENCES redattore(id_redattore)
);
