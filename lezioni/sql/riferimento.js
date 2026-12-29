/* Riferimento rapido: la forma dei comandi del corso, con nomi generici. Non contiene soluzioni. */
const dcReference=[
  [['Tabelle','Tables','Tables'],[
    ['CREATE TABLE tabella (colonna tipo vincoli, …);','Crea una tabella','Creates a table','Crée une table'],
    ['INT, DECIMAL(8,2), CHAR(8), VARCHAR(60), DATE, BOOLEAN','Tipi di dato','Data types','Types de données'],
    ['PRIMARY KEY','Chiave primaria: unica e mai NULL','Primary key: unique and never NULL','Clé primaire : unique et jamais NULL'],
    ['NOT NULL, UNIQUE, DEFAULT valore','Obbligatorio, senza doppioni, valore predefinito','Required, no duplicates, default value','Obligatoire, sans doublons, valeur par défaut'],
    ['FOREIGN KEY (colonna) REFERENCES tabella(colonna)','Collega la tabella a un’altra','Links the table to another one','Relie la table à une autre']]],
  [['Modifiche','Changes','Modifications'],[
    ['ALTER TABLE tabella ADD COLUMN colonna tipo;','Aggiunge una colonna','Adds a column','Ajoute une colonne'],
    ['ALTER TABLE tabella DROP COLUMN colonna;','Elimina una colonna','Removes a column','Supprime une colonne'],
    ['ALTER TABLE tabella RENAME TO nuovo_nome;','Cambia nome alla tabella','Renames the table','Renomme la table'],
    ['TRUNCATE TABLE tabella;','Svuota la tabella, che resta','Empties the table, which remains','Vide la table, qui reste'],
    ['DROP TABLE tabella;','Elimina la tabella e i suoi dati','Deletes the table and its data','Supprime la table et ses données'],
    ['INSERT INTO tabella (colonne) VALUES (valori);','Inserisce una riga','Inserts a row','Insère une ligne'],
    ['UPDATE tabella SET colonna = valore WHERE condizione;','Modifica le righe scelte; senza WHERE le modifica tutte','Changes the chosen rows; without WHERE, all of them','Modifie les lignes choisies ; sans WHERE, toutes'],
    ['DELETE FROM tabella WHERE condizione;','Elimina le righe scelte; senza WHERE le elimina tutte','Deletes the chosen rows; without WHERE, all of them','Supprime les lignes choisies ; sans WHERE, toutes']]],
  [['Interrogazioni','Queries','Requêtes'],[
    ['SELECT colonne FROM tabella;','Legge i dati; * indica tutte le colonne','Reads the data; * means all columns','Lit les données ; * désigne toutes les colonnes'],
    ['colonna AS nome','Dà un nome al risultato','Names the result','Donne un nom au résultat'],
    ['SELECT DISTINCT colonna','Toglie i doppioni','Removes duplicates','Supprime les doublons'],
    ['ORDER BY colonna ASC | DESC','Ordina in modo crescente o decrescente','Sorts ascending or descending','Trie par ordre croissant ou décroissant'],
    ['LIMIT n OFFSET m','Mostra n righe, dopo averne saltate m','Shows n rows after skipping m','Affiche n lignes après en avoir sauté m']]],
  [['Condizioni','Conditions','Conditions'],[
    ['WHERE condizione','Tiene solo le righe che rispettano la condizione','Keeps only the rows that match','Garde seulement les lignes qui respectent la condition'],
    ['=  <>  <  <=  >  >=','Confronti','Comparisons','Comparaisons'],
    ['AND, OR, NOT','Uniscono o negano le condizioni; le parentesi decidono l’ordine','Combine or negate conditions; parentheses set the order','Combinent ou nient les conditions ; les parenthèses fixent l’ordre'],
    ['BETWEEN a AND b','Compreso tra a e b, estremi inclusi','Between a and b, both included','Entre a et b, bornes comprises'],
    ['IN (valore1, valore2)','Uguale a uno dei valori','Equal to one of the values','Égal à l’une des valeurs'],
    ["LIKE 'M%'",'% vale qualsiasi testo, _ un solo carattere','% matches any text, _ a single character','% remplace tout texte, _ un seul caractère'],
    ['IS NULL, IS NOT NULL','Valore mancante o presente','Missing or present value','Valeur absente ou présente']]],
  [['Aggregazioni','Aggregation','Agrégations'],[
    ['COUNT(*), COUNT(colonna)','Conta le righe, oppure solo i valori non NULL','Counts the rows, or only non-NULL values','Compte les lignes, ou seulement les valeurs non NULL'],
    ['SUM, AVG, MIN, MAX','Somma, media, minimo, massimo','Sum, average, minimum, maximum','Somme, moyenne, minimum, maximum'],
    ['GROUP BY colonna','Un risultato per ogni gruppo','One result for each group','Un résultat par groupe'],
    ['HAVING condizione','Filtra i gruppi; WHERE filtra le righe','Filters groups; WHERE filters rows','Filtre les groupes ; WHERE filtre les lignes']]],
  [['JOIN e sottoquery','JOIN, subqueries','JOIN, sous-requêtes'],[
    ['a INNER JOIN b ON a.colonna = b.colonna','Solo le righe che si corrispondono','Only matching rows','Seulement les lignes qui correspondent'],
    ['LEFT JOIN, RIGHT JOIN','Anche le righe senza corrispondenza della tabella a sinistra o a destra','Also the unmatched rows of the left or right table','Aussi les lignes sans correspondance de la table de gauche ou de droite'],
    ['FULL OUTER JOIN','Le righe senza corrispondenza di entrambe','The unmatched rows of both','Les lignes sans correspondance des deux'],
    ['CROSS JOIN','Tutte le combinazioni','Every combination','Toutes les combinaisons'],
    ['WHERE colonna = (SELECT …)','Confronta con un solo valore calcolato','Compares with one computed value','Compare avec une seule valeur calculée'],
    ['IN (SELECT …), > ANY (…), > ALL (…)','Confronta con un elenco di valori','Compares with a list of values','Compare avec une liste de valeurs'],
    ['EXISTS (SELECT …)','Vero se la sottoquery trova almeno una riga','True if the subquery finds at least one row','Vrai si la sous-requête trouve au moins une ligne']]],
  [['SQL avanzato','Advanced SQL','SQL avancé'],[
    ['UNION, UNION ALL','Unisce due risultati, senza o con i doppioni','Joins two results, without or with duplicates','Réunit deux résultats, sans ou avec doublons'],
    ['INTERSECT, EXCEPT','Righe comuni; righe solo nel primo','Common rows; rows only in the first','Lignes communes ; lignes du premier seulement'],
    ['CREATE VIEW nome AS SELECT …;','Salva un’interrogazione con un nome','Saves a query under a name','Enregistre une requête sous un nom'],
    ['UPPER, LOWER, TRIM, CHAR_LENGTH','Maiuscolo, minuscolo, senza spazi ai lati, lunghezza','Uppercase, lowercase, trimmed, length','Majuscules, minuscules, sans espaces aux bords, longueur'],
    ['ROUND(numero, decimali), ABS(numero)','Arrotonda; valore assoluto','Rounds; absolute value','Arrondit ; valeur absolue'],
    ['EXTRACT(YEAR FROM data)','Prende anno, mese (MONTH) o giorno (DAY)','Takes the year, month (MONTH) or day (DAY)','Prend l’année, le mois (MONTH) ou le jour (DAY)'],
    ['COALESCE(colonna, valore)','Usa il valore quando la colonna è NULL','Uses the value when the column is NULL','Utilise la valeur quand la colonne est NULL'],
    ['CASE WHEN condizione THEN valore ELSE valore END','Sceglie un valore in base alla condizione','Chooses a value based on the condition','Choisit une valeur selon la condition']]],
  [['Gestione','Management','Gestion'],[
    ['CREATE INDEX nome ON tabella (colonna);','Rende più veloce la ricerca','Makes searching faster','Accélère la recherche'],
    ['CREATE USER utente;','Crea un utente','Creates a user','Crée un utilisateur'],
    ['GRANT SELECT ON tabella TO utente;','Dà un permesso','Gives a permission','Donne un droit'],
    ['REVOKE SELECT ON tabella FROM utente;','Toglie un permesso','Removes a permission','Retire un droit'],
    ['START TRANSACTION;','Inizia un gruppo di modifiche','Starts a group of changes','Commence un groupe de modifications'],
    ['COMMIT; ROLLBACK;','Conferma le modifiche; le annulla','Confirms the changes; undoes them','Valide les modifications ; les annule'],
    ['SAVEPOINT nome; ROLLBACK TO SAVEPOINT nome;','Segna un punto a cui tornare','Marks a point to go back to','Marque un point où revenir']]]
];
const dcReferenceText=text=>text[{it:0,en:1,fr:2}[SQL_I18N.lang]??0];
function dcShowReference(n){
  $('refTabs').innerHTML=dcReference.map(([title],i)=>`<button type="button" role="tab" id="refTab${i}" aria-controls="refTable" aria-selected="${i===n}" tabindex="${i===n?0:-1}">${esc(dcReferenceText(title))}</button>`).join('');
  $('refTable').setAttribute('aria-labelledby','refTab'+n);
  $('refTable').innerHTML='<table><tbody>'+dcReference[n][1].map(([form,...text])=>`<tr><th scope="row">${esc(form)}</th><td>${esc(dcReferenceText(text))}</td></tr>`).join('')+'</tbody></table>';
  $('refTable').scrollTop=0;
}
// Si apre sulla sezione della lezione in corso.
function dcReferenceStart(){
  const id=currentLesson().id;
  if(id===3||id===4)return 3;
  return [0,1,2,4,5,6,7][groups.findIndex(([,start,end])=>lessons.slice(start,end).some(l=>l.id===id))]??0;
}
$('refTabs').onclick=e=>{const tab=e.target.closest('button');if(tab){const n=+tab.id.slice(6);dcShowReference(n);$('refTab'+n).focus();}};
$('refTabs').onkeydown=e=>{
  const step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key],n=+e.target.id?.slice(6);
  if(!step||Number.isNaN(n))return;
  e.preventDefault();e.stopPropagation();
  const next=(n+step+dcReference.length)%dcReference.length;dcShowReference(next);$('refTab'+next).focus();
};
$('refBtn').onclick=$('refLink').onclick=()=>{
  $('refTitle').textContent=dcText('Riferimento rapido','Quick reference','Aide-mémoire');
  dcShowReference(dcReferenceStart());$('refDialog').showModal();
  document.querySelector('#refTabs [aria-selected=true]').focus();
};
