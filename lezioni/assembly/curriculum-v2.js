/* Corso Assembly, edizione 2: monta moduli e lezioni a partire da corso-v2.js.
   Ogni lezione ha un id stabile (progressi, documenti e link) separato dal numero mostrato. */
(()=>{'use strict';
const {modules:titles,lessons,mission}=window.CORSO_V2;
const lesson=(l,n)=>{
 const p=l.practice,c=l.challenge,out={...l,group:l.group,number:n+1,theoryOnly:!p&&!c,observe:'',
  practice:p?.task||'',starter:p?.starter||'RET',expected:p?.goal||{},challenge:c?.task||'',challengeStarter:c?.starter||'',goal:c?.goal||{},
  activities:{...(p?{practice:p}:{}),...(c?{challenge:c}:{})}};
 out.modes=['guide',...(p?['practice']:[]),...(c?['challenge']:[])];
 return out};
modules.splice(0,modules.length,...titles.map(title=>({title,lessons:[]})));
allLessons.splice(0,allLessons.length,...lessons.map(lesson));
allLessons.forEach(l=>modules[l.group].lessons.push([l.title]));
/* Laboratorio finale: facoltativo, fuori dalle 45 lezioni e dal conteggio dei progressi */
modules.push({title:'Laboratorio finale',extra:true,lessons:[[mission.title]]});
allLessons.push({...lesson({...mission,group:modules.length-1},allLessons.length),extra:true,label:'LAB'});
})();
