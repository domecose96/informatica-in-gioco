/* Localisation du cours. Les identifiants et les instructions SQL restent inchangés. */
const SQL_I18N = (() => {
  const key='domecose-sql-language';
  const allowed=['it','en','fr'];
  let stored;try{stored=localStorage.getItem(key);}catch{}
  const requested=new URLSearchParams(location.search).get('lang');
  const lang=allowed.includes(requested)?requested:allowed.includes(stored)?stored:'it';
  document.documentElement.lang=lang;
  try{localStorage.setItem(key,lang);}catch{}
  const lessonsFR=[
    {topic:'Introduction à SQL',title:'Comprendre le langage SQL',scenario:'Des concepts du modèle relationnel aux commandes qui permettent de gérer une base de données.',steps:[
      ['Base de données et SGBD','Données, logiciel et langage','Une <b>base de données</b> est un ensemble organisé de données. Un <b>SGBD</b> (système de gestion de base de données, DBMS en anglais) est le logiciel qui gère les données, les contraintes et les accès. SQL (<b>Structured Query Language</b>) est le langage déclaratif qui permet de communiquer avec un SGBD relationnel. Le SGBD interprète la requête, accède aux données et renvoie le résultat à l’utilisateur ou à l’application. SQL est une norme internationale ; certains détails syntaxiques varient selon le SGBD.'],
      ['Modèle relationnel','Relation, attribut, tuple, domaine','Une <b>relation</b> est représentée par une table ; un <b>attribut</b> (colonne) décrit une propriété ; un <b>tuple</b> (ligne ou enregistrement) représente une occurrence. Le <b>domaine</b> est l’ensemble des valeurs autorisées pour un attribut, déterminé par son type et ses contraintes. Le degré est le nombre d’attributs ; la cardinalité est le nombre de tuples. Dans l’exemple, <code>nome</code> est un attribut, tandis que (2, Monitor, 189.90) est un tuple. La relation contient <b>3 attributs</b> (degré 3) et <b>4 tuples</b> (cardinalité 4).'],
      ['SQL déclaratif et syntaxe','Quoi obtenir, sans décrire comment le calculer','SQL permet de spécifier le résultat souhaité sans décrire un algorithme de recherche ligne par ligne. Le SGBD choisit comment exécuter la requête. SELECT réalise la projection des colonnes ; WHERE sélectionne les lignes qui satisfont la condition. Dans l’exemple, le résultat contient deux colonnes et deux lignes ; la table d’origine reste inchangée.<br><br><b>Syntaxe :</b> SELECT, FROM et WHERE sont des mots-clés ; prodotti, nome et prezzo sont des identifiants. Les mots-clés ne distinguent pas les majuscules des minuscules. Les identifiants simples utilisent des lettres, des chiffres et le caractère de soulignement, et ne commencent pas par un chiffre. Le séparateur décimal est le point ; les chaînes sont délimitées par des apostrophes (par exemple <code>\'Monitor\'</code>). Le point-virgule délimite l’instruction ; les commentaires commencent par <code>--</code> ou sont encadrés par <code>/*</code> et <code>*/</code>.'],
      ['Catégories SQL','DDL, DML, DQL, DCL et TCL','<ul class="sql-category-list"><li><b>DDL</b> (Data Definition Language) : définit et modifie la structure de la base de données.</li><li><b>DML</b> (Data Manipulation Language) : insère, met à jour et supprime des données.</li><li><b>DQL</b> (Data Query Language) : interroge les données. Dans certaines classifications, SELECT fait partie du DML.</li><li><b>DCL</b> (Data Control Language) : gère les privilèges d’accès.</li><li><b>TCL</b> (Transaction Control Language) : gère les transactions.</li></ul><div class="crud-explanation"><strong>Les opérations CRUD</strong><p>CRUD n’est pas une catégorie SQL : cet acronyme désigne les quatre opérations fondamentales sur les données d’une table.</p><ul><li><b>Create</b> → <code>INSERT</code> : insérer une nouvelle ligne.</li><li><b>Read</b> → <code>SELECT</code> : lire les données.</li><li><b>Update</b> → <code>UPDATE</code> : modifier les données.</li><li><b>Delete</b> → <code>DELETE</code> : supprimer des lignes.</li></ul><p>Dans CRUD, Create désigne la création d’un enregistrement, et non la création d’une table avec CREATE TABLE.</p></div>'],
      ['NULL','Une valeur absente, inconnue ou non applicable','NULL représente l’absence d’une valeur ; ce n’est ni le nombre zéro ni la chaîne vide. Une colonne nullable accepte NULL. Pour vérifier sa présence, on utilise IS NULL, et non = NULL. Les comparaisons ordinaires avec NULL produisent UNKNOWN. Le nombre 0 est une valeur connue ; la chaîne vide a une longueur nulle dans la plupart des SGBD. Dans la table d’exemple, IS NULL sélectionne uniquement le produit dont le prix n’est pas disponible, et non celui dont le prix est égal à zéro.']
    ],practice:{prompt:'Quelle affirmation décrit correctement SQL ?',choices:['C’est la base de données qui contient physiquement les tables.','C’est un langage déclaratif permettant de définir, manipuler et interroger des données.','C’est un algorithme de tri des lignes.'],hint:'Distinguez le langage, les données et le logiciel.'},challenge:{prompt:'Quelle association entre une instruction et sa catégorie est correcte ?',hint:'UPDATE modifie les données déjà présentes.'}},
    {topic:'CREATE TABLE',title:'Construire une table à partir de zéro',scenario:'Observez comment le SGBD interprète la définition SQL et construit le schéma, une colonne et une contrainte à la fois.',steps:[
      ['CREATE TABLE','Définition d’une table','CREATE TABLE est une commande DDL. Le nom identifie la table ; entre parenthèses, on définit les colonnes. Dans ce premier exemple, une table est créée avec un attribut de type INT et aucune ligne.'],
      ['Attributs','Nom et type de données','Chaque attribut possède un identifiant et un type. INT stocke des entiers ; VARCHAR(60) accepte des chaînes de 60 caractères au maximum ; DECIMAL(8,2) représente des valeurs exactes avec 8 chiffres au total, dont 2 décimales. Le prix peut comporter au maximum 6 chiffres avant la virgule.'],
      ['Types de données','Le domaine des attributs','<p>Le type de données définit la nature des valeurs qu’un attribut peut contenir.</p><ul class="sql-type-list"><li><code>SMALLINT</code> — entiers de plage réduite.</li><li><code>INT</code> / <code>INTEGER</code> — nombres entiers.</li><li><code>BIGINT</code> — entiers de plage plus étendue.</li><li><code>DECIMAL(p,s)</code> / <code>NUMERIC(p,s)</code> — décimaux exacts : p chiffres au total, s décimales.</li><li><code>REAL</code> — nombres à virgule flottante, approximatifs.</li><li><code>FLOAT</code> / <code>DOUBLE PRECISION</code> — nombres à virgule flottante ; la précision dépend du type et du SGBD.</li><li><code>CHAR(n)</code> — chaînes de longueur fixe.</li><li><code>VARCHAR(n)</code> — chaînes de longueur variable, jusqu’à n caractères.</li><li><code>DATE</code> — dates.</li><li><code>TIME</code> — heures.</li><li><code>BOOLEAN</code> — valeurs logiques TRUE et FALSE.</li></ul><p class="type-note">Dans l’éditeur, observez uniquement les quatre attributs de la table d’exemple. Les types, plages et représentations peuvent varier selon le SGBD.</p>'],
      ['NOT NULL','Caractère obligatoire et nullabilité','NOT NULL interdit l’absence d’une valeur. Dans le schéma, Nullable = NON signifie que la colonne n’accepte pas NULL. Cela ne signifie pas qu’une chaîne vide est interdite ni qu’une valeur numérique doit être différente de zéro.'],
      ['PRIMARY KEY','Identité des tuples','PRIMARY KEY identifie chaque tuple de façon unique. Cette contrainte implique l’unicité et NOT NULL. Une table possède au plus une clé primaire, éventuellement composée de plusieurs attributs. Le SGBD contrôle ces contraintes lors de l’insertion ou de la modification des données.'],
      ['UNIQUE','Clés alternatives et unicité','UNIQUE interdit les valeurs en double (le traitement de NULL dépend du SGBD). Associé à NOT NULL, codice devient une clé candidate possible. Une clé candidate est un ensemble minimal d’attributs qui identifie chaque tuple de manière unique.'],
      ['DEFAULT','Valeurs par défaut','DEFAULT définit la valeur utilisée lorsqu’une insertion omet la colonne. Cette contrainte n’équivaut pas à NOT NULL et ne remplace pas un NULL explicite. La définition de la table n’insère aucune ligne.'],
      ['Schéma complet','Du schéma aux données','La structure est complète. Le <b>schéma</b> contient les noms, les types et les contraintes ; l’<b>instance</b> est l’ensemble des lignes présentes à un instant donné. Pour le moment, la table comporte 4 attributs et 0 tuple : INSERT sera abordé dans le module suivant.']
    ],practice:{prompt:'Créez la table categorie avec id INT comme clé primaire, et nome VARCHAR(50) obligatoire et unique.',hint:'Combinez PRIMARY KEY, NOT NULL et UNIQUE.'},challenge:{prompt:'Créez la table fornitori avec id INT comme clé primaire, nome VARCHAR(80) obligatoire, email VARCHAR(100) unique (accepte NULL) et attivo BOOLEAN obligatoire avec TRUE comme valeur par défaut.',hint:'UNIQUE n’implique pas NOT NULL. DEFAULT TRUE définit la valeur par défaut.'}},
    {topic:'Clés et relations',title:'Construire un modèle relationnel',scenario:'Reliez categorie, prodotti et fornitori grâce aux clés. Observez la cardinalité, les contraintes référentielles et une table associative.',steps:[
      ['Table référencée','La clé primaire','Categorie est la table référencée. La PK identifie chaque catégorie ; nome, obligatoire et unique, constitue une autre clé candidate.'],
      ['Deuxième table','Attributs et domaine compatible','Deux tables existent maintenant. categoria_id a un type compatible avec categorie.id, mais ce n’est pas encore une clé étrangère : aucune contrainte référentielle n’a été définie.'],
      ['FOREIGN KEY','Intégrité référentielle','La FOREIGN KEY (FK) impose qu’une valeur non NULL de categoria_id corresponde à une clé existante dans categorie. La FK peut se répéter : plusieurs produits peuvent appartenir à la même catégorie. Dans cet exemple, la participation du produit est facultative car la FK accepte NULL.'],
      ['Cardinalité 1:N','Participation obligatoire','NOT NULL sur la FK rend l’association obligatoire du côté des produits : chaque produit appartient à exactement une catégorie. Une catégorie peut avoir zéro, un ou plusieurs produits. La contrainte n’impose pas qu’une catégorie ait au moins un produit. Si la FK était également UNIQUE, au plus un produit pourrait faire référence à chaque catégorie : on obtiendrait une relation 1:1 (avec une participation éventuellement facultative).'],
      ['Actions référentielles','ON UPDATE et ON DELETE','ON UPDATE CASCADE propage la modification de la clé référencée. ON DELETE NO ACTION empêche les références orphelines ; CASCADE supprimerait les lignes dépendantes, SET NULL mettrait la FK à NULL (uniquement si elle est nullable). RESTRICT et NO ACTION peuvent différer quant au moment du contrôle. Ici, nous visualisons la définition des contraintes ; leur application aux données nécessite un moteur DML qui garantit l’intégrité référentielle.'],
      ['Relation N:M','Table associative','Un produit peut avoir plusieurs fournisseurs et un fournisseur peut fournir plusieurs produits. La table associative forniture transforme la relation N:M en deux relations 1:N. prezzo_acquisto est un attribut obligatoire de l’association. La clé primaire composée de la table sera approfondie à l’étape suivante.'],
      ['Clé composée','Unicité de la combinaison','La PK composée (prodotto_id, fornitore_id) identifie chaque paire. Les deux attributs sont obligatoires, mais chacun peut se répéter séparément. La même paire ne peut pas apparaître deux fois. Une PK composée est une seule contrainte portant sur plusieurs colonnes, et non deux PK indépendantes. Par exemple, les paires (1, 10) et (1, 20) sont autorisées ; répéter (1, 10) ne l’est pas.']
    ],practice:{prompt:'Créez categorie avec id INT comme PK ; puis créez articoli avec id INT comme PK et categoria_id INT obligatoire comme FK vers categorie(id).',hint:'Créez d’abord la table référencée. Définissez ensuite la FK et NOT NULL.'},challenge:{prompt:'Créez prodotti et fornitori avec id INT comme PK. Créez forniture avec prodotto_id et fornitore_id de type INT : ensemble, ils forment la PK et sont des FK vers les tables respectives. Ajoutez costo DECIMAL(8,2) obligatoire.',hint:'Utilisez PRIMARY KEY avec les deux colonnes entre parenthèses, puis deux FOREIGN KEY.'}}
  ];
  const lessonsEN=[
    {topic:'Introduction to SQL',title:'Understanding the SQL language',scenario:'From the concepts of the relational model to the commands used to manage a database.',steps:[
      ['Database and DBMS','Data, software and language','A <b>database</b> is an organised collection of data. A <b>DBMS</b> (Database Management System) is the software that manages data, constraints and access. SQL (<b>Structured Query Language</b>) is the declarative language used to communicate with a relational DBMS. The DBMS interprets the request, accesses the data and returns the result to the user or application. SQL is an international standard; some syntax details vary between DBMSs.'],
      ['Relational model','Relation, attribute, tuple, domain','A <b>relation</b> is represented by a table; an <b>attribute</b> (column) describes a property; a <b>tuple</b> (row or record) represents an occurrence. A <b>domain</b> is the set of permitted values for an attribute, determined by its data type and constraints. The degree is the number of attributes; the cardinality is the number of tuples. In the example, <code>nome</code> is an attribute, while (2, Monitor, 189.90) is a tuple. The relation contains <b>3 attributes</b> (degree 3) and <b>4 tuples</b> (cardinality 4).'],
      ['Declarative SQL and syntax','What to retrieve, not how to compute it','SQL lets you specify the desired result without describing a row-by-row search algorithm. The DBMS chooses how to execute the query. SELECT projects columns; WHERE selects rows that satisfy the condition. In the example, the result contains two columns and two rows; the original table remains unchanged.<br><br><b>Syntax:</b> SELECT, FROM and WHERE are keywords; prodotti, nome and prezzo are identifiers. Keywords are case-insensitive. Simple identifiers use letters, digits and underscores, and do not begin with a digit. The decimal separator is a point; strings are enclosed in single quotes (for example <code>\'Monitor\'</code>). A semicolon terminates the statement; comments begin with <code>--</code> or are enclosed by <code>/*</code> and <code>*/</code>.'],
      ['SQL categories','DDL, DML, DQL, DCL and TCL','<ul class="sql-category-list"><li><b>DDL</b> (Data Definition Language): defines and modifies the database structure.</li><li><b>DML</b> (Data Manipulation Language): inserts, updates and deletes data.</li><li><b>DQL</b> (Data Query Language): queries data. Some classifications include SELECT in DML.</li><li><b>DCL</b> (Data Control Language): manages access privileges.</li><li><b>TCL</b> (Transaction Control Language): manages transactions.</li></ul><div class="crud-explanation"><strong>CRUD operations</strong><p>CRUD is not a category of SQL: it stands for the four fundamental operations on table data.</p><ul><li><b>Create</b> → <code>INSERT</code>: insert a new row.</li><li><b>Read</b> → <code>SELECT</code>: retrieve data.</li><li><b>Update</b> → <code>UPDATE</code>: modify data.</li><li><b>Delete</b> → <code>DELETE</code>: delete rows.</li></ul><p>In CRUD, Create means creating a record, not creating a table with CREATE TABLE.</p></div>'],
      ['NULL','A missing, unknown or inapplicable value','NULL represents the absence of a value; it is neither the number zero nor an empty string. A nullable column accepts NULL. To test for it, use IS NULL, not = NULL. Ordinary comparisons with NULL produce UNKNOWN. Zero is a known value; an empty string has zero length in most DBMSs. In the example table, IS NULL selects only the product whose price is unavailable, not the product whose price is zero.']
    ],practice:{prompt:'Which statement correctly describes SQL?',choices:['It is the database that physically contains the tables.','It is a declarative language for defining, manipulating and querying data.','It is an algorithm for sorting rows.'],hint:'Distinguish between the language, the data and the software.'},challenge:{prompt:'Which pairing of a statement and its category is correct?',hint:'UPDATE modifies existing data.'}},
    {topic:'CREATE TABLE',title:'Build a table from scratch',scenario:'Watch the DBMS interpret the SQL definition and build the schema, one column and constraint at a time.',steps:[
      ['CREATE TABLE','Defining a table','CREATE TABLE is a DDL command. The name identifies the table; the columns are defined inside parentheses. In this first example, a table is created with one INT attribute and no rows.'],
      ['Attributes','Name and data type','Each attribute has an identifier and a data type. INT stores integers; VARCHAR(60) accepts strings of up to 60 characters; DECIMAL(8,2) represents exact values with 8 digits in total, including 2 decimal places. The price can have at most 6 digits before the decimal point.'],
      ['Data types','The domain of attributes','<p>A data type defines the nature of the values an attribute can contain.</p><ul class="sql-type-list"><li><code>SMALLINT</code> — integers with a smaller range.</li><li><code>INT</code> / <code>INTEGER</code> — integers.</li><li><code>BIGINT</code> — integers with a larger range.</li><li><code>DECIMAL(p,s)</code> / <code>NUMERIC(p,s)</code> — exact decimals: p total digits, s decimal places.</li><li><code>REAL</code> — approximate floating-point numbers.</li><li><code>FLOAT</code> / <code>DOUBLE PRECISION</code> — floating-point numbers; precision depends on the type and DBMS.</li><li><code>CHAR(n)</code> — fixed-length strings.</li><li><code>VARCHAR(n)</code> — variable-length strings, up to n characters.</li><li><code>DATE</code> — dates.</li><li><code>TIME</code> — times.</li><li><code>BOOLEAN</code> — logical values TRUE and FALSE.</li></ul><p class="type-note">In the editor, observe only the four attributes of the example table. Types, ranges and representations may vary depending on the DBMS.</p>'],
      ['NOT NULL','Required values and nullability','NOT NULL prohibits missing values. In the schema, Nullable = NO means the column does not accept NULL. This does not mean that empty strings are forbidden or that a numeric value must be nonzero.'],
      ['PRIMARY KEY','Tuple identity','PRIMARY KEY uniquely identifies each tuple. This constraint implies uniqueness and NOT NULL. A table has at most one primary key, which may consist of several attributes. The DBMS checks these constraints when data is inserted or updated.'],
      ['UNIQUE','Alternative keys and uniqueness','UNIQUE prohibits duplicate values (the treatment of NULL depends on the DBMS). Combined with NOT NULL, codice becomes a possible candidate key. A candidate key is a minimal set of attributes that uniquely identifies each tuple.'],
      ['DEFAULT','Default values','DEFAULT defines the value used when an INSERT omits the column. It is not equivalent to NOT NULL and does not replace an explicitly supplied NULL. Defining the table does not insert any rows.'],
      ['Complete schema','From schema to data','The structure is complete. The <b>schema</b> contains names, types and constraints; the <b>instance</b> is the set of rows present at a given moment. For now, the table has 4 attributes and 0 tuples: INSERT will be covered in the next module.']
    ],practice:{prompt:'Create the categorie table with id INT as the primary key and nome VARCHAR(50) as required and unique.',hint:'Combine PRIMARY KEY, NOT NULL and UNIQUE.'},challenge:{prompt:'Create the fornitori table with id INT as the primary key, nome VARCHAR(80) required, email VARCHAR(100) unique (accepts NULL), and attivo BOOLEAN required with TRUE as its default value.',hint:'UNIQUE does not imply NOT NULL. DEFAULT TRUE specifies the default value.'}},
    {topic:'Keys and relationships',title:'Build a relational model',scenario:'Connect categorie, prodotti and fornitori using keys. Observe cardinality, referential constraints and a junction table.',steps:[
      ['Referenced table','The primary key','Categorie is the referenced table. The PK identifies each category; nome, which is required and unique, is another candidate key.'],
      ['Second table','Attributes and compatible domains','Two tables now exist. categoria_id has a type compatible with categorie.id, but it is not yet a foreign key: no referential constraint has been defined.'],
      ['FOREIGN KEY','Referential integrity','The FOREIGN KEY (FK) requires a non-NULL value of categoria_id to match an existing key in categorie. FK values can repeat: several products may belong to the same category. In this example, product participation is optional because the FK accepts NULL.'],
      ['1:N cardinality','Mandatory participation','NOT NULL on the FK makes participation mandatory on the products side: each product belongs to exactly one category. A category may have zero, one or many products. The constraint does not require a category to have at least one product. If the FK were also UNIQUE, at most one product could reference each category, resulting in a 1:1 relationship (with potentially optional participation).'],
      ['Referential actions','ON UPDATE and ON DELETE','ON UPDATE CASCADE propagates changes to the referenced key. ON DELETE NO ACTION prevents orphaned references; CASCADE would delete dependent rows, while SET NULL would set the FK to NULL (only if nullable). RESTRICT and NO ACTION can differ in when the constraint is checked. Here we visualise constraint definitions; applying them to data requires a DML engine that enforces referential integrity.'],
      ['N:M relationship','Junction table','A product may have several suppliers, and a supplier may supply several products. The junction table forniture transforms the N:M relationship into two 1:N relationships. prezzo_acquisto is a required attribute of the relationship. The composite primary key is explored in the next step.'],
      ['Composite key','Uniqueness of the combination','The composite PK (prodotto_id, fornitore_id) identifies each pair. Both attributes are required, but each can repeat separately. The same pair cannot appear twice. A composite PK is one constraint spanning several columns, not two independent PKs. For example, pairs (1, 10) and (1, 20) are allowed; repeating (1, 10) is not.']
    ],practice:{prompt:'Create categorie with id INT as the PK; then create articoli with id INT as the PK and required categoria_id INT as the FK referencing categorie(id).',hint:'Create the referenced table first. Then define the FK and NOT NULL.'},challenge:{prompt:'Create prodotti and fornitori with id INT as the PK. Create forniture with prodotto_id and fornitore_id of type INT: together they form the PK and are FKs to their respective tables. Add required costo DECIMAL(8,2).',hint:'Use PRIMARY KEY with both columns in parentheses, then two FOREIGN KEY constraints.'}}
  ];
  function applyLessons(lessons){if(lang==='it')return;(lang==='en'?lessonsEN:lessonsFR).forEach((f,i)=>{const l=lessons[i];for(const k of ['topic','title','scenario'])l[k]=f[k];f.steps.forEach(([name,sub,text],j)=>Object.assign(l.steps[j],{name,sub,text}));Object.assign(l.practice,f.practice);Object.assign(l.challenge,f.challenge);});}
  const pairs=[
    ['Corso SQL','Cours SQL'],['DomeCose · Corso interattivo SQL','DomeCose · Cours interactif SQL'],['PERCORSO DIDATTICO','PARCOURS PÉDAGOGIQUE'],['Basi di dati · SQL','Bases de données · SQL'],['Indice delle lezioni','Sommaire des leçons'],['Indice SQL','Sommaire SQL'],['Progressi','Progression'],['← Torna al Laboratorio Arcade','← Retour au laboratoire Arcade'],['Guida per docenti','Guide pour les enseignants'],['Programma del corso','Programme du cours'],['Torna al Laboratorio Arcade','Retour au laboratoire Arcade'],['Programma','Programme'],['Docenti','Enseignants'],['Seleziona lezione','Choisir une leçon'],['Lezione precedente','Leçon précédente'],['Lezione successiva','Leçon suivante'],['Mostra/nascondi indice (Alt+B)','Afficher/masquer le sommaire (Alt+B)'],['Mostra o nascondi indice','Afficher ou masquer le sommaire'],['Cerca (Ctrl+K)','Rechercher (Ctrl+K)'],['Cerca','Rechercher'],['Scorciatoie da tastiera','Raccourcis clavier'],['Schermo intero (Alt+F)','Plein écran (Alt+F)'],['Schermo intero','Plein écran'],['Esci da schermo intero','Quitter le plein écran'],['Cerca nel corso SQL','Rechercher dans le cours SQL'],['Chiudi','Fermer'],['Cerca CREATE, chiave primaria, JOIN…','Rechercher CREATE, clé primaire, JOIN…'],['Cerca lezioni','Rechercher des leçons'],['Navigazione','Navigation'],['Cerca nel corso','Rechercher dans le cours'],['Mostra o nascondi la barra laterale','Afficher ou masquer la barre latérale'],['Attiva o disattiva lo schermo intero','Activer ou désactiver le plein écran'],['Chiudi una finestra aperta','Fermer une fenêtre ouverte'],['Lezione','Leçon'],['Passaggio precedente o successivo','Étape précédente ou suivante'],['Invio','Entrée'],['Esegui la query SQL','Exécuter la requête SQL'],['Verifica la soluzione','Vérifier la solution'],['Usa queste scorciatoie in qualsiasi momento per muoverti più velocemente nel corso.','Utilisez ces raccourcis à tout moment pour naviguer plus rapidement dans le cours.'],['Durata spiegazione','Durée de l’explication'],['Tempo di lettura','Temps de lecture'],['Stima per spiegazione e visualizzazioni, escluse esercitazione e sfida.','Estimation pour les explications et visualisations, hors exercice et défi.'],['Livello','Niveau'],['Passi','Étapes'],['Principiante','Débutant'],['Intermedio','Intermédiaire'],['Avanzato','Avancé'],['Modalità','Mode'],['Spiegazione','Explication'],['Esercitazione','Exercice'],['Sfida','Défi'],['Supporto all’esercizio','Aide à l’exercice'],['Suggerimento','Conseil'],['Mostra soluzione','Voir la solution'],['Ricomincia','Recommencer'],['Esplora il database','Explorer la base de données'],['Risultato','Résultat'],['Solo righe valide','Lignes retenues'],['Editor SQL e risultati','Éditeur SQL et résultats'],['editor · query.sql','éditeur · query.sql'],['Espandi codice','Agrandir le code'],['Riduci codice','Réduire le code'],['Ripristina l’altezza standard','Rétablir la hauteur standard'],['Adatta l’editor al codice','Adapter l’éditeur au code'],['Pagina precedente','Page précédente'],['Pagina successiva','Page suivante'],['Ordine logico delle clausole SQL','Ordre logique des clauses SQL'],
    ['01 · Creazione e chiavi','01 · Création et clés'],['02 · Modifiche a dati e tabelle','02 · Modification des données et tables'],['03 · Interrogazioni SQL','03 · Requêtes SQL'],['04 · Aggregazioni','04 · Agrégations'],['05 · JOIN e sottoquery','05 · JOIN et sous-requêtes'],['Creazione e chiavi','Création et clés'],['Modifiche a dati e tabelle','Modification des données et tables'],['Interrogazioni SQL','Requêtes SQL'],['Aggregazioni','Agrégations'],['JOIN e sottoquery','JOIN et sous-requêtes'],['Nessuna lezione trovata.','Aucune leçon trouvée.'],['Percorso della lezione','Parcours de la leçon'],['Indice','Sommaire'],['Attuale','Actuelle'],['Avanzamento dei passaggi','Progression des étapes'],['← Indietro','← Retour'],['Avanti →','Suivant →'],['Esercitazione →','Exercice →'],['Continua →','Continuer →'],['Aiuto','Aide'],['Esegui','Exécuter'],['Verifica','Vérifier'],['Verifica risposta','Vérifier la réponse'],['Verifica query','Vérifier la requête'],['Passa alla sfida','Passer au défi'],['Passa alla lezione successiva','Passer à la leçon suivante'],['Torna al tuo percorso','Retour au parcours'],['Completa e verifica la risposta per continuare','Terminez et vérifiez la réponse pour continuer'],['✓ Completata','✓ Terminée'],['Da completare','À terminer'],['Esercitazione guidata','Exercice guidé'],['Sfida autonoma','Défi autonome'],['Completa la query','Complétez la requête'],['Scrivi la query','Écrivez la requête'],['Usa la struttura proposta','Utilisez la structure proposée'],['Risolvi in autonomia','Résolvez en autonomie'],['Scrivi la query SQL','Écrivez la requête SQL'],['Scrivi qui il tuo comando SQL...','Écrivez votre commande SQL ici...'],['● In modifica','● En cours de modification'],['● Editor SQL','● Éditeur SQL'],['Strumenti di scrittura SQL','Outils de rédaction SQL'],['Definizione della tabella →','Définition de la table →'],['Nome','Nom'],['Attributi','Attributs'],['Tipi','Types'],['Vincoli','Contraintes'],['Schema','Schéma'],['Struttura della tabella · nessuna riga inserita','Structure de la table · aucune ligne insérée'],['Laboratorio DDL · Ctrl+Invio: esegui','Laboratoire DDL · Ctrl+Entrée : exécuter'],['Anteprima dello schema','Aperçu du schéma'],['Anteprima dello schema · non eseguito','Aperçu du schéma · non exécuté'],['In attesa','En attente'],['Il tuo schema prende forma qui','Votre schéma prend forme ici'],['Scrivi una definizione CREATE TABLE.','Écrivez une définition CREATE TABLE.'],['Completa una definizione CREATE TABLE valida.','Complétez une définition CREATE TABLE valide.'],['Schema del database','Schéma de la base de données'],['Dati (0)','Données (0)'],['Relazioni','Relations'],['Schema valido','Schéma valide'],['Sintassi valida','Syntaxe valide'],['Anteprima','Aperçu'],['Definizione in corso','Définition en cours'],['Ultimo schema valido','Dernier schéma valide'],['Ultimo schema valido · modifica incompleta','Dernier schéma valide · modification incomplète'],['● Anteprima live','● Aperçu en direct'],['● Definizione in corso','● Définition en cours'],['✓ Schema creato','✓ Schéma créé'],['Schema non creato','Schéma non créé'],['Errore SQL','Erreur SQL'],['Correggi la definizione nell’editor.','Corrigez la définition dans l’éditeur.'],['Soluzione mostrata.','Solution affichée.'],['Definizione valida. Verifica ora la consegna.','Définition valide. Vérifiez maintenant votre réponse.'],['Controlla nomi, ordine degli attributi, tipi e vincoli richiesti.','Vérifiez les noms, l’ordre des attributs, les types et les contraintes demandés.'],['Corretto! Lo schema rispetta la consegna.','Correct ! Le schéma respecte la consigne.'],['Nessuna riga inserita','Aucune ligne insérée'],['Attributo','Attribut'],['Tipo di dato','Type de données'],['SÌ','OUI'],['NO','NON'],['Primary key','Clé primaire'],['Foreign key','Clé étrangère'],['Valore predefinito','Valeur par défaut'],['PK = Primary Key · FK = Foreign Key · UQ = UNIQUE','PK = clé primaire · FK = clé étrangère · UQ = UNIQUE'],['CREATE TABLE definisce lo schema, non inserisce dati.','CREATE TABLE définit le schéma, sans insérer de données.'],['Diagramma delle tabelle e dei vincoli referenziali','Diagramme des tables et contraintes référentielles'],
    ['Laboratorio visuale · Fondamenti SQL','Laboratoire visuel · Fondamentaux SQL'],['Laboratorio visuale','Laboratoire visuel'],['Quiz · Fondamenti SQL','Quiz · Fondamentaux SQL'],['Quiz sui fondamenti SQL','Quiz sur les fondamentaux SQL'],['Fondamenti SQL →','Fondamentaux SQL →'],['Fondamenti del linguaggio SQL','Fondamentaux du langage SQL'],['Database e DBMS','Base de données et SGBD'],['Modello relazionale','Modèle relationnel'],['SQL e sintassi','SQL et syntaxe'],['Categorie SQL','Catégories SQL'],['Architettura di un database','Architecture d’une base de données'],['Anatomia di una relazione','Anatomie d’une relation'],['Selezione e proiezione','Sélection et projection'],['Categorie del linguaggio SQL','Catégories du langage SQL'],['Verifica della presenza di NULL','Vérification de la présence de NULL'],['Concetti fondamentali','Concepts fondamentaux'],['Utente / applicazione','Utilisateur / application'],['Richiesta SQL','Requête SQL'],['DBMS','SGBD (DBMS)'],['Accesso ai dati','Accès aux données'],['Dati','Données'],['Database relazionale','Base de données relationnelle'],['Attributo: nome','Attribut : nome'],['Tupla: id = 2','Tuple : id = 2'],['Grado','Degré'],['Cardinalità','Cardinalité'],['Tuple','Tuples'],['Risultato · 2 colonne · 2 righe','Résultat · 2 colonnes · 2 lignes'],['prodotti · dati di esempio','prodotti · données d’exemple'],['Risultato · 1 riga','Résultat · 1 ligne'],['Verifica dei concetti','Vérification des concepts'],['Verifica le conoscenze','Vérifiez vos connaissances'],['Metti alla prova le conoscenze','Testez vos connaissances'],['ESERCITAZIONE GUIDATA · QUIZ','EXERCICE GUIDÉ · QUIZ'],['SFIDA AUTONOMA · QUIZ','DÉFI AUTONOME · QUIZ'],['Leggi la domanda nel pannello del quiz e seleziona una sola risposta. Premi','Lisez la question dans le panneau du quiz et sélectionnez une seule réponse. Cliquez sur'],['per controllare la tua scelta.','pour vérifier votre choix.'],['Se hai un dubbio, usa il suggerimento oppure torna alla spiegazione.','En cas de doute, utilisez le conseil ou revenez à l’explication.'],['Prova a rispondere in autonomia, applicando i concetti della lezione.','Essayez de répondre en autonomie en appliquant les concepts de la leçon.'],['Domanda a risposta multipla','Question à choix multiple'],['1 risposta corretta','1 réponse correcte'],['DOMANDA · FONDAMENTI SQL','QUESTION · FONDAMENTAUX SQL'],['Seleziona l’alternativa corretta.','Sélectionnez la bonne réponse.'],['Seleziona una risposta.','Sélectionnez une réponse.'],['Non è corretto. Rileggi la spiegazione e riprova.','Ce n’est pas correct. Relisez l’explication et réessayez.'],['Risposta corretta! SQL è il linguaggio dichiarativo con cui si comunica con il DBMS.','Bonne réponse ! SQL est le langage déclaratif qui permet de communiquer avec le SGBD.'],['Risposta corretta! UPDATE appartiene al DML perché modifica le tuple esistenti.','Bonne réponse ! UPDATE appartient au DML car il modifie les tuples existants.'],['La modalità a schermo intero non è disponibile in questo browser. Prova il comando del browser (F11).','Le plein écran n’est pas disponible dans ce navigateur. Essayez la commande du navigateur (F11).'],
    ['Query troppo lunga per questo laboratorio.','Requête trop longue pour ce laboratoire.'],['Query troppo complessa.','Requête trop complexe.'],['Attributi duplicati nel vincolo.','Attributs en double dans la contrainte.'],['Azione referenziale non valida o duplicata.','Action référentielle invalide ou en double.'],['Azione referenziale non supportata.','Action référentielle non prise en charge.'],['Atteso un numero intero.','Un entier est attendu.'],['Valore numerico atteso.','Une valeur numérique est attendue.'],['DEFAULT richiede un valore letterale nel laboratorio.','DEFAULT exige une valeur littérale dans ce laboratoire.'],['Una tabella può avere una sola PRIMARY KEY.','Une table ne peut avoir qu’une seule PRIMARY KEY.'],['Precisione o scala DECIMAL non valida.','Précision ou échelle DECIMAL invalide.'],['Definisci almeno una colonna.','Définissez au moins une colonne.'],['Numero di attributi della FK non corrispondente.','Le nombre d’attributs de la FK ne correspond pas.'],['La FK deve riferirsi a una chiave primaria o UNIQUE.','La FK doit référencer une clé primaire ou UNIQUE.'],['Scrivi almeno un comando CREATE TABLE.','Écrivez au moins une commande CREATE TABLE.']
  ];
  // Translate only complete UI strings, never arbitrary substrings of SQL identifiers or user queries.
  const pairsEN=[
 [
  "Corso SQL",
  "SQL Course"
 ],
 [
  "DomeCose · Corso interattivo SQL",
  "DomeCose · Interactive SQL Course"
 ],
 [
  "PERCORSO DIDATTICO",
  "LEARNING PATH"
 ],
 [
  "Basi di dati · SQL",
  "Databases · SQL"
 ],
 [
  "Indice delle lezioni",
  "Lesson index"
 ],
 [
  "Indice SQL",
  "SQL index"
 ],
 [
  "Progressi",
  "Progress"
 ],
 [
  "← Torna al Laboratorio Arcade",
  "← Back to the Arcade Lab"
 ],
 [
  "Programma del corso",
  "Course syllabus"
 ],
 [
  "Guida per docenti",
  "Teacher guide"
 ],
 [
  "Torna al Laboratorio Arcade",
  "Back to the Arcade Lab"
 ],
 [
  "Programma",
  "Syllabus"
 ],
 [
  "Docenti",
  "Teachers"
 ],
 [
  "Seleziona lezione",
  "Select a lesson"
 ],
 [
  "Lezione precedente",
  "Previous lesson"
 ],
 [
  "Lezione successiva",
  "Next lesson"
 ],
 [
  "Mostra/nascondi indice (Alt+B)",
  "Show/hide index (Alt+B)"
 ],
 [
  "Mostra o nascondi indice",
  "Show or hide the index"
 ],
 [
  "Cerca (Ctrl+K)",
  "Search (Ctrl+K)"
 ],
 [
  "Cerca",
  "Search"
 ],
 [
  "Scorciatoie da tastiera",
  "Keyboard shortcuts"
 ],
 [
  "Schermo intero (Alt+F)",
  "Full screen (Alt+F)"
 ],
 [
  "Schermo intero",
  "Full screen"
 ],
 [
  "Esci da schermo intero",
  "Exit full screen"
 ],
 [
  "Cerca nel corso SQL",
  "Search the SQL course"
 ],
 [
  "Chiudi",
  "Close"
 ],
 [
  "Cerca CREATE, chiave primaria, JOIN…",
  "Search CREATE, primary key, JOIN…"
 ],
 [
  "Cerca lezioni",
  "Search lessons"
 ],
 [
  "Navigazione",
  "Navigation"
 ],
 [
  "Cerca nel corso",
  "Search the course"
 ],
 [
  "Mostra o nascondi la barra laterale",
  "Show or hide the sidebar"
 ],
 [
  "Attiva o disattiva lo schermo intero",
  "Enter or exit full screen"
 ],
 [
  "Chiudi una finestra aperta",
  "Close an open dialog"
 ],
 [
  "Lezione",
  "Lesson"
 ],
 [
  "Passaggio precedente o successivo",
  "Previous or next step"
 ],
 [
  "Invio",
  "Enter"
 ],
 [
  "Esegui la query SQL",
  "Run the SQL query"
 ],
 [
  "Verifica la soluzione",
  "Check the solution"
 ],
 [
  "Usa queste scorciatoie in qualsiasi momento per muoverti più velocemente nel corso.",
  "Use these shortcuts at any time to navigate the course more quickly."
 ],
 [
  "Durata spiegazione",
  "Explanation time"
 ],
 [
  "Tempo di lettura",
  "Reading time"
 ],
 [
  "Stima per spiegazione e visualizzazioni, escluse esercitazione e sfida.",
  "Estimated time for explanations and visualisations, excluding practice and challenge."
 ],
 [
  "Livello",
  "Level"
 ],
 [
  "Passi",
  "Steps"
 ],
 [
  "Principiante",
  "Beginner"
 ],
 [
  "Intermedio",
  "Intermediate"
 ],
 [
  "Avanzato",
  "Advanced"
 ],
 [
  "Modalità",
  "Mode"
 ],
 [
  "Spiegazione",
  "Explanation"
 ],
 [
  "Esercitazione",
  "Practice"
 ],
 [
  "Sfida",
  "Challenge"
 ],
 [
  "Supporto all’esercizio",
  "Exercise support"
 ],
 [
  "Suggerimento",
  "Hint"
 ],
 [
  "Mostra soluzione",
  "Show solution"
 ],
 [
  "Ricomincia",
  "Restart"
 ],
 [
  "Esplora il database",
  "Explore the database"
 ],
 [
  "Risultato",
  "Result"
 ],
 [
  "Solo righe valide",
  "Matching rows only"
 ],
 [
  "Editor SQL e risultati",
  "SQL editor and results"
 ],
 [
  "editor · query.sql",
  "editor · query.sql"
 ],
 [
  "Espandi codice",
  "Expand code"
 ],
 [
  "Riduci codice",
  "Collapse code"
 ],
 [
  "Ripristina l’altezza standard",
  "Restore standard height"
 ],
 [
  "Adatta l’editor al codice",
  "Fit editor to code"
 ],
 [
  "Pagina precedente",
  "Previous page"
 ],
 [
  "Pagina successiva",
  "Next page"
 ],
 [
  "Ordine logico delle clausole SQL",
  "Logical order of SQL clauses"
 ],
 [
  "01 · Creazione e chiavi",
  "01 · Creation and keys"
 ],
 [
  "02 · Modifiche a dati e tabelle",
  "02 · Modifying data and tables"
 ],
 [
  "03 · Interrogazioni SQL",
  "03 · SQL queries"
 ],
 [
  "04 · Aggregazioni",
  "04 · Aggregations"
 ],
 [
  "05 · JOIN e sottoquery",
  "05 · JOINs and subqueries"
 ],
 [
  "Creazione e chiavi",
  "Creation and keys"
 ],
 [
  "Modifiche a dati e tabelle",
  "Modifying data and tables"
 ],
 [
  "Interrogazioni SQL",
  "SQL queries"
 ],
 [
  "Aggregazioni",
  "Aggregations"
 ],
 [
  "JOIN e sottoquery",
  "JOINs and subqueries"
 ],
 [
  "Nessuna lezione trovata.",
  "No lessons found."
 ],
 [
  "Percorso della lezione",
  "Lesson roadmap"
 ],
 [
  "Indice",
  "Index"
 ],
 [
  "Attuale",
  "Current"
 ],
 [
  "Avanzamento dei passaggi",
  "Step progress"
 ],
 [
  "← Indietro",
  "← Back"
 ],
 [
  "Avanti →",
  "Next →"
 ],
 [
  "Esercitazione →",
  "Practice →"
 ],
 [
  "Continua →",
  "Continue →"
 ],
 [
  "Aiuto",
  "Help"
 ],
 [
  "Esegui",
  "Run"
 ],
 [
  "Verifica",
  "Check"
 ],
 [
  "Verifica risposta",
  "Check answer"
 ],
 [
  "Verifica query",
  "Check query"
 ],
 [
  "Passa alla sfida",
  "Go to challenge"
 ],
 [
  "Passa alla lezione successiva",
  "Go to next lesson"
 ],
 [
  "Torna al tuo percorso",
  "Back to your learning path"
 ],
 [
  "Completa e verifica la risposta per continuare",
  "Complete and check the answer to continue"
 ],
 [
  "✓ Completata",
  "✓ Completed"
 ],
 [
  "Da completare",
  "Not completed"
 ],
 [
  "Esercitazione guidata",
  "Guided practice"
 ],
 [
  "Sfida autonoma",
  "Independent challenge"
 ],
 [
  "Completa la query",
  "Complete the query"
 ],
 [
  "Scrivi la query",
  "Write the query"
 ],
 [
  "Usa la struttura proposta",
  "Use the provided structure"
 ],
 [
  "Risolvi in autonomia",
  "Solve independently"
 ],
 [
  "Scrivi la query SQL",
  "Write the SQL query"
 ],
 [
  "Scrivi qui il tuo comando SQL...",
  "Write your SQL statement here..."
 ],
 [
  "● In modifica",
  "● Editing"
 ],
 [
  "● Editor SQL",
  "● SQL editor"
 ],
 [
  "Strumenti di scrittura SQL",
  "SQL writing tools"
 ],
 [
  "Definizione della tabella →",
  "Table definition →"
 ],
 [
  "Nome",
  "Name"
 ],
 [
  "Attributi",
  "Attributes"
 ],
 [
  "Tipi",
  "Types"
 ],
 [
  "Vincoli",
  "Constraints"
 ],
 [
  "Schema",
  "Schema"
 ],
 [
  "Struttura della tabella · nessuna riga inserita",
  "Table structure · no rows inserted"
 ],
 [
  "Laboratorio DDL · Ctrl+Invio: esegui",
  "DDL lab · Ctrl+Enter: run"
 ],
 [
  "Anteprima dello schema",
  "Schema preview"
 ],
 [
  "Anteprima dello schema · non eseguito",
  "Schema preview · not executed"
 ],
 [
  "In attesa",
  "Waiting"
 ],
 [
  "Il tuo schema prende forma qui",
  "Your schema takes shape here"
 ],
 [
  "Scrivi una definizione CREATE TABLE.",
  "Write a CREATE TABLE definition."
 ],
 [
  "Completa una definizione CREATE TABLE valida.",
  "Complete a valid CREATE TABLE definition."
 ],
 [
  "Schema del database",
  "Database schema"
 ],
 [
  "Dati (0)",
  "Data (0)"
 ],
 [
  "Relazioni",
  "Relationships"
 ],
 [
  "Schema valido",
  "Valid schema"
 ],
 [
  "Sintassi valida",
  "Valid syntax"
 ],
 [
  "Anteprima",
  "Preview"
 ],
 [
  "Definizione in corso",
  "Definition in progress"
 ],
 [
  "Ultimo schema valido",
  "Last valid schema"
 ],
 [
  "Ultimo schema valido · modifica incompleta",
  "Last valid schema · incomplete edit"
 ],
 [
  "● Anteprima live",
  "● Live preview"
 ],
 [
  "● Definizione in corso",
  "● Definition in progress"
 ],
 [
  "✓ Schema creato",
  "✓ Schema created"
 ],
 [
  "Schema non creato",
  "Schema not created"
 ],
 [
  "Errore SQL",
  "SQL error"
 ],
 [
  "Correggi la definizione nell’editor.",
  "Correct the definition in the editor."
 ],
 [
  "Soluzione mostrata.",
  "Solution displayed."
 ],
 [
  "Definizione valida. Verifica ora la consegna.",
  "Valid definition. Now check your answer."
 ],
 [
  "Controlla nomi, ordine degli attributi, tipi e vincoli richiesti.",
  "Check the required names, attribute order, types and constraints."
 ],
 [
  "Corretto! Lo schema rispetta la consegna.",
  "Correct! The schema meets the requirements."
 ],
 [
  "Nessuna riga inserita",
  "No rows inserted"
 ],
 [
  "Attributo",
  "Attribute"
 ],
 [
  "Tipo di dato",
  "Data type"
 ],
 [
  "SÌ",
  "YES"
 ],
 [
  "NO",
  "NO"
 ],
 [
  "Primary key",
  "Primary key"
 ],
 [
  "Foreign key",
  "Foreign key"
 ],
 [
  "Valore predefinito",
  "Default value"
 ],
 [
  "PK = Primary Key · FK = Foreign Key · UQ = UNIQUE",
  "PK = Primary Key · FK = Foreign Key · UQ = UNIQUE"
 ],
 [
  "CREATE TABLE definisce lo schema, non inserisce dati.",
  "CREATE TABLE defines the schema; it does not insert data."
 ],
 [
  "Diagramma delle tabelle e dei vincoli referenziali",
  "Diagram of tables and referential constraints"
 ],
 [
  "Laboratorio visuale · Fondamenti SQL",
  "Visual lab · SQL fundamentals"
 ],
 [
  "Laboratorio visuale",
  "Visual lab"
 ],
 [
  "Quiz · Fondamenti SQL",
  "Quiz · SQL fundamentals"
 ],
 [
  "Quiz sui fondamenti SQL",
  "SQL fundamentals quiz"
 ],
 [
  "Fondamenti SQL →",
  "SQL fundamentals →"
 ],
 [
  "Fondamenti del linguaggio SQL",
  "SQL language fundamentals"
 ],
 [
  "Database e DBMS",
  "Database and DBMS"
 ],
 [
  "Modello relazionale",
  "Relational model"
 ],
 [
  "SQL e sintassi",
  "SQL and syntax"
 ],
 [
  "Categorie SQL",
  "SQL categories"
 ],
 [
  "Architettura di un database",
  "Database architecture"
 ],
 [
  "Anatomia di una relazione",
  "Anatomy of a relation"
 ],
 [
  "Selezione e proiezione",
  "Selection and projection"
 ],
 [
  "Categorie del linguaggio SQL",
  "SQL language categories"
 ],
 [
  "Verifica della presenza di NULL",
  "Testing for NULL"
 ],
 [
  "Concetti fondamentali",
  "Fundamental concepts"
 ],
 [
  "Utente / applicazione",
  "User / application"
 ],
 [
  "Richiesta SQL",
  "SQL request"
 ],
 [
  "DBMS",
  "DBMS"
 ],
 [
  "Accesso ai dati",
  "Data access"
 ],
 [
  "Dati",
  "Data"
 ],
 [
  "Database relazionale",
  "Relational database"
 ],
 [
  "Attributo: nome",
  "Attribute: nome"
 ],
 [
  "Tupla: id = 2",
  "Tuple: id = 2"
 ],
 [
  "Grado",
  "Degree"
 ],
 [
  "Cardinalità",
  "Cardinality"
 ],
 [
  "Tuple",
  "Tuples"
 ],
 [
  "Risultato · 2 colonne · 2 righe",
  "Result · 2 columns · 2 rows"
 ],
 [
  "prodotti · dati di esempio",
  "prodotti · sample data"
 ],
 [
  "Risultato · 1 riga",
  "Result · 1 row"
 ],
 [
  "Verifica dei concetti",
  "Concept check"
 ],
 [
  "Verifica le conoscenze",
  "Check your knowledge"
 ],
 [
  "Metti alla prova le conoscenze",
  "Test your knowledge"
 ],
 [
  "ESERCITAZIONE GUIDATA · QUIZ",
  "GUIDED PRACTICE · QUIZ"
 ],
 [
  "SFIDA AUTONOMA · QUIZ",
  "INDEPENDENT CHALLENGE · QUIZ"
 ],
 [
  "Leggi la domanda nel pannello del quiz e seleziona una sola risposta. Premi",
  "Read the question in the quiz panel and select one answer. Click"
 ],
 [
  "per controllare la tua scelta.",
  "to check your choice."
 ],
 [
  "Se hai un dubbio, usa il suggerimento oppure torna alla spiegazione.",
  "If you are unsure, use the hint or return to the explanation."
 ],
 [
  "Prova a rispondere in autonomia, applicando i concetti della lezione.",
  "Try answering independently by applying the concepts from the lesson."
 ],
 [
  "Domanda a risposta multipla",
  "Multiple-choice question"
 ],
 [
  "1 risposta corretta",
  "1 correct answer"
 ],
 [
  "DOMANDA · FONDAMENTI SQL",
  "QUESTION · SQL FUNDAMENTALS"
 ],
 [
  "Seleziona l’alternativa corretta.",
  "Select the correct answer."
 ],
 [
  "Seleziona una risposta.",
  "Select an answer."
 ],
 [
  "Non è corretto. Rileggi la spiegazione e riprova.",
  "Incorrect. Review the explanation and try again."
 ],
 [
  "Risposta corretta! SQL è il linguaggio dichiarativo con cui si comunica con il DBMS.",
  "Correct! SQL is the declarative language used to communicate with the DBMS."
 ],
 [
  "Risposta corretta! UPDATE appartiene al DML perché modifica le tuple esistenti.",
  "Correct! UPDATE belongs to DML because it modifies existing tuples."
 ],
 [
  "La modalità a schermo intero non è disponibile in questo browser. Prova il comando del browser (F11).",
  "Full-screen mode is not available in this browser. Try the browser's full-screen shortcut (F11)."
 ],
 [
  "Query troppo lunga per questo laboratorio.",
  "Query too long for this lab."
 ],
 [
  "Query troppo complessa.",
  "Query too complex."
 ],
 [
  "Attributi duplicati nel vincolo.",
  "Duplicate attributes in the constraint."
 ],
 [
  "Azione referenziale non valida o duplicata.",
  "Invalid or duplicate referential action."
 ],
 [
  "Azione referenziale non supportata.",
  "Unsupported referential action."
 ],
 [
  "Atteso un numero intero.",
  "Expected an integer."
 ],
 [
  "Valore numerico atteso.",
  "Expected a numeric value."
 ],
 [
  "DEFAULT richiede un valore letterale nel laboratorio.",
  "DEFAULT requires a literal value in this lab."
 ],
 [
  "Una tabella può avere una sola PRIMARY KEY.",
  "A table can have only one PRIMARY KEY."
 ],
 [
  "Precisione o scala DECIMAL non valida.",
  "Invalid DECIMAL precision or scale."
 ],
 [
  "Definisci almeno una colonna.",
  "Define at least one column."
 ],
 [
  "Numero di attributi della FK non corrispondente.",
  "Number of FK attributes does not match."
 ],
 [
  "La FK deve riferirsi a una chiave primaria o UNIQUE.",
  "The FK must reference a primary or UNIQUE key."
 ],
 [
  "Scrivi almeno un comando CREATE TABLE.",
  "Write at least one CREATE TABLE statement."
 ]
];
  const extra=[['Evoluzione del database','Database evolution','Évolution de la base de données'],['Stato iniziale','Initial state','État initial'],['Stato finale','Final state','État final'],['Comando rifiutato','Statement rejected','Instruction rejetée'],['✓ Comandi eseguiti','✓ Statements executed','✓ Instructions exécutées'],['Da correggere','Needs correction','À corriger'],['Errore SQL','SQL error','Erreur SQL'],['Nessuna modifica applicata.','No changes applied.','Aucune modification appliquée.'],['Indici','Indexes','Index'],['Modifica dei dati','Data modification','Modification des données']];extra.push(...[["Modifiche a dati e tabelle", "Data and table changes", "Modification des données et tables"], ["Creazione e chiavi", "Creation and keys", "Création et clés"], ["Interrogazioni SQL", "SQL queries", "Requêtes SQL"], ["Aggregazioni", "Aggregations", "Agrégations"], ["JOIN e sottoquery", "JOINs and subqueries", "JOIN et sous-requêtes"], ["Risultato della query", "Query result", "Résultat de la requête"], ["Risultato della tua query", "Your query result", "Résultat de ta requête"], ["Risultato effettivo della query", "Actual query result", "Résultat effectif de la requête"], ["Simulazione del filtro WHERE", "WHERE filter simulation", "Simulation du filtre WHERE"], ["Simulazione DISTINCT", "DISTINCT simulation", "Simulation DISTINCT"], ["Righe incluse", "Included rows", "Lignes incluses"], ["Righe escluse", "Excluded rows", "Lignes exclues"], ["Risultati selezionati", "Selected results", "Résultats sélectionnés"], ["Solo righe valide", "Actual result", "Résultat effectif"], ["Tutte le righe visualizzate", "All rows displayed", "Toutes les lignes affichées"], ["Nessuna riga corrisponde alla query.", "No rows match the query.", "Aucune ligne ne correspond à la requête."], ["Esegui una query per vedere il risultato.", "Run a query to see its result.", "Exécute une requête pour voir son résultat."], ["Motore SQL didattico locale · SELECT · Ctrl+Invio: esegui", "Local SQL learning engine · SELECT · Ctrl+Enter: run", "Moteur SQL pédagogique local · SELECT · Ctrl+Entrée : exécuter"], ["Ordine logico generale →", "General logical order →", "Ordre logique général →"], ["Corretto! La tua query soddisfa la consegna. Sono accettate anche query equivalenti.", "Correct! Your query meets the requirements. Equivalent queries are accepted.", "Correct ! Ta requête respecte la consigne. Les requêtes équivalentes sont acceptées."], ["Soluzione di esempio mostrata. Puoi provare a riscriverla o usare una variante equivalente.", "Example solution displayed. Try rewriting it or using an equivalent query.", "Solution proposée affichée. Essaie de la réécrire ou d’utiliser une requête équivalente."], ["La query contiene un errore oppure utilizza una funzione non supportata.", "The query contains an error or uses an unsupported function.", "La requête contient une erreur ou utilise une fonction non prise en charge."], ["Errore durante l’esecuzione.", "Execution error.", "Erreur lors de l’exécution."], ["La consegna richiede una tabella nella clausola FROM.", "The task requires a table in FROM.", "La consigne exige une table dans FROM."], ["Per questa consegna utilizza WHERE.", "Use WHERE for this task.", "Utilise WHERE pour cet exercice."], ["Elimina le ripetizioni con DISTINCT.", "Remove duplicates with DISTINCT.", "Élimine les doublons avec DISTINCT."], ["Specifica l’ordinamento con ORDER BY.", "Specify sorting with ORDER BY.", "Précise le tri avec ORDER BY."], ["Usa LIMIT per limitare il risultato.", "Use LIMIT to limit the result.", "Utilise LIMIT pour limiter le résultat."], ["Controlla i nomi delle colonne e gli alias richiesti dalla consegna.", "Check the required column names and aliases.", "Vérifie les noms de colonnes et alias demandés."], ["I valori o il loro ordinamento non corrispondono alla consegna.", "The values or their order do not match the requirements.", "Les valeurs ou leur ordre ne correspondent pas à la consigne."], ["Il numero di righe è corretto, ma alcuni valori o colonne non corrispondono.", "The row count is correct, but some values or columns do not match.", "Le nombre de lignes est correct, mais certaines valeurs ou colonnes ne correspondent pas."], ["Non è una query valida.", "This is not a valid query.", "Cette requête n’est pas valide."], ["SELECT * richiede una tabella.", "SELECT * requires a table.", "SELECT * nécessite une table."], ["Espressione non supportata.", "Unsupported expression.", "Expression non prise en charge."], ["Troppe sottoquery annidate.", "Too many nested subqueries.", "Trop de sous-requêtes imbriquées."], ["LIMIT e OFFSET richiedono interi non negativi.", "LIMIT and OFFSET require non-negative integers.", "LIMIT et OFFSET exigent des entiers positifs ou nuls."], ["Usa HAVING, non WHERE, per filtrare un’aggregazione.", "Use HAVING, not WHERE, to filter an aggregate.", "Utilise HAVING et non WHERE pour filtrer une agrégation."], ["Schema", "Schema", "Schéma"], ["Dati", "Data", "Données"], ["Risultato", "Result", "Résultat"], ["Motore SQL didattico locale", "Local SQL learning engine", "Moteur SQL pédagogique local"], ["Esplora il database", "Explore the database", "Explorer la base de données"], ["PK: id in entrambe · FK: ordini.cliente_id → clienti.id", "PK: id in both · FK: ordini.cliente_id → clienti.id", "PK : id dans les deux · FK : ordini.cliente_id → clienti.id"], ["Risultati", "Results", "Résultats"], ["Esegui", "Run", "Exécuter"], ["Verifica query", "Check query", "Vérifier la requête"], ["Continua →", "Continue →", "Continuer →"], ["● In modifica", "● Editing", "● Modification"], ["● Editor SQL", "● SQL editor", "● Éditeur SQL"], ["✓ Query eseguita", "✓ Query executed", "✓ Requête exécutée"], ["✓ Risposta corretta", "✓ Correct answer", "✓ Réponse correcte"], ["Scrivi la query SQL", "Write the SQL query", "Écris la requête SQL"], ["Scrivi qui il tuo comando SQL...", "Write your SQL statement here...", "Écris ton instruction SQL ici..."], ["Supporto all’esercizio", "Exercise support", "Aide à l’exercice"], ["Strumenti di scrittura SQL", "SQL writing tools", "Outils de rédaction SQL"], ["Editor SQL e risultati", "SQL editor and results", "Éditeur SQL et résultats"], ["Ripeti ricerca", "Repeat search", "Relancer la recherche"]]);const dict=new Map([...(lang==='en'?pairsEN:pairs),...extra.map(([it,en,fr])=>[it,lang==='en'?en:fr])]);
  for(const [it,en,fr] of [
    ['● Esercitazione guidata','● Guided practice','● Exercice guidé'],
    ['● Sfida autonoma','● Independent challenge','● Défi autonome'],
    ['Concetti prima della sintassi','Concepts before syntax','Les concepts avant la syntaxe'],
    ['Nullable','Nullable','Nullable']
  ])dict.set(it,lang==='en'?en:fr);
  const rules=[
    [/^Lezione (\d+) di (\d+) — (.+)$/u,(_,a,b,c)=>`Leçon ${a} sur ${b} — ${c}`],
    [/^● Passo (\d+) di (\d+)$/u,(_,a,b)=>`● Étape ${a} sur ${b}`],
    [/^Passaggio (\d+) di (\d+)$/u,(_,a,b)=>`Étape ${a} sur ${b}`],
    [/^Passaggio (\d+): (.+)$/u,(_,a,b)=>`Étape ${a} : ${b}`],
    [/^(\d+) passi$/u,(_,n)=>`${n} étapes`],
    [/^(\d+\s*\/\s*\d+) attività completate$/u,(_,n)=>`${n} activités terminées`],
    [/^(\d+\s*\/\s*\d+) attività$/u,(_,n)=>`${n} activités`],
    [/^(\d+\s*\/\s*\d+) lezioni completate$/u,(_,n)=>`${n} leçons terminées`],
    [/^(\d+) (?:tabella|tabelle) · (\d+) (?:attributo|attributi) · 0 tuple$/u,(_,a,b)=>`${a} ${a==='1'?'table':'tables'} · ${b} ${b==='1'?'attribut':'attributs'} · 0 tuple`],
    [/^(\d+) (?:attributo|attributi) · 0 tuple$/u,(_,n)=>`${n} ${n==='1'?'attribut':'attributs'} · 0 tuple`],
    [/^prodotti · grado 3 · cardinalità (\d+)$/u,(_,n)=>`prodotti · degré 3 · cardinalité ${n}`],
    [/^Vincoli referenziali · (\d+)$/u,(_,n)=>`Contraintes référentielles · ${n}`],
    [/^PK composta (.+)$/u,(_,a)=>`PK composée ${a}`],
    [/^Suggerimento: (.+)$/us,(_,a)=>`Conseil : ${a}`],
    [/^Atteso (.+), trovato (.+)\.$/u,(_,a,b)=>`${a} attendu, ${b==='<fine query>'?'fin de requête':b.replace('<fine query>','fin de requête')} trouvé.`],
    [/^Atteso un nome di tabella, colonna o alias; trovato (.+)\.$/u,(_,a)=>`Nom de table, de colonne ou alias attendu ; ${a.replace('<fine query>','fin de requête')} trouvé.`],
    [/^Simbolo non riconosciuto vicino a: (.+)$/us,(_,a)=>`Symbole non reconnu près de : ${a}`],
    [/^Identificatore riservato: (.+)$/u,(_,a)=>`Identifiant réservé : ${a}`],
    [/^Tabella duplicata: (.+)$/u,(_,a)=>`Table en double : ${a}`],
    [/^Colonna duplicata: (.+)$/u,(_,a)=>`Colonne en double : ${a}`],
    [/^Tipo non supportato: (.+)$/u,(_,a)=>`Type non pris en charge : ${a}`],
    [/^Lunghezza non valida per (.+)$/u,(_,a)=>`Longueur invalide pour ${a}`],
    [/^Parametri non supportati per (.+)$/u,(_,a)=>`Paramètres non pris en charge pour ${a}`],
    [/^Vincolo non supportato: (.+)$/u,(_,a)=>`Contrainte non prise en charge : ${a}`],
    [/^Vincolo duplicato per (.+)$/u,(_,a)=>`Contrainte en double pour ${a}`],
    [/^Colonna inesistente: (.+)$/u,(_,a)=>`Colonne inexistante : ${a}`],
    [/^DEFAULT NULL incompatibile con NOT NULL: (.+)$/u,(_,a)=>`DEFAULT NULL incompatible avec NOT NULL : ${a}`],
    [/^DEFAULT incompatibile con (.+) per (.+)$/u,(_,a,b)=>`DEFAULT incompatible avec ${a} pour ${b}`],
    [/^Crea prima la tabella referenziata (.+)\.$/u,(_,a)=>`Créez d’abord la table référencée ${a}.`],
    [/^Tipi incompatibili nella FK: (.+) e (.+)$/u,(_,a,b)=>`Types incompatibles dans la FK : ${a} et ${b}`],
    [/^SET NULL richiede una FK nullable: (.+)$/u,(_,a)=>`SET NULL exige une FK nullable : ${a}`]
  ];
  const rulesEN=[
    [/^Lezione (\d+) di (\d+) — (.+)$/u,(_,a,b,c)=>`Lesson ${a} of ${b} — ${c}`],
    [/^● Passo (\d+) di (\d+)$/u,(_,a,b)=>`● Step ${a} of ${b}`],
    [/^Passaggio (\d+) di (\d+)$/u,(_,a,b)=>`Step ${a} of ${b}`],
    [/^Passaggio (\d+): (.+)$/u,(_,a,b)=>`Step ${a}: ${b}`],
    [/^(\d+) passi$/u,(_,n)=>`${n} steps`],
    [/^(\d+\s*\/\s*\d+) attività completate$/u,(_,n)=>`${n} activities completed`],
    [/^(\d+\s*\/\s*\d+) attività$/u,(_,n)=>`${n} activities`],
    [/^(\d+\s*\/\s*\d+) lezioni completate$/u,(_,n)=>`${n} lessons completed`],
    [/^(\d+) (?:tabella|tabelle) · (\d+) (?:attributo|attributi) · 0 tuple$/u,(_,a,b)=>`${a} ${a==='1'?'table':'tables'} · ${b} ${b==='1'?'attribute':'attributes'} · 0 tuples`],
    [/^(\d+) (?:attributo|attributi) · 0 tuple$/u,(_,n)=>`${n} ${n==='1'?'attribute':'attributes'} · 0 tuples`],
    [/^prodotti · grado 3 · cardinalità (\d+)$/u,(_,n)=>`prodotti · degree 3 · cardinality ${n}`],
    [/^Vincoli referenziali · (\d+)$/u,(_,n)=>`Referential constraints · ${n}`],
    [/^PK composta (.+)$/u,(_,a)=>`Composite PK ${a}`],
    [/^Suggerimento: (.+)$/us,(_,a)=>`Hint: ${a}`],
    [/^Atteso (.+), trovato (.+)\.$/u,(_,a,b)=>`Expected ${a}, found ${b.replace('<fine query>','end of query')}.`],
    [/^Atteso un nome di tabella, colonna o alias; trovato (.+)\.$/u,(_,a)=>`Expected a table, column or alias name; found ${a.replace('<fine query>','end of query')}.`],
    [/^Simbolo non riconosciuto vicino a: (.+)$/us,(_,a)=>`Unrecognised symbol near: ${a}`],
    [/^Identificatore riservato: (.+)$/u,(_,a)=>`Reserved identifier: ${a}`],
    [/^Tabella duplicata: (.+)$/u,(_,a)=>`Duplicate table: ${a}`],
    [/^Colonna duplicata: (.+)$/u,(_,a)=>`Duplicate column: ${a}`],
    [/^Tipo non supportato: (.+)$/u,(_,a)=>`Unsupported type: ${a}`],
    [/^Lunghezza non valida per (.+)$/u,(_,a)=>`Invalid length for ${a}`],
    [/^Parametri non supportati per (.+)$/u,(_,a)=>`Unsupported parameters for ${a}`],
    [/^Vincolo non supportato: (.+)$/u,(_,a)=>`Unsupported constraint: ${a}`],
    [/^Vincolo duplicato per (.+)$/u,(_,a)=>`Duplicate constraint for ${a}`],
    [/^Colonna inesistente: (.+)$/u,(_,a)=>`Unknown column: ${a}`],
    [/^DEFAULT NULL incompatibile con NOT NULL: (.+)$/u,(_,a)=>`DEFAULT NULL incompatible with NOT NULL: ${a}`],
    [/^DEFAULT incompatibile con (.+) per (.+)$/u,(_,a,b)=>`DEFAULT incompatible with ${a} for ${b}`],
    [/^Crea prima la tabella referenziata (.+)\.$/u,(_,a)=>`Create the referenced table ${a} first.`],
    [/^Tipi incompatibili nella FK: (.+) e (.+)$/u,(_,a,b)=>`Incompatible FK types: ${a} and ${b}`],
    [/^SET NULL richiede una FK nullable: (.+)$/u,(_,a)=>`SET NULL requires a nullable FK: ${a}`]
  ];
  const queryRules=[
    [/^Risultato del passaggio · (.+)$/u,(_,a)=>lang==='en'?`Step result · ${a}`:`Résultat de l’étape · ${a}`],
    [/^Tabella di partenza · (.+)$/u,(_,a)=>lang==='en'?`Source table · ${a}`:`Table source · ${a}`],
    [/^(\d+) (?:riga|righe)$/u,(_,a)=>lang==='en'?`${a} ${a==='1'?'row':'rows'}`:`${a} ${a==='1'?'ligne':'lignes'}`],
    [/^(\d+) valide · (\d+) escluse$/u,(_,a,b)=>lang==='en'?`${a} included · ${b} excluded`:`${a} incluses · ${b} exclues`],
    [/^Righe (\d+)–(\d+) di (\d+)$/u,(_,a,b,c)=>lang==='en'?`Rows ${a}–${b} of ${c}`:`Lignes ${a}–${b} sur ${c}`],
    [/^Query eseguita: (\d+) righe, (\d+) colonne\. Premi «Verifica query» per controllare la consegna\.$/u,(_,a,b)=>lang==='en'?`Query executed: ${a} rows, ${b} columns. Click Check query to validate your answer.`:`Requête exécutée : ${a} lignes, ${b} colonnes. Clique sur Vérifier la requête pour contrôler ta réponse.`],
    [/^La query restituisce (\d+) colonne; ne sono richieste (\d+)\.$/u,(_,a,b)=>lang==='en'?`The query returns ${a} columns; ${b} are required.`:`La requête renvoie ${a} colonnes ; ${b} sont demandées.`],
    [/^Hai ottenuto (\d+) righe; il risultato atteso ne contiene (\d+)\. Controlla i filtri\.$/u,(_,a,b)=>lang==='en'?`You obtained ${a} rows; ${b} are expected. Check the filters.`:`Tu as obtenu ${a} lignes ; ${b} sont attendues. Vérifie les filtres.`],
    [/^Colonna sconosciuta: (.+)\.$/u,(_,a)=>lang==='en'?`Unknown column: ${a}.`:`Colonne inconnue : ${a}.`],
    [/^Tabella sconosciuta: (.+)\.$/u,(_,a)=>lang==='en'?`Unknown table: ${a}.`:`Table inconnue : ${a}.`],
    [/^Colonna ambigua: (.+)\. Specifica la tabella\.$/u,(_,a)=>lang==='en'?`Ambiguous column: ${a}. Qualify it with the table name.`:`Colonne ambiguë : ${a}. Précise la table.`],
    [/^Clausola non supportata o elemento inatteso: (.+)\.$/u,(_,a)=>lang==='en'?`Unsupported clause or unexpected token: ${a}.`:`Clause non prise en charge ou élément inattendu : ${a}.`],
    [/^Espressione non valida vicino a (.+)\.$/u,(_,a)=>lang==='en'?`Invalid expression near ${a}.`:`Expression invalide près de ${a}.`],
    [/^Funzione non supportata: (.+)\.$/u,(_,a)=>lang==='en'?`Unsupported function: ${a}.`:`Fonction non prise en charge : ${a}.`],
    [/^Alias duplicato: (.+)\.$/u,(_,a)=>lang==='en'?`Duplicate alias: ${a}.`:`Alias en double : ${a}.`]
  ];
  for(const [it,en,fr] of [
    ['La sottoquery IN deve restituire una colonna.','The IN subquery must return one column.','La sous-requête IN doit renvoyer une colonne.'],
    ['La sottoquery scalare deve avere una colonna.','A scalar subquery must return one column.','Une sous-requête scalaire doit renvoyer une colonne.'],
    ['La sottoquery scalare restituisce più di una riga.','The scalar subquery returns more than one row.','La sous-requête scalaire renvoie plus d’une ligne.'],
    ['Troppe sottoquery annidate.','Too many nested subqueries.','Trop de sous-requêtes imbriquées.'],
    ['Usa HAVING, non WHERE, per filtrare un’aggregazione.','Use HAVING, not WHERE, to filter an aggregate.','Utilise HAVING et non WHERE pour filtrer un agrégat.'],
    ['Funzione di aggregazione non ammessa in questa clausola.','Aggregate function not allowed in this clause.','Fonction d’agrégation interdite dans cette clause.'],
    ['Solo COUNT(*) supporta questo argomento.','Only COUNT(*) supports this argument.','Seul COUNT(*) accepte cet argument.'],
    ['Espressione non supportata.','Unsupported expression.','Expression non prise en charge.'],
    ['* può essere utilizzato in SELECT o COUNT(*).','* may be used in SELECT or COUNT(*).','* peut être utilisé dans SELECT ou COUNT(*).'],
    ['SELECT * richiede una tabella.','SELECT * requires a table.','SELECT * nécessite une table.'],
    ['Risultato intermedio troppo grande.','Intermediate result is too large.','Résultat intermédiaire trop volumineux.'],
    ['Query troppo complessa.','Query too complex.','Requête trop complexe.'],
    ['Query troppo lunga per questo laboratorio.','Query too long for this lab.','Requête trop longue pour ce laboratoire.'],
    ['LIMIT e OFFSET richiedono interi non negativi.','LIMIT and OFFSET require non-negative integers.','LIMIT et OFFSET exigent des entiers non négatifs.'],
    ['Collega le tabelle con JOIN e ON.','Join the tables using JOIN and ON.','Relie les tables avec JOIN et ON.'],
    ['Raggruppa i risultati con GROUP BY.','Group the results using GROUP BY.','Regroupe les résultats avec GROUP BY.'],
    ['Usa HAVING per filtrare i gruppi.','Use HAVING to filter groups.','Utilise HAVING pour filtrer les groupes.'],
    ['La consegna richiede una sottoquery.','This exercise requires a subquery.','Cet exercice exige une sous-requête.'],
    ['Per questa sfida usa IN con una sottoquery.','Use IN with a subquery for this challenge.','Utilise IN avec une sous-requête pour ce défi.'],
    ['Schema relazionale','Relational schema','Schéma relationnel'],
    ['Diagramma delle tabelle e dei vincoli referenziali','Diagram of tables and referential constraints','Diagramme des tables et contraintes référentielles']
  ])dict.set(it,lang==='en'?en:fr);
  queryRules.push([/^Usa (.+) per svolgere questo esercizio\.$/u,(_,a)=>lang==='en'?`Use ${a} to complete this exercise.`:`Utilise ${a} pour réaliser cet exercice.`],[/^Usa (.+) JOIN come richiesto\.$/u,(_,a)=>lang==='en'?`Use ${a} JOIN as requested.`:`Utilise ${a} JOIN comme demandé.`],[/^(COUNT|SUM|AVG|MIN|MAX) richiede un argomento\.$/u,(_,a)=>lang==='en'?`${a} requires one argument.`:`${a} exige un argument.`]);
  function t(s){if(lang==='it'||typeof s!=='string')return s;const trimmed=s.trim();if(!trimmed)return s;let value=dict.get(trimmed);if(value===undefined){for(const [r,fn] of [...queryRules,...(lang==='en'?rulesEN:rules)]){const m=trimmed.match(r);if(m){value=fn(...m);break;}}}return value===undefined?s:s.replace(trimmed,()=>value);}
  // Chrome labels and accessible names are localised after UI updates. Exclude source code and table data.
  function localize(root){if(lang==='it')return;const excluded='pre,textarea,code,.diagram-name,.diagram-title,.diagram-type,.lab-field-name,.lab-table header strong,.lab-data th,.lab-data td:not(:has(.lab-empty-data)),.intro-rel td,.intro-rel th,.intro-quiz [data-choice]';
    function textNode(n){const p=n.parentElement;if(!p||p.closest(excluded)||p.closest('script,style,#languageMenu'))return;const translated=t(n.nodeValue);if(translated!==n.nodeValue)n.nodeValue=translated;}
    function attrs(el){if(el.closest('script,style,#languageMenu,.lab-field-name,.diagram-name,.diagram-title'))return;for(const attr of ['aria-label','title','placeholder']){const a=el.getAttribute(attr);if(a!==null){const v=t(a);if(v!==a)el.setAttribute(attr,v);}}}
    if(root.nodeType===3){textNode(root);return;}if(root.nodeType!==1)return;attrs(root);const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(walker.nextNode())textNode(walker.currentNode);root.querySelectorAll('[title],[aria-label],[placeholder]').forEach(attrs);
  }
  function init(){const menu=document.getElementById('languageMenu'),trigger=document.getElementById('languageTrigger'),list=document.getElementById('languageList');document.title=t(document.title);document.getElementById('languageCode').textContent=lang.toUpperCase();trigger.title=lang==='en'?'Change language':lang==='fr'?'Changer de langue':'Cambia lingua';trigger.setAttribute('aria-label',trigger.title);list.querySelector('.language-heading').textContent=lang==='en'?'Language':lang==='fr'?'Langue':'Lingua';list.querySelectorAll('[data-language]').forEach(b=>{const selected=b.dataset.language===lang;b.setAttribute('aria-pressed',String(selected));b.querySelector('.language-check').textContent=selected?'✓':'';b.onclick=()=>{if(b.dataset.language===lang){menu.open=false;return;}try{localStorage.setItem(key,b.dataset.language);}catch{}const url=new URL(location.href);url.searchParams.set('lang',b.dataset.language);url.searchParams.set('riprendi','1');location.assign(url);};});document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false;});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;trigger.focus();}});
    if(lang!=='it'){localize(document.body);const observer=new MutationObserver(records=>{for(const r of records){if(r.type==='characterData'){localize(r.target);}else if(r.type==='attributes'){localize(r.target);}else for(const n of r.addedNodes)localize(n);}});observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','placeholder']});}
  }
  const uiMessages={
  "sql.chain": [
    "Confronti concatenati non supportati: usa AND per combinare due condizioni (es. a = b AND b = c).",
    "Chained comparisons are not supported: use AND to combine two conditions (e.g. a = b AND b = c).",
    "Comparaisons enchaînées non prises en charge : utilise AND pour combiner deux conditions (ex. a = b AND b = c)."
  ],
  "sql.types": [
    "Attenzione: stai confrontando un numero con una stringa. Nel simulatore non sono uguali: per un numero non usare gli apici.",
    "Warning: you are comparing a number with a string. They are not equal in this simulator; omit quotes around numbers.",
    "Attention : tu compares un nombre à une chaîne. Ils ne sont pas égaux dans ce simulateur ; retire les apostrophes autour des nombres."
  ],
  "sql.zero": [
    "Attenzione: la divisione o il resto per zero restituiscono NULL in questo simulatore. Altri DBMS possono segnalare un errore.",
    "Warning: division or remainder by zero returns NULL in this simulator. Other DBMSs may report an error.",
    "Attention : la division ou le reste par zéro renvoie NULL dans ce simulateur. D’autres SGBD peuvent signaler une erreur."
  ],
  "sql.expression": [
    "espressione",
    "expression",
    "expression"
  ],
  "sql.dialect": [
    "Il laboratorio usa un motore SQL didattico personalizzato, non un DBMS completo. Si ispira allo standard SQL e ad alcuni dialetti: i confronti numero/stringa non convertono automaticamente i tipi, la divisione tra interi restituisce un decimale (7 / 2 = 3.5, come in MySQL, mentre PostgreSQL, SQLite e SQL Server restituiscono 3) e la divisione per zero restituisce NULL con un avviso.",
    "This lab uses a custom educational SQL engine, not a full DBMS. It draws on standard SQL and selected dialects: number/string comparisons do not coerce types automatically, dividing integers returns a decimal (7 / 2 = 3.5, as in MySQL, whereas PostgreSQL, SQLite and SQL Server return 3), and division by zero returns NULL with a warning.",
    "Ce laboratoire utilise un moteur SQL pédagogique personnalisé, et non un SGBD complet. Il s’inspire du SQL standard et de certains dialectes : les comparaisons nombre/chaîne ne convertissent pas automatiquement les types, la division entre entiers renvoie un décimal (7 / 2 = 3.5, comme dans MySQL, alors que PostgreSQL, SQLite et SQL Server renvoient 3) et la division par zéro renvoie NULL avec un avertissement."
  ],
  "meta.duration": [
    "Durata spiegazione",
    "Lesson duration",
    "Durée de l’explication"
  ],
  "meta.durationHint": [
    "Stima per spiegazione e visualizzazioni, escluse esercitazione e sfida.",
    "Estimated time for explanations and visualisations, excluding practice and challenge.",
    "Estimation pour les explications et visualisations, hors exercice et défi."
  ],
  "quiz.select": [
    "Seleziona una risposta.",
    "Select an answer.",
    "Sélectionne une réponse."
  ],
  "quiz.incorrect": [
    "Non è corretto. Rileggi la spiegazione e riprova.",
    "Not correct. Review the explanation and try again.",
    "Ce n’est pas correct. Relis l’explication et réessaie."
  ],
  "quiz.correctPractice": [
    "Risposta corretta! SQL è il linguaggio dichiarativo con cui si comunica con il DBMS.",
    "Correct! SQL is the declarative language used to communicate with a DBMS.",
    "Bonne réponse ! SQL est le langage déclaratif utilisé pour communiquer avec un SGBD."
  ],
  "quiz.correctChallenge": [
    "Risposta corretta! UPDATE appartiene al DML perché modifica le tuple esistenti.",
    "Correct! UPDATE belongs to DML because it modifies existing rows.",
    "Bonne réponse ! UPDATE appartient au DML car il modifie les tuples existants."
  ]
};
  Object.assign(uiMessages, {
  "ui.riduci.codice": [
    "Riduci codice",
    "Collapse code",
    "Réduire le code"
  ],
  "ui.espandi.codice": [
    "Espandi codice",
    "Expand code",
    "Agrandir le code"
  ],
  "ui.ripristina.l.altezza.standard": [
    "Ripristina l’altezza standard",
    "Restore standard height",
    "Rétablir la hauteur standard"
  ],
  "ui.adatta.l.editor.al.codice": [
    "Adatta l’editor al codice",
    "Fit editor to code",
    "Adapter l’éditeur au code"
  ],
  "ui.quiz.fondamenti.sql": [
    "Quiz · Fondamenti SQL",
    "Quiz · SQL fundamentals",
    "Quiz · Fondamentaux SQL"
  ],
  "ui.laboratorio.visuale": [
    "Laboratorio visuale",
    "Visual lab",
    "Laboratoire visuel"
  ],
  "ui.quiz.sui.fondamenti.sql": [
    "Quiz sui fondamenti SQL",
    "SQL fundamentals quiz",
    "Quiz sur les fondamentaux SQL"
  ],
  "ui.editor.sql.e.risultati": [
    "Editor SQL e risultati",
    "SQL editor and results",
    "Éditeur SQL et résultats"
  ],
  "ui.solo.righe.valide": [
    "Solo righe valide",
    "Actual result",
    "Résultat effectif"
  ],
  "ui.percorso.della.lezione": [
    "Percorso della lezione",
    "Lesson roadmap",
    "Parcours de la leçon"
  ],
  "ui.indietro": [
    "← Indietro",
    "← Back",
    "← Retour"
  ],
  "ui.esegui": [
    "Esegui",
    "Run",
    "Exécuter"
  ],
  "ui.esercitazione": [
    "Esercitazione →",
    "Practice →",
    "Exercice →"
  ],
  "ui.avanti": [
    "Avanti →",
    "Next →",
    "Suivant →"
  ],
  "ui.esercitazione.guidata": [
    "Esercitazione guidata",
    "Guided practice",
    "Exercice guidé"
  ],
  "ui.sfida.autonoma": [
    "Sfida autonoma",
    "Independent challenge",
    "Défi autonome"
  ],
  "ui.completata": [
    "✓ Completata",
    "✓ Completed",
    "✓ Terminée"
  ],
  "ui.da.completare": [
    "Da completare",
    "Not completed",
    "À terminer"
  ],
  "ui.completa.la.query": [
    "Completa la query",
    "Complete the query",
    "Complétez la requête"
  ],
  "ui.scrivi.la.query": [
    "Scrivi la query",
    "Write the query",
    "Écrivez la requête"
  ],
  "ui.usa.la.struttura.proposta": [
    "Usa la struttura proposta",
    "Use the provided structure",
    "Utilisez la structure proposée"
  ],
  "ui.risolvi.in.autonomia": [
    "Risolvi in autonomia",
    "Solve independently",
    "Résolvez en autonomie"
  ],
  "ui.in.modifica": [
    "● In modifica",
    "● Editing",
    "● Modification"
  ],
  "ui.editor.sql": [
    "● Editor SQL",
    "● SQL editor",
    "● Éditeur SQL"
  ],
  "ui.continua": [
    "Continua →",
    "Continue →",
    "Continuer →"
  ],
  "ui.verifica.query": [
    "Verifica query",
    "Check query",
    "Vérifier la requête"
  ],
  "ui.query.eseguita": [
    "✓ Query eseguita",
    "✓ Query executed",
    "✓ Requête exécutée"
  ],
  "ui.soluzione.di.esempio.mostrata.puoi.provare.a": [
    "Soluzione di esempio mostrata. Puoi provare a riscriverla o usare una variante equivalente.",
    "Example solution displayed. Try rewriting it or using an equivalent query.",
    "Solution proposée affichée. Essaie de la réécrire ou d’utiliser une requête équivalente."
  ],
  "ui.da.correggere": [
    "Da correggere",
    "Needs correction",
    "À corriger"
  ],
  "ui.risposta.corretta": [
    "✓ Risposta corretta",
    "✓ Correct answer",
    "✓ Réponse correcte"
  ],
  "ui.corretto.la.tua.query.soddisfa.la.consegna": [
    "Corretto! La tua query soddisfa la consegna. Sono accettate anche query equivalenti.",
    "Correct! Your query meets the requirements. Equivalent queries are accepted.",
    "Correct ! Ta requête respecte la consigne. Les requêtes équivalentes sont acceptées."
  ],
  "ui.errore.sql": [
    "Errore SQL",
    "SQL error",
    "Erreur SQL"
  ],
  "ui.la.modalita.a.schermo.intero.non.e": [
    "La modalità a schermo intero non è disponibile in questo browser. Prova il comando del browser (F11).",
    "Full-screen mode is not available in this browser. Try the browser's full-screen shortcut (F11).",
    "Le plein écran n’est pas disponible dans ce navigateur. Essayez la commande du navigateur (F11)."
  ],
  "ui.esci.da.schermo.intero": [
    "Esci da schermo intero",
    "Exit full screen",
    "Quitter le plein écran"
  ],
  "ui.schermo.intero": [
    "Schermo intero",
    "Full screen",
    "Plein écran"
  ],
  "ui.create.table.definisce.lo.schema.non.inserisce": [
    "CREATE TABLE definisce lo schema, non inserisce dati.",
    "CREATE TABLE defines the schema; it does not insert data.",
    "CREATE TABLE définit le schéma, sans insérer de données."
  ],
  "ui.anteprima.live": [
    "● Anteprima live",
    "● Live preview",
    "● Aperçu en direct"
  ],
  "ui.definizione.in.corso": [
    "● Definizione in corso",
    "● Definition in progress",
    "● Définition en cours"
  ],
  "ui.schema.creato": [
    "✓ Schema creato",
    "✓ Schema created",
    "✓ Schéma créé"
  ],
  "ui.soluzione.mostrata": [
    "Soluzione mostrata.",
    "Solution displayed.",
    "Solution affichée."
  ],
  "ui.definizione.valida.verifica.ora.la.consegna": [
    "Definizione valida. Verifica ora la consegna.",
    "Valid definition. Now check your answer.",
    "Définition valide. Vérifiez maintenant votre réponse."
  ],
  "ui.controlla.nomi.ordine.degli.attributi.tipi.e": [
    "Controlla nomi, ordine degli attributi, tipi e vincoli richiesti.",
    "Check the required names, attribute order, types and constraints.",
    "Vérifiez les noms, l’ordre des attributs, les types et les contraintes demandés."
  ],
  "ui.corretto.lo.schema.rispetta.la.consegna": [
    "Corretto! Lo schema rispetta la consegna.",
    "Correct! The schema meets the requirements.",
    "Correct ! Le schéma respecte la consigne."
  ],
  "ui.verifica.dei.concetti": [
    "Verifica dei concetti",
    "Concept check",
    "Vérification des concepts"
  ],
  "ui.verifica.le.conoscenze": [
    "Verifica le conoscenze",
    "Check your knowledge",
    "Vérifiez vos connaissances"
  ],
  "ui.metti.alla.prova.le.conoscenze": [
    "Metti alla prova le conoscenze",
    "Test your knowledge",
    "Testez vos connaissances"
  ],
  "ui.esercitazione.guidata.quiz": [
    "ESERCITAZIONE GUIDATA · QUIZ",
    "GUIDED PRACTICE · QUIZ",
    "EXERCICE GUIDÉ · QUIZ"
  ],
  "ui.sfida.autonoma.quiz": [
    "SFIDA AUTONOMA · QUIZ",
    "INDEPENDENT CHALLENGE · QUIZ",
    "DÉFI AUTONOME · QUIZ"
  ],
  "ui.esercitazione.guidata.2": [
    "● Esercitazione guidata",
    "● Guided practice",
    "● Exercice guidé"
  ],
  "ui.sfida.autonoma.2": [
    "● Sfida autonoma",
    "● Independent challenge",
    "● Défi autonome"
  ],
  "ui.suggerimento": [
    "Suggerimento",
    "Hint",
    "Conseil"
  ],
  "ui.verifica.risposta": [
    "Verifica risposta",
    "Check answer",
    "Vérifier la réponse"
  ],
  "ui.query.troppo.lunga.per.questo.laboratorio": [
    "Query troppo lunga per questo laboratorio.",
    "Query too long for this lab.",
    "Requête trop longue pour ce laboratoire."
  ],
  "ui.query.troppo.complessa": [
    "Query troppo complessa.",
    "Query too complex.",
    "Requête trop complexe."
  ],
  "ui.troppe.sottoquery.annidate": [
    "Troppe sottoquery annidate.",
    "Too many nested subqueries.",
    "Trop de sous-requêtes imbriquées."
  ],
  "ui.puo.essere.utilizzato.in.select.o.count": [
    "* può essere utilizzato in SELECT o COUNT(*).",
    "* may be used in SELECT or COUNT(*).",
    "* peut être utilisé dans SELECT ou COUNT(*)."
  ],
  "ui.la.sottoquery.in.deve.restituire.una.colonna": [
    "La sottoquery IN deve restituire una colonna.",
    "The IN subquery must return one column.",
    "La sous-requête IN doit renvoyer une colonne."
  ],
  "ui.la.sottoquery.scalare.deve.avere.una.colonna": [
    "La sottoquery scalare deve avere una colonna.",
    "A scalar subquery must return one column.",
    "Une sous-requête scalaire doit renvoyer une colonne."
  ],
  "ui.la.sottoquery.scalare.restituisce.piu.di.una": [
    "La sottoquery scalare restituisce più di una riga.",
    "The scalar subquery returns more than one row.",
    "La sous-requête scalaire renvoie plus d’une ligne."
  ],
  "ui.funzione.di.aggregazione.non.ammessa.in.questa": [
    "Funzione di aggregazione non ammessa in questa clausola.",
    "Aggregate function not allowed in this clause.",
    "Fonction d’agrégation interdite dans cette clause."
  ],
  "ui.solo.count.supporta.questo.argomento": [
    "Solo COUNT(*) supporta questo argomento.",
    "Only COUNT(*) supports this argument.",
    "Seul COUNT(*) accepte cet argument."
  ],
  "ui.espressione.non.supportata": [
    "Espressione non supportata.",
    "Unsupported expression.",
    "Expression non prise en charge."
  ],
  "ui.risultato.intermedio.troppo.grande": [
    "Risultato intermedio troppo grande.",
    "Intermediate result is too large.",
    "Résultat intermédiaire trop volumineux."
  ],
  "ui.usa.having.non.where.per.filtrare.un": [
    "Usa HAVING, non WHERE, per filtrare un’aggregazione.",
    "Use HAVING, not WHERE, to filter an aggregate.",
    "Utilise HAVING et non WHERE pour filtrer un agrégat."
  ],
  "ui.select.richiede.una.tabella": [
    "SELECT * richiede una tabella.",
    "SELECT * requires a table.",
    "SELECT * nécessite une table."
  ],
  "ui.limit.e.offset.richiedono.interi.non.negativi": [
    "LIMIT e OFFSET richiedono interi non negativi.",
    "LIMIT and OFFSET require non-negative integers.",
    "LIMIT et OFFSET exigent des entiers non négatifs."
  ],
  "ui.attributi.duplicati.nel.vincolo": [
    "Attributi duplicati nel vincolo.",
    "Duplicate attributes in the constraint.",
    "Attributs en double dans la contrainte."
  ],
  "ui.azione.referenziale.non.valida.o.duplicata": [
    "Azione referenziale non valida o duplicata.",
    "Invalid or duplicate referential action.",
    "Action référentielle invalide ou en double."
  ],
  "ui.azione.referenziale.non.supportata": [
    "Azione referenziale non supportata.",
    "Unsupported referential action.",
    "Action référentielle non prise en charge."
  ],
  "ui.atteso.un.numero.intero": [
    "Atteso un numero intero.",
    "Expected an integer.",
    "Un entier est attendu."
  ],
  "ui.valore.numerico.atteso": [
    "Valore numerico atteso.",
    "Expected a numeric value.",
    "Une valeur numérique est attendue."
  ],
  "ui.default.richiede.un.valore.letterale.nel.laboratorio": [
    "DEFAULT richiede un valore letterale nel laboratorio.",
    "DEFAULT requires a literal value in this lab.",
    "DEFAULT exige une valeur littérale dans ce laboratoire."
  ],
  "ui.una.tabella.puo.avere.una.sola.primary": [
    "Una tabella può avere una sola PRIMARY KEY.",
    "A table can have only one PRIMARY KEY.",
    "Une table ne peut avoir qu’une seule PRIMARY KEY."
  ],
  "ui.precisione.o.scala.decimal.non.valida": [
    "Precisione o scala DECIMAL non valida.",
    "Invalid DECIMAL precision or scale.",
    "Précision ou échelle DECIMAL invalide."
  ],
  "ui.definisci.almeno.una.colonna": [
    "Definisci almeno una colonna.",
    "Define at least one column.",
    "Définissez au moins une colonne."
  ],
  "ui.numero.di.attributi.della.fk.non.corrispondente": [
    "Numero di attributi della FK non corrispondente.",
    "Number of FK attributes does not match.",
    "Le nombre d’attributs de la FK ne correspond pas."
  ],
  "ui.la.fk.deve.riferirsi.a.una.chiave": [
    "La FK deve riferirsi a una chiave primaria o UNIQUE.",
    "The FK must reference a primary or UNIQUE key.",
    "La FK doit référencer une clé primaire ou UNIQUE."
  ],
  "ui.scrivi.almeno.un.comando.create.table": [
    "Scrivi almeno un comando CREATE TABLE.",
    "Write at least one CREATE TABLE statement.",
    "Écrivez au moins une commande CREATE TABLE."
  ]
});
  function ui(id){const row=uiMessages[id];if(!row)throw Error("Unknown UI translation key: "+id);return row[allowed.indexOf(lang)];}
  return {lang,t,ui,uiKeys:Object.freeze(Object.keys(uiMessages)),applyLessons,init};
})();
