CREATE TABLE docente (
  id_docente INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL,
  cognome VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);
CREATE TABLE studente (
  id_studente INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL,
  cognome VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);
CREATE TABLE classe (
  id_classe INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL,
  materia VARCHAR(50) NOT NULL,
  codice_iscrizione VARCHAR(20) NOT NULL UNIQUE,
  id_docente INT NOT NULL,
  UNIQUE (id_docente, nome, materia),
  FOREIGN KEY (id_docente) REFERENCES docente(id_docente)
);
CREATE TABLE argomento (
  id_argomento INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(60) NOT NULL UNIQUE
);
CREATE TABLE videogioco (
  id_gioco INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(100) NOT NULL,
  descrizione_breve VARCHAR(160) NOT NULL,
  descrizione_estesa TEXT NOT NULL,
  monete_max INT NOT NULL CHECK (monete_max > 0)
);
CREATE TABLE immagine (
  id_gioco INT NOT NULL,
  numero INT NOT NULL CHECK (numero BETWEEN 1 AND 3),
  percorso VARCHAR(255) NOT NULL,
  PRIMARY KEY (id_gioco, numero),
  FOREIGN KEY (id_gioco) REFERENCES videogioco(id_gioco)
);
CREATE TABLE classificazione (
  id_gioco INT NOT NULL,
  id_argomento INT NOT NULL,
  PRIMARY KEY (id_gioco, id_argomento),
  FOREIGN KEY (id_gioco) REFERENCES videogioco(id_gioco),
  FOREIGN KEY (id_argomento) REFERENCES argomento(id_argomento)
);
CREATE TABLE iscrizione (
  id_studente INT NOT NULL,
  id_classe INT NOT NULL,
  data_iscrizione DATE NOT NULL,
  PRIMARY KEY (id_studente, id_classe),
  FOREIGN KEY (id_studente) REFERENCES studente(id_studente),
  FOREIGN KEY (id_classe) REFERENCES classe(id_classe)
);
CREATE TABLE proposta (
  id_classe INT NOT NULL,
  id_gioco INT NOT NULL,
  PRIMARY KEY (id_classe, id_gioco),
  FOREIGN KEY (id_classe) REFERENCES classe(id_classe),
  FOREIGN KEY (id_gioco) REFERENCES videogioco(id_gioco)
);
CREATE TABLE risultato (
  id_studente INT NOT NULL,
  id_classe INT NOT NULL,
  id_gioco INT NOT NULL,
  monete INT NOT NULL DEFAULT 0 CHECK (monete >= 0),
  PRIMARY KEY (id_studente, id_classe, id_gioco),
  FOREIGN KEY (id_studente, id_classe) REFERENCES iscrizione(id_studente, id_classe),
  FOREIGN KEY (id_classe, id_gioco) REFERENCES proposta(id_classe, id_gioco)
);
