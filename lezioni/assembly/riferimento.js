/* Riferimento rapido: una riga per istruzione; al clic si apre un esempio con il suo risultato.
   Voce: [forma, spiegazione, esempio, risultato]. Il risultato è un elenco [nome, valore] oppure una frase.
   Stessa struttura del riferimento del corso SQL. */
(()=>{'use strict';
const SEZIONI=[
  ["Registri",[
    ["AX, BX, CX, DX","I quattro registri generali, da 16 bit ciascuno.","MOV AX, 300\nMOV BX, AX",[["AX","012Ch = 300"],["BX","012Ch = 300"]]],
    ["AH, AL","La metà alta e la metà bassa di AX, da 8 bit. Valgono allo stesso modo BH, BL, CH, CL, DH, DL.","MOV AX, 1234h",[["AX","1234h = 4660"],["AH","12h = 18"],["AL","34h = 52"]]],
    ["CS, DS, SS, ES","I segmenti: codice, dati, pila ed extra. DS si carica passando da AX.","MOV AX, DATA\nMOV DS, AX","DS punta al segmento DATA. MOV DS, DATA invece non è ammesso."],
    ["SI, DI","Indici: contengono un offset nei dati.","V DB 10, 20, 30\n\nMOV SI, 2\nMOV AL, [V+SI]",[["SI","0002h = 2"],["AL","1Eh = 30"]]],
    ["SP, BP","SP indica la cima della pila, BP serve a leggerne i dati.","MOV BP, SP","BP contiene lo stesso indirizzo di SP."],
    ["IP","L’offset della prossima istruzione. Lo cambiano i salti, non MOV.","JMP FINE","IP prende l’indirizzo dell’etichetta FINE."],
    ["ZF, CF, SF, OF","I flag: risultato zero, riporto o prestito, segno negativo, overflow con segno.","MOV AL, 3\nSUB AL, 3",[["AL","00h = 0"],["ZF","1"],["CF","0"],["SF","0"],["OF","0"]]]]],
  ["Programma",[
    ["ORG 100h … RET","Programma breve, senza segmenti dichiarati.","ORG 100h\nMOV AX, 6\nADD AX, 1\nRET",[["AX","0007h = 7"]]],
    ["DATA SEGMENT … DATA ENDS","Contiene le variabili.","DATA SEGMENT\n    ETA DB 16\nDATA ENDS","La variabile ETA occupa un byte nel segmento DATA."],
    ["CODE SEGMENT … CODE ENDS","Contiene le istruzioni.","CODE SEGMENT\n    ASSUME CS:CODE, DS:DATA\nSTART:\n    ; istruzioni\nCODE ENDS\nEND START","Il programma comincia dall’etichetta START."],
    ["ASSUME CS:CODE, DS:DATA","Dice all’assemblatore quale segmento usa ogni registro.","ASSUME CS:CODE, DS:DATA","Non carica DS: quello lo fanno le due MOV all’inizio."],
    ["MOV AX, DATA MOV DS, AX","Prepara DS prima di usare le variabili.","START:\n    MOV AX, DATA\n    MOV DS, AX","Da qui in poi le variabili si leggono nel segmento giusto."],
    ["MOV AX, 4C00h INT 21h","Termina il programma e torna al DOS.","MOV AX, 4C00h\nINT 21h","AH=4Ch chiede l’uscita, AL=00h è il codice di uscita."],
    ["; commento","Testo per chi legge: non viene eseguito.","MOV CX, 5   ; giri da fare",[["CX","0005h = 5"]]]]],
  ["Dati",[
    ["MOV destinazione, sorgente","Copia un valore. La sorgente e i flag non cambiano. Non copia da memoria a memoria.","MOV BL, 9\nMOV CL, BL",[["BL","09h = 9"],["CL","09h = 9"]]],
    ["NOME DB valore","Variabile di un byte: da 0 a 255, oppure un carattere.","ETA DB 16\n\nMOV BL, ETA",[["ETA","10h = 16"],["BL","10h = 16"]]],
    ["NOME DW valore","Variabile di due byte. In memoria il byte basso viene prima.","ANNO DW 2027\n\nMOV BX, ANNO",[["ANNO","07EBh = 2027"],["BX","07EBh = 2027"]]],
    ["NOME DB n DUP(valore)","Riserva n byte, tutti con lo stesso valore.","SPAZIO DB 10 DUP(0)","Dieci byte consecutivi, tutti a zero."],
    ["NOME DB \"testo$\"","Una stringa. Il carattere $ ne segna la fine per il DOS.","SALUTO DB \"Buongiorno$\"","Undici byte: dieci lettere e il simbolo $."],
    ["OFFSET NOME","L’indirizzo della variabile, non il suo contenuto.","UNO DB 7\nDUE DB 8\n\nMOV DX, OFFSET DUE",[["DX","0001h = 1"]]],
    ["[NOME+n]","Il byte che si trova n posizioni dopo NOME.","V DB 10, 20, 30\n\nMOV BL, [V+1]",[["BL","14h = 20"]]],
    ["BYTE PTR, WORD PTR","Indica quanti byte scrivere, quando non si capisce.","V DB 1, 2\n\nMOV BYTE PTR [V+1], 9",[["[V+1]","09h = 9"]]]]],
  ["Calcoli",[
    ["ADD destinazione, valore","Somma e salva nella destinazione. Aggiorna i flag.","MOV AL, 20\nADD AL, 15",[["AL","23h = 35"]]],
    ["SUB destinazione, valore","Sottrae e salva nella destinazione. Aggiorna i flag.","MOV AL, 20\nSUB AL, 15",[["AL","05h = 5"]]],
    ["INC destinazione","Aggiunge 1. Non cambia CF.","MOV BL, 7\nINC BL",[["BL","08h = 8"]]],
    ["DEC destinazione","Toglie 1. Non cambia CF.","MOV BL, 7\nDEC BL",[["BL","06h = 6"]]],
    ["MUL operando","Con operando a 8 bit: AX = AL × operando. Numeri senza segno.","MOV AL, 20\nMOV BL, 15\nMUL BL",[["AX","012Ch = 300"]]],
    ["DIV operando","Con operando a 8 bit divide AX: quoziente in AL, resto in AH. Numeri senza segno.","MOV AX, 17\nMOV BL, 5\nDIV BL",[["AL","03h = 3"],["AH","02h = 2"]]],
    ["NEG destinazione","Cambia il segno: calcola 0 − valore. Aggiorna i flag.","MOV AL, 5\nNEG AL",[["AL","FBh = −5"]]]]],
  ["Salti",[
    ["ETICHETTA:","Dà un nome a un punto del programma, dove si può saltare.","MOV BL, 0\nJMP FINE\nMOV BL, 1\nFINE:\nMOV CL, 2",[["BL","00h = 0"],["CL","02h = 2"]]],
    ["CMP primo, secondo","Confronta: sottrae senza salvare il risultato e aggiorna i flag.","MOV AL, 8\nCMP AL, 8",[["AL","08h = 8"],["ZF","1"],["CF","0"]]],
    ["JMP etichetta","Salta sempre.","MOV BL, 4\nJMP FINE\nMOV BL, 9\nFINE:",[["BL","04h = 4"]]],
    ["JE etichetta, JZ etichetta","Salta se sono uguali: ZF=1.","MOV BL, 0\nMOV AL, 8\nCMP AL, 8\nJE FINE\nMOV BL, 1\nFINE:",[["Salto","avviene"],["BL","00h = 0"]]],
    ["JNE etichetta, JNZ etichetta","Salta se sono diversi: ZF=0.","MOV BL, 0\nMOV AL, 8\nCMP AL, 3\nJNE FINE\nMOV BL, 1\nFINE:",[["Salto","avviene"],["BL","00h = 0"]]],
    ["JCXZ etichetta","Salta se CX=0. Non cambia i flag.","MOV BL, 0\nMOV CX, 0\nJCXZ FINE\nMOV BL, 1\nFINE:",[["Salto","avviene"],["BL","00h = 0"]]]]],
  ["Maggiore, minore",[
    ["JA etichetta","Senza segno: salta se è maggiore. CF=0 e ZF=0.","MOV BL, 0\nMOV AL, 7\nCMP AL, 2\nJA FINE\nMOV BL, 1\nFINE:",[["Salto","avviene"],["BL","00h = 0"]]],
    ["JAE etichetta","Senza segno: salta se è maggiore o uguale. CF=0.","MOV BL, 0\nMOV AL, 7\nCMP AL, 7\nJAE FINE\nMOV BL, 1\nFINE:",[["Salto","avviene"],["BL","00h = 0"]]],
    ["JB etichetta","Senza segno: salta se è minore. CF=1.","MOV BL, 0\nMOV AL, 2\nCMP AL, 7\nJB FINE\nMOV BL, 1\nFINE:",[["Salto","avviene"],["BL","00h = 0"]]],
    ["JBE etichetta","Senza segno: salta se è minore o uguale. CF=1 oppure ZF=1.","MOV BL, 0\nMOV AL, 7\nCMP AL, 7\nJBE FINE\nMOV BL, 1\nFINE:",[["Salto","avviene"],["BL","00h = 0"]]],
    ["JG etichetta","Con segno: salta se è maggiore. ZF=0 e SF=OF.","MOV BL, 0\nMOV AL, 2\nCMP AL, -3\nJG FINE\nMOV BL, 1\nFINE:",[["Salto","avviene"],["BL","00h = 0"]]],
    ["JGE etichetta","Con segno: salta se è maggiore o uguale. SF=OF.","MOV BL, 0\nMOV AL, -3\nCMP AL, -3\nJGE FINE\nMOV BL, 1\nFINE:",[["Salto","avviene"],["BL","00h = 0"]]],
    ["JL etichetta","Con segno: salta se è minore. SF≠OF.","MOV BL, 0\nMOV AL, -3\nCMP AL, 2\nJL FINE\nMOV BL, 1\nFINE:",[["Salto","avviene"],["BL","00h = 0"]]],
    ["JLE etichetta","Con segno: salta se è minore o uguale. ZF=1 oppure SF≠OF.","MOV BL, 0\nMOV AL, -3\nCMP AL, 2\nJLE FINE\nMOV BL, 1\nFINE:",[["Salto","avviene"],["BL","00h = 0"]]]]],
  ["Cicli",[
    ["LOOP etichetta","Toglie 1 a CX e salta se CX non è zero. Non cambia i flag.","MOV BL, 0\nMOV CX, 4\nCICLO:\nADD BL, 3\nLOOP CICLO",[["BL","0Ch = 12"],["CX","0000h = 0"]]],
    ["DEC CX JNZ etichetta","Lo stesso ciclo scritto con due istruzioni.","MOV BL, 0\nMOV CX, 4\nCICLO:\nADD BL, 3\nDEC CX\nJNZ CICLO",[["BL","0Ch = 12"],["CX","0000h = 0"]]],
    ["CMP … JAE FINE … JMP CICLO","WHILE: controlla prima di ogni giro, quindi può non farne nessuno.","MOV BL, 9\nCICLO:\nCMP BL, 6\nJAE FINE\nINC BL\nJMP CICLO\nFINE:",[["BL","09h = 9"]]],
    ["CICLO: … CMP … JB CICLO","DO WHILE: controlla dopo, quindi fa almeno un giro.","MOV BL, 9\nCICLO:\nINC BL\nCMP BL, 6\nJB CICLO",[["BL","0Ah = 10"]]],
    ["MOV CX, n … LOOP CICLO","FOR: il numero di giri è deciso all’inizio. Con CX=0 serve prima JCXZ.","MOV BL, 1\nMOV CX, 3\nCICLO:\nADD BL, BL\nLOOP CICLO",[["BL","08h = 8"],["CX","0000h = 0"]]]]],
  ["Input e output",[
    ["AH=01h INT 21h","Legge un tasto e lo mostra. Il codice arriva in AL.","MOV AH, 01h\nINT 21h","Se premi A, AL contiene 41h, cioè il codice della lettera A."],
    ["AH=02h INT 21h","Stampa il carattere che si trova in DL.","MOV DL, 'S'\nMOV AH, 02h\nINT 21h",[["Schermo","S"]]],
    ["AH=09h INT 21h","Stampa la stringa indicata da DX, fino al simbolo $.","SALUTO DB \"Buongiorno$\"\n\nMOV DX, OFFSET SALUTO\nMOV AH, 09h\nINT 21h",[["Schermo","Buongiorno"]]],
    ["AH=0Ah INT 21h","Legge una riga nel buffer indicato da DX.","BUF DB 10, 0, 10 DUP(0)\n\nMOV DX, OFFSET BUF\nMOV AH, 0Ah\nINT 21h","Il primo byte è la lunghezza massima, il secondo quanti caratteri ha scritto l’utente. Il testo comincia da BUF+2."],
    ["AH=4Ch INT 21h","Termina il programma. AL contiene il codice di uscita.","MOV AX, 4C00h\nINT 21h","Il programma finisce e il controllo torna al DOS."],
    ["SUB AL, '0'","Da carattere a numero, per una sola cifra.","MOV AL, '7'\nSUB AL, '0'",[["AL","07h = 7"]]],
    ["ADD DL, '0'","Da numero a carattere, per una sola cifra.","MOV DL, 7\nADD DL, '0'\nMOV AH, 02h\nINT 21h",[["DL","37h = 55"],["Schermo","7"]]]]],
  ["Bit",[
    ["AND destinazione, maschera","Lascia a 1 solo i bit che valgono 1 in tutti e due. Azzera gli altri.","MOV AL, 11001010b\nAND AL, 00001111b",[["AL","00001010b"]]],
    ["OR destinazione, maschera","Mette a 1 i bit che valgono 1 in almeno uno dei due.","MOV AL, 11000000b\nOR AL, 00000101b",[["AL","11000101b"]]],
    ["XOR destinazione, maschera","Mette a 1 i bit diversi. Con se stesso azzera il registro.","MOV AL, 11001010b\nXOR AL, 11111111b",[["AL","00110101b"]]],
    ["NOT destinazione","Capovolge tutti i bit. Non cambia i flag.","MOV AL, 11110000b\nNOT AL",[["AL","00001111b"]]]]]
];
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PAROLE=/(;[^\n]*)|('[^']*'|&quot;.*?&quot;)|\b(MOV|ADD|SUB|INC|DEC|MUL|DIV|NEG|CMP|JMP|JE|JZ|JNE|JNZ|JAE?|JBE?|JGE?|JLE?|JCXZ|LOOP|INT|RET|AND|OR|XOR|NOT|DB|DW|DUP|OFFSET|BYTE|WORD|PTR|ORG|SEGMENT|ENDS|ASSUME|END)\b/g;
const colora=t=>esc(t).replace(PAROLE,(tutto,nota,testo)=>nota?`<em>${nota}</em>`:testo?`<i>${testo}</i>`:`<b>${tutto}</b>`);
let sezione=0;
function mostra(n){
  sezione=n;
  $('refTabs').innerHTML=SEZIONI.map(([titolo],i)=>`<button type="button" role="tab" data-section="${i}" aria-controls="refPanel" aria-selected="${i===n}" tabindex="${i===n?0:-1}">${esc(titolo)}</button>`).join('');
  $('refPanel').innerHTML=SEZIONI[n][1].map(([forma,testo,esempio,risultato])=>`<details class="ref-row"><summary><code>${colora(forma)}</code><span>${esc(testo)}</span></summary><div class="ref-example"><div><h4>Esempio</h4><pre>${colora(esempio)}</pre></div>${typeof risultato==='string'?`<div><h4>Che cosa succede</h4><p>${esc(risultato)}</p></div>`:`<div><h4>Risultato</h4><table><tbody>${risultato.map(([nome,valore])=>`<tr><th scope="row">${esc(nome)}</th><td>${esc(valore)}</td></tr>`).join('')}</tbody></table></div>`}</div></details>`).join('');
  $('refPanel').scrollTop=0;
}
const fuoco=()=>{const scheda=$('refTabs').querySelector('[aria-selected=true]');scheda.focus();scheda.scrollIntoView({block:'nearest',inline:'nearest'});};
// Si apre sulla sezione della lezione in corso.
function iniziale(){
  const lezione=CORSO_V2.lessons[+document.querySelector('#lessonList .active')?.dataset.lesson];
  if(!lezione)return 0;
  const perLezione={'flag-finestra':0,variabili:2,mov:2,'code-segment':1,'programma-completo':1,int21h:7,flags:0,'input-numero':7,'stampa-numero':7,negativi:3};
  return perLezione[lezione.id]??[0,1,3,2,4,5,6,7,8][lezione.group];
}
$('refTabs').onclick=e=>{const scheda=e.target.closest('button');if(scheda){mostra(+scheda.dataset.section);fuoco();}};
// Un solo esempio aperto alla volta, sempre visibile per intero.
$('refPanel').addEventListener('toggle',e=>{
  if(!e.target.open)return;
  $('refPanel').querySelectorAll('.ref-row[open]').forEach(riga=>{if(riga!==e.target)riga.open=false;});
  e.target.scrollIntoView({block:'nearest'});
},true);
$('refDialog').onkeydown=e=>{
  if(e.key.startsWith('Arrow'))e.stopPropagation();
  const passo=e.target.closest('#refTabs')&&{ArrowRight:1,ArrowLeft:-1}[e.key];
  if(!passo)return;
  e.preventDefault();mostra((sezione+passo+SEZIONI.length)%SEZIONI.length);fuoco();
};
$('refBtn').onclick=$('refLink').onclick=()=>{mostra(iniziale());$('refDialog').showModal();fuoco();};
})();
