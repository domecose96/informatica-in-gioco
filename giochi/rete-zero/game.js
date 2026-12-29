'use strict';
(() => {
  const {missions,lessons,buildings,practice,isLessonUnlocked,canEnterMission,isBuildingDiscovered}=RZData;
  const $=id=>document.getElementById(id),curriculumVersion=3;
  const schoolPassedMessage='Prova superata.';
  const schoolReviewInstruction='Puoi consultare la configurazione.';
  const localParams=location.protocol==='file:'?new URLSearchParams(location.search):null;
  const startChapterFour=localParams?.get('capitolo')==='4';
  const dhcpPreview=startChapterFour||localParams?.get('anteprima')==='dhcp';
  const startChapterFive=localParams?.get('capitolo')==='5';
  const startChapterSix=localParams?.get('capitolo')==='6';
  const aclPreview=localParams?.get('capitolo')==='7'||localParams?.get('anteprima')==='acl';
  const natPreview=localParams?.get('capitolo')==='8'||localParams?.get('anteprima')==='nat';
  const securityPreview=localParams?.get('capitolo')==='9'||localParams?.get('anteprima')==='sicurezza';
  const wifiPreview=localParams?.get('capitolo')==='10'||localParams?.get('anteprima')==='wifi';
  const ipv6Preview=localParams?.get('capitolo')==='11'||localParams?.get('anteprima')==='ipv6';
  const vpnPreview=localParams?.get('capitolo')==='12'||localParams?.get('anteprima')==='vpn';
  const finalePreview=['13','finale'].includes(localParams?.get('capitolo'))||localParams?.get('anteprima')==='finale';
  // Solo in locale: ?capitolo=richieste apre tutte le missioni pronte, senza aspettare le settimane.
  const requestsPreview=localParams?.get('capitolo')==='richieste'||localParams?.get('anteprima')==='richieste';
  const acl=RZAcl,nat=RZNat,security=RZSecurity,wifi=RZWifi,ipv6=RZIpv6,vpn=RZVpn,finale=RZFinale,requests=RZRichieste;
  const transferPreview=startChapterSix||localParams?.get('anteprima')==='posta-ftp';
  const appPreview=!dhcpPreview&&(startChapterFive||localParams?.get('anteprima')==='applicativi');
  const storageKey=requestsPreview?'rete-zero-richieste-preview-v1':finalePreview?'rete-zero-finale-preview-v1':vpnPreview?'rete-zero-vpn-preview-v1':ipv6Preview?'rete-zero-ipv6-preview-v1':wifiPreview?'rete-zero-wifi-preview-v1':securityPreview?'rete-zero-security-preview-v1':natPreview?'rete-zero-nat-preview-v1':aclPreview?'rete-zero-acl-preview-v1':transferPreview?'rete-zero-transfer-preview-v1':appPreview?'rete-zero-app-preview-v1':dhcpPreview?'rete-zero-dhcp-preview-v1':'rete-zero-city-v2';
  const avatars={
    uomo:{file:'avatar-tecnico.webp',role:'Tecnico'},
    donna:{file:'avatar-tecnica.webp',role:'Tecnica'},
    occhiali:{file:'avatar-tecnico-occhiali.webp',role:'Tecnico'},
    ricci:{file:'avatar-tecnica-ricci.webp',role:'Tecnica'}
  };
  let state={curriculum:curriculumVersion,completed:0,studied:[],drafts:{},lessonDrafts:{},nextDayStage:0,avatar:null,badgeName:'',badgeAge:null};
  let hasSavedCampaign=false;
  try {
    const raw=JSON.parse(localStorage.getItem(storageKey));
    if(raw&&typeof raw==='object'&&raw.curriculum===curriculumVersion){
      hasSavedCampaign=true;
      if(Number.isInteger(raw.completed)&&raw.completed>=0&&raw.completed<=missions.length)state.completed=raw.completed;
      if(Array.isArray(raw.studied))state.studied=[...new Set(raw.studied.filter(id=>lessons.some(l=>l.id===id)))];
      if(raw.drafts&&typeof raw.drafts==='object'&&!Array.isArray(raw.drafts))state.drafts=raw.drafts;
      if(raw.welcomeRead===true)state.welcomeRead=true;
      if(Array.isArray(raw.phoneRead))state.phoneRead=raw.phoneRead.filter(key=>typeof key==='string');
      if(raw.graduationPending===true)state.graduationPending=true;
      if(Array.isArray(raw.missionLogs))state.missionLogs=raw.missionLogs;
      if(typeof raw.badgeName==='string')state.badgeName=raw.badgeName.trim().slice(0,40);
      if(Number.isInteger(raw.badgeAge)&&raw.badgeAge>=1&&raw.badgeAge<=120)state.badgeAge=raw.badgeAge;
      if(Object.hasOwn(avatars,raw.avatar))state.avatar=raw.avatar;
      if(raw.vlanMorningPending===true)state.vlanMorningPending=true;
      if(raw.vlan&&Array.isArray(raw.vlan.passed)){
        for(const net of [raw.vlan.lab,raw.vlan.field])RZVlan.migrateLegacyNetwork(net);
        RZVlan.upgradePalace(raw.vlan.field,raw.vlan.complete);
        RZVlanUI.prepareCourse(raw.vlan);
        raw.vlan.passed=[...new Set(raw.vlan.passed.filter(index=>Number.isInteger(index)&&index>=0&&index<RZVlanUI.lessons.length))];
        state.vlan=raw.vlan;
      }
      if(raw.dhcp&&Array.isArray(raw.dhcp.passed)&&Array.isArray(raw.dhcp.labs))state.dhcp=raw.dhcp;
      if(Array.isArray(raw.appSchool?.passed)&&Array.isArray(raw.appSchool?.labs)){
        const passed=[...new Set(raw.appSchool.passed.filter(index=>Number.isInteger(index)&&index>=0&&index<RZAppServices.lessons.length))];
        state.appSchool=RZAppServices.restoreCourse(raw.appSchool,passed);
      }
      if(raw.appField?.publish&&raw.appField.sports&&raw.appField.files&&Array.isArray(raw.appField.publicDns?.records)){
        state.appField=RZAppServices.restoreField(raw.appField);
      }
      if(raw.transferSchool)state.transferSchool=RZTransferServices.restoreCourse(raw.transferSchool);
      if(Array.isArray(raw.acl?.passed)&&Array.isArray(raw.acl?.labs)&&Array.isArray(raw.acl?.field))state.acl=raw.acl;
      if(Array.isArray(raw.nat?.passed)&&Array.isArray(raw.nat?.labs)&&Array.isArray(raw.nat?.field))state.nat=raw.nat;
      if(Array.isArray(raw.security?.passed)&&Array.isArray(raw.security?.labs)&&Array.isArray(raw.security?.field))state.security=raw.security;
      for(const key of ['wifi','ipv6','vpn','finale','richieste'])if(['passed','labs','field'].every(part=>Array.isArray(raw[key]?.[part])))state[key]=raw[key];
      if(Array.isArray(raw.transferField))state.transferField=raw.transferField.map((field,index)=>
        (index===0?field?.mail&&Array.isArray(field.dns?.records):index===1&&field?.ftp?.users&&Array.isArray(field.ftp.localFiles))&&field.verified
          ?(index===1?RZTransferServices.restoreFieldFtpPasswords(field):field):null).slice(0,2);
      if(Number.isFinite(raw.requestsFrom)&&raw.requestsFrom>0)state.requestsFrom=raw.requestsFrom;
      if(Number.isInteger(raw.requestsSeen)&&raw.requestsSeen>0)state.requestsSeen=raw.requestsSeen;
      if(raw.coordinatorMedal===true)state.coordinatorMedal=true;
      if(raw.routing&&typeof raw.routing==='object')state.routing=raw.routing;
      state.highestChapter=Number.isInteger(raw.highestChapter)&&raw.highestChapter>=1&&raw.highestChapter<=13
        ?raw.highestChapter:raw.chapterSelectionUnlocked===true?2:1;
      if(raw.restartCheckpoint&&typeof raw.restartCheckpoint==='object')state.restartCheckpoint=raw.restartCheckpoint;
      if(raw.lessonDrafts&&typeof raw.lessonDrafts==='object'&&!Array.isArray(raw.lessonDrafts))state.lessonDrafts=raw.lessonDrafts;
      state.fieldStage=[0,1,2].includes(raw.fieldStage)?raw.fieldStage:2;
      if(state.completed===missions.length&&[1,2].includes(raw.nextDayStage))state.nextDayStage=raw.nextDayStage;
      state.stormStage=[0,1,2].includes(raw.stormStage)?raw.stormStage:raw.completed>0?2:0;
      if(raw.fieldCurriculum!==2){
        if(Array.isArray(state.routing?.municipalRouters))for(const router of state.routing.municipalRouters){
          if(!Array.isArray(router?.routes))continue;
          router.routes=router.routes.filter(route=>!(route.prefix===26&&['192.168.30.0','192.168.30.64'].includes(route.network)));
        }
        if(state.completed>=3){
          const draft=state.drafts[2]??={};
          draft.ports=Object.fromEntries(ReteZero.municipalPorts.map(({name,network,prefix})=>{
            const {last,mask}=ReteZero.calculate(network,prefix);
            return [name,{ip:last,mask,enabled:true}];
          }));
          draft.routerStep=3;
        }
        if(state.completed===3&&(raw.nextDayStage>0||state.routing?.labConfigured)){
          state.completed=missions.length;
          if(!state.studied.includes('vlsm'))state.studied.push('vlsm');
          state.nextDayStage=raw.nextDayStage===1?1:2;
        }
        if(state.missionLogs)delete state.missionLogs[2];
      }
    }
  } catch (_) {}
  if(state.dhcp)RZDhcp.upgradeChapter(state.dhcp);
  const startChapterThree=location.protocol==='file:'&&(
    new URL(location.href).searchParams.get('capitolo')==='3'||location.hash==='#inizio-capitolo-3'
  );
  window.addEventListener('hashchange',()=>{
    if(location.protocol==='file:'&&location.hash==='#inizio-capitolo-3')location.reload();
  });
  if(startChapterThree||(location.protocol==='file:'&&location.hash==='#ripristina-partita-completa')){
    state.completed=missions.length;
    state.studied=lessons.map(lesson=>lesson.id);
    state.stormStage=state.fieldStage=state.nextDayStage=2;
    state.welcomeRead=true;
    state.highestChapter=Math.max(state.highestChapter??1,2);
    if(startChapterThree){
      state.vlan={passed:[]};
      delete state.vlanMorningPending;
      delete state.graduationPending;
    }else if(!state.vlan)state.vlanMorningPending=true;
    state.badgeName||='Tecnico di Valle Nord';
    state.badgeAge??=18;
    state.avatar||='uomo';
    Object.assign(state.routing??={},{labConfigured:true,diagnosisComplete:true,ripComplete:true,trained:true,complete:true,municipalComplete:true});
    if(startChapterThree){
      delete state.routing.municipalDispatchPending;
      delete state.routing.municipalMedalPending;
    }
    const restoredUrl=new URL(location.href);
    restoredUrl.hash='';
    if(startChapterThree){
      for(const key of ['capitolo','anteprima-fine-scuola','anteprima-fine-vlsm','anteprima-fine-assistenza','rifai-municipio'])restoredUrl.searchParams.delete(key);
    }
    history.replaceState(null,'',restoredUrl);
  }
  function highestChapter(){
    const reached=state.vpn?.field?.at(-1)?.complete?13:state.ipv6?.field?.[1]?.complete?12:state.wifi?.field?.[1]?.complete?11:state.security?.field?.[1]?.complete?10:state.nat?.field?.[0]?.complete?9:state.acl?.field?.[1]?.complete?8:state.transferField?.[1]?.complete?7:state.appField?.sportsComplete?6:state.dhcp?.marketComplete?5:state.vlan?.complete?4:state.routing?.municipalComplete?3
      :state.completed===missions.length&&state.studied.length===lessons.length?2:1;
    return Math.max(state.highestChapter??1,reached);
  }
  function rememberChapterPrerequisites(){
    const checkpoint=state.restartCheckpoint??={};
    if(state.completed===missions.length&&state.studied.length===lessons.length){
      for(const key of ['drafts','lessonDrafts','missionLogs'])if(state[key])checkpoint[key]=structuredClone(state[key]);
    }
    if(state.routing?.municipalComplete)checkpoint.routing=structuredClone(state.routing);
    if(state.vlan?.complete)checkpoint.vlan=structuredClone(state.vlan);
    if(state.dhcp?.marketComplete)checkpoint.dhcp=structuredClone(state.dhcp);
    if(state.transferField?.[1]?.complete){
      checkpoint.transferField=structuredClone(state.transferField);
      checkpoint.transferSchool=structuredClone(state.transferSchool);
    }
    if(state.acl?.field?.[1]?.complete)checkpoint.acl=structuredClone(state.acl);
    if(state.nat?.field?.[0]?.complete)checkpoint.nat=structuredClone(state.nat);
    for(const key of ['security','wifi','ipv6','vpn'])if(state[key]?.field?.length&&(key==='vpn'?state.vpn.field[0]:state[key].field[1])?.complete)checkpoint[key]=structuredClone(state[key]);
    if(state.appField?.sportsComplete){
      checkpoint.appField=structuredClone(state.appField);
      if(state.appSchool)checkpoint.appSchool=structuredClone(state.appSchool);
    }
  }
  function restoreChapterPrerequisites(chapter){
    const checkpoint=state.restartCheckpoint;
    if(state.completed!==missions.length||state.studied.length!==lessons.length){
      state.completed=missions.length;
      state.studied=lessons.map(lesson=>lesson.id);
      for(const key of ['drafts','lessonDrafts','missionLogs'])if(checkpoint?.[key])state[key]=structuredClone(checkpoint[key]);
    }
    state.stormStage=state.fieldStage=state.nextDayStage=2;
    state.welcomeRead=true;
    state.badgeName||='Tecnico di Valle Nord';
    state.badgeAge??=18;
    state.avatar||='uomo';
    delete state.graduationPending;
    if(chapter>=3){
      if(!state.routing?.municipalComplete)state.routing=structuredClone(checkpoint?.routing??{
        labConfigured:true,diagnosisComplete:true,ripComplete:true,trained:true,complete:true,municipalComplete:true
      });
      delete state.routing.municipalDispatchPending;
      delete state.routing.municipalMedalPending;
      delete state.vlanMorningPending;
    }
    if(chapter>=4){
      if(!state.vlan?.complete)state.vlan=structuredClone(checkpoint?.vlan??{
        passed:RZVlanUI.lessons.map((_,i)=>i),courseVersion:3,stpComplete:true,complete:true
      });
      delete state.vlan.medalPending;
    }
    if(chapter>=5){
      if(!state.dhcp?.marketComplete)state.dhcp=structuredClone(checkpoint?.dhcp??{
        passed:[0,1,2,3],labs:[],schoolOrderVersion:1,complete:true,marketPoolFixed:true,marketComplete:true
      });
      delete state.dhcp.marketMedalPending;
    }
    if(chapter>=6){
      state.appSchool=structuredClone(checkpoint?.appSchool??state.appSchool??{
        passed:RZAppServices.lessons.map((_,i)=>i),labs:[],lessonLayout:4
      });
      state.appField=structuredClone(checkpoint?.appField??state.appField??{
        ...RZAppServices.createField(),published:true,sportsComplete:true
      });
      delete state.appField.medalPending;
    }
    if(chapter>=7){
      state.transferSchool=structuredClone(checkpoint?.transferSchool??state.transferSchool??RZTransferServices.createCourse());
      state.transferSchool.passed=RZTransferServices.lessons.map((_,index)=>index);
      state.transferField=structuredClone(checkpoint?.transferField??state.transferField??[]);
      for(const index of [0,1]){
        state.transferField[index]??=RZTransferServices.createFieldMission(index);
        state.transferField[index].complete=true;
        delete state.transferField[index].medalPending;
      }
    }
    if(chapter>=8){
      state.acl=structuredClone(checkpoint?.acl??state.acl??{passed:[],labs:[],field:[]});
      state.acl.passed=acl.lessons.map((_,index)=>index);
      acl.missions.forEach((mission,index)=>{
        const field=state.acl.field[index]??=acl.createLab(mission);
        field.complete=true;
        delete field.medalPending;
      });
      delete state.acl.westBriefing;
      state.acl.westLocated=true;
    }
    if(chapter>=9){
      state.nat=structuredClone(checkpoint?.nat??state.nat??{passed:[],labs:[],field:[]});
      state.nat.passed=nat.lessons.map((_,index)=>index);
      nat.missions.forEach((mission,index)=>{
        const field=state.nat.field[index]??=nat.createLab(mission);
        field.complete=true;
        delete field.medalPending;
      });
    }
    for(const [first,key,rules] of [[10,'security',security],[11,'wifi',wifi],[12,'ipv6',ipv6],[13,'vpn',vpn],[14,'finale',finale]]){
      if(chapter<first)continue;
      state[key]=structuredClone(checkpoint?.[key]??state[key]??{passed:[],labs:[],field:[]});
      state[key].passed=rules.lessons.map((_,index)=>index);
      rules.missions.forEach((mission,index)=>{
        const field=state[key].field[index]??=rules.createLab(mission);
        field.complete=true;
        delete field.medalPending;
      });
    }
  }
  const restoreChapterFour=dhcpPreview&&!hasSavedCampaign;
  if(requestsPreview&&!hasSavedCampaign)restoreChapterPrerequisites(14);
  else if(finalePreview&&!hasSavedCampaign)restoreChapterPrerequisites(13);
  else if(vpnPreview&&!hasSavedCampaign)restoreChapterPrerequisites(12);
  else if(ipv6Preview&&!hasSavedCampaign)restoreChapterPrerequisites(11);
  else if(wifiPreview&&!hasSavedCampaign)restoreChapterPrerequisites(10);
  else if(securityPreview&&!hasSavedCampaign)restoreChapterPrerequisites(9);
  else if(natPreview&&!hasSavedCampaign)restoreChapterPrerequisites(8);
  else if(aclPreview&&!hasSavedCampaign)restoreChapterPrerequisites(7);
  else if(startChapterSix||(transferPreview&&!hasSavedCampaign))restoreChapterPrerequisites(6);
  else if(startChapterFive||(appPreview&&!hasSavedCampaign))restoreChapterPrerequisites(5);
  else if(startChapterFour||restoreChapterFour)restoreChapterPrerequisites(4);
  // Il Capitolo 3 si apre solo dopo il 2: se il salvataggio ha perso il 2, torna completato.
  if(state.vlan?.complete&&!state.routing?.municipalComplete)Object.assign(state.routing??={},{
    labConfigured:true,diagnosisComplete:true,ripComplete:true,trained:true,complete:true,municipalComplete:true
  });
  if(startChapterFour||startChapterFive||startChapterSix){
    const url=new URL(location.href);
    url.searchParams.delete('capitolo');
    url.searchParams.set('anteprima',transferPreview?'posta-ftp':appPreview?'applicativi':'dhcp');
    try{history.replaceState(null,'',url);}catch(_){}
  }
  const previewSchoolEnding=location.protocol==='file:'
    &&new URL(location.href).searchParams.has('anteprima-fine-scuola');
  const previewVlsmEnding=location.protocol==='file:'
    &&new URL(location.href).searchParams.has('anteprima-fine-vlsm');
  if(previewSchoolEnding){
    state={
      ...state,
      studied:lessons.map(lesson=>lesson.id), completed:0,
      drafts:{}, lessonDrafts:{}, missionLogs:[],
      avatar:null, badgeName:'', badgeAge:null,
      welcomeRead:true, graduationPending:true,
      stormStage:0, fieldStage:0, nextDayStage:0,
      routing:undefined, vlan:undefined, vlanMorningPending:false
    };
  }
  const previewRoutingEnding=location.protocol==='file:'
    &&new URL(location.href).searchParams.has('anteprima-fine-assistenza');
  if(previewRoutingEnding){
    const {district,makeRouters,interfaces}=RZRouting;
    const districtRouters=makeRouters(district);
    districtRouters.forEach((router,from)=>{
      for(const target of [0,2]){
        if(from===target)continue;
        const neighbor=from===1?target:1;
        const {next}=interfaces(district,from).find(port=>port.neighbor===neighbor);
        router.routes.push({network:district.lans[target],prefix:district.prefixes[target],next});
      }
    });
    state={
      ...state,
      studied:lessons.map(lesson=>lesson.id), completed:missions.length,
      stormStage:2, fieldStage:2, nextDayStage:2, welcomeRead:true, graduationPending:false,
      badgeName:state.badgeName||'Tecnico di Valle Nord', badgeAge:state.badgeAge??18,
      avatar:state.avatar||'uomo', vlanMorningPending:false,
      routing:{labConfigured:true,diagnosisComplete:true,ripComplete:true,trained:true,
        districtRouters,districtChecks:{0:true,2:true}}
    };
  }
  const resumeAfterSchool=location.hash==='#rip-completato';
  const resumeDayThree=resumeAfterSchool||location.hash==='#giorno-3';
  const localReplayUrl=new URL(location.href);
  const replayMunicipio=location.protocol==='file:'&&localReplayUrl.searchParams.has('rifai-municipio');
  if(replayMunicipio){
    localReplayUrl.searchParams.delete('rifai-municipio');
    try{history.replaceState(null,'',localReplayUrl);}catch(_){}
    if(state.nextDayStage===2&&state.routing?.ripComplete&&state.routing.complete){
      delete state.routing.municipalRouters;
      delete state.routing.municipalComplete;
      delete state.routing.municipalMedalPending;
      delete state.vlanMorningPending;
    }
  }
  if(resumeDayThree){
    state.completed=missions.length;
    state.studied=lessons.map(lesson=>lesson.id);
    state.stormStage=state.fieldStage=state.nextDayStage=2;
    state.badgeName||='Tecnico di Valle Nord';
    state.badgeAge??=18;
    state.avatar||='uomo';
    if(resumeAfterSchool)Object.assign(state.routing??={},{labConfigured:true,diagnosisComplete:true,ripComplete:true,trained:true});
    try{history.replaceState(null,'',location.href.split('#')[0]);}catch(_){}
  }
  if(previewVlsmEnding){
    const ports={},pcs={},pings={};
    for(const {name,network,prefix} of ReteZero.rescuePorts){
      const {first,last,mask}=ReteZero.calculate(network,prefix);
      ports[name]={ip:last,mask,enabled:true};
      pcs[name]={ip:first,mask,gateway:last,dns:'0.0.0.0'};
      pings[name]=true;
    }
    state={
      ...state,
      studied:lessons.map(lesson=>lesson.id), completed:3,
      drafts:{3:{ports,pcs,pings,routerStep:2}}, missionLogs:[],
      avatar:state.avatar||'uomo', badgeName:state.badgeName||'Tecnico di Valle Nord', badgeAge:state.badgeAge??18,
      welcomeRead:true, graduationPending:false,
      stormStage:2, fieldStage:2, nextDayStage:0,
      routing:undefined, vlan:undefined, vlanMorningPending:false
    };
  }
  let activeBuilding=null,activeLesson=0,returnFocus=null;
  const graduated=()=>state.studied.length===lessons.length;
  // Comandi Cisco con le stesse abbreviazioni in tutti i terminali (cli.js); prompt del PC esclusi.
  const portLabel=port=>port.replace(/^gi/i,'Gi').replace(/^fa/i,'Fa').replace(/^do/i,'Do');
  const ciscoCommand=(raw,configMode)=>ReteZeroCli.normalize(raw,configMode).toLowerCase();
  const terminalCommand=(raw,prompt)=>/^C:/i.test(prompt)?raw.trim().toLowerCase().replace(/\s+/g,' '):ciscoCommand(raw,prompt.includes('(config'));
  const xp=()=>requestsDone()*100+latestChapters.reduce((sum,{passed,number})=>sum+passed()*25+chapterMissionCounts(number)[0]*100,0)+securityPassed()*25+chapterMissionCounts(9)[0]*100+natPassed()*25+chapterMissionCounts(8)[0]*100+aclPassed()*25+chapterMissionCounts(7)[0]*100+transferSchoolPassed()*25+state.studied.length*25+state.completed*100+(state.routing?.complete?100:0)+(state.routing?.municipalComplete?100:0)+vlanPassed()*25+(state.vlan?.complete?100:0)+dhcpPassed()*25+(state.dhcp?.complete?100:0)+(state.dhcp?.marketComplete?100:0)+appSchoolPassed()*25+(chapterMissionCounts(5)[0]+chapterMissionCounts(6)[0])*100;
  function save(){
    if(previewSchoolEnding||previewVlsmEnding||previewRoutingEnding)return;
    state.highestChapter=highestChapter();
    try{localStorage.setItem(storageKey,JSON.stringify({...state,fieldCurriculum:2}));}catch(_){}
  }
  save();
  function makeButton(text,action,className='primary'){const b=document.createElement('button');b.type='button';b.className=className;b.textContent=text;b.addEventListener('click',action);return b;}
  const city=new RZCity($('city-canvas'),$('city-markers'),openBuilding,()=>{
    const toggle=$('toggle-instructions');
    if(matchMedia('(max-width: 800px)').matches&&toggle.getAttribute('aria-expanded')==='true')toggle.click();
  });
  const fieldMessages=[
    'Il pronto soccorso è di nuovo in contatto con la centrale. La Protezione civile può riprendere il coordinamento, appena sistemiamo la radio della Squadra Nord.',
    'La Squadra Nord comunica di nuovo. Ora il Municipio deve riattivare le reti del Sindaco e del Vicesindaco.',
    'Le due reti del Municipio sono di nuovo online. Ci resta da ampliare la rete della Protezione civile.',
    'Sala operativa e Squadra mobile raggiungono i loro gateway. Abbiamo anche spazio per una futura squadra. Hai ottenuto la medaglia Tecnico operativo. Per oggi abbiamo finito.'
  ];
  const badgeReminder = 'Congratulazioni! Hai superato tutte le prove della scuola. Apri il tesserino e configura nome, età e avatar prima di poter intervenire sul campo.';
  const welcomeMessage=['Benvenuto a Valle Nord','Sono Elena Riva, la coordinatrice. Per iniziare, vai all’Istituto Galilei. Seleziona il segnaposto 01 sulla mappa oppure scegli «Scuola di reti» nel pannello Il tuo incarico. Lì ti aspettano le prime prove.','Giorno 01 · 07:40'];
  const graduationMessage=['Formazione completata',badgeReminder,'Giorno 01 · 18:24'];
  const stormAlert = ['Temporale a Valle Nord', 'Buongiorno. Il temporale di ieri sera ha causato un blackout. Dobbiamo ripristinare le comunicazioni tra ospedale, Protezione civile e Municipio.', 'Giorno 02 · 08:52'];
  const awaitingDispatch=()=>graduated()&&hasBadgeProfile()&&state.completed===0&&(state.stormStage??0)<2;
  let dispatchTimer, phoneHasGraduation=false;
  function scheduleDispatch(){
    if(dispatchTimer||phoneHasGraduation||document.querySelector('dialog[open]'))return;
    const graduation=graduated()&&state.graduationPending;
    if(!graduation&&!awaitingDispatch())return;
    dispatchTimer=window.setTimeout(()=>{
      dispatchTimer=undefined;
      if(document.querySelector('dialog[open]'))return;
      if(graduated()&&state.graduationPending){
        openPhone(graduationMessage,{withHistory:true});
        return;
      }
      if(!awaitingDispatch())return;
      const morningAfterStorm=(state.stormStage??0)===0;
      state.stormStage=2;
      save();
      renderShell();
      if(morningAfterStorm)openPhone(stormAlert,{withHistory:true});
      else notifyMessages(phoneMessages());
    },graduation?1200:(state.stormStage??0)===0?9000:0);
  }
  document.addEventListener('close',scheduleDispatch,true);
  $('phone-dialog').addEventListener('close',()=>{
    if(!phoneHasGraduation)return;
    phoneHasGraduation=false;
    delete state.graduationPending;
    save();
    renderShell();
    const badgeButton=$('school-open-badge');
    if(activeBuilding?.id==='school'&&badgeButton){
      badgeButton.disabled=false;
      badgeButton.focus({preventScroll:true});
    }
    scheduleDispatch();
  });
  const awaitingFieldDispatch=()=>state.completed>0&&(state.fieldStage??2)<2;
  const districtRestored=()=>graduated()&&state.completed===missions.length;
  const nextDayStarted=()=>districtRestored()&&state.nextDayStage===2;
  const schoolUpdateTitle='Aggiornamento alla scuola';
  const schoolUpdate=[schoolUpdateTitle,'Buongiorno. Torna al Galilei per l’aggiornamento sul routing. Oggi collegheremo due reti con rotte statiche, cercheremo un guasto e vedremo come i router imparano le rotte con RIP.', 'Giorno 03 · 08:05'];
  const schoolUpdateComplete=['Aggiornamento completato','Congratulazioni! Hai completato l’aggiornamento al Galilei. Hai collegato due reti, individuato un guasto e verificato il collegamento con RIPv2.', 'Giorno 03 · 13:42'];
  const routingRequest=['Richiesta di assistenza','L’ospedale deve inviare una richiesta alla Protezione civile passando dalla Centrale. Le reti locali funzionano. Controlla il percorso tra le sedi e ripristina la comunicazione in entrambe le direzioni.', 'Giorno 03 · 13:51'];
  const routingComplete=['Collegamento tra le sedi ripristinato','La richiesta è arrivata alla Protezione civile e la risposta è tornata all’ospedale.', 'Giorno 03 · 15:17'];
  const municipalTitle='Municipio in rete';
  const municipalRequest=[municipalTitle,'Il Municipio ha due sottoreti, una per il Sindaco e una per il Vicesindaco. Configura RIPv2 perché la Centrale impari a raggiungerle e il Municipio impari le rotte verso le altre sedi. Poi verifica il collegamento dal PC del Sindaco verso l’Ospedale e dal PC del Vicesindaco verso la Protezione civile.', 'Giorno 03 · 15:23'];
  const municipalReport=['Municipio collegato','Il Municipio comunica con Ospedale e Protezione civile attraverso la Centrale. Le rotte verso le due sedi sono state apprese tramite RIP. Hai ottenuto la medaglia Tecnico specialista.', 'Giorno 03 · 16:34'];
  const municipalDispatchPending=()=>state.routing?.municipalDispatchPending===true;
  function showRoutingCompletion(chapter){
    openPhone(routingComplete,{withHistory:true});
    const deliverRequest=()=>{
      if(state.routing!==chapter||!municipalDispatchPending())return;
      const dialog=document.querySelector('dialog[open]:not(#phone-dialog)');
      if(dialog){
        dialog.addEventListener('close',deliverRequest,{once:true});
        return;
      }
      delete chapter.municipalDispatchPending;
      save();
      renderShell();
      openPhone(municipalRequest,{withHistory:true});
    };
    window.setTimeout(deliverRequest,1000);
  }
  let fieldTimer,nextDayTimer,phoneHasFinalReport=false;
  let operationalMedalPending=false;
  const awaitingFinalReport=()=>districtRestored()&&state.nextDayStage===0&&!phoneHasFinalReport;
  function scheduleFieldDispatch(){
    if((!awaitingFieldDispatch()&&!awaitingFinalReport())||fieldTimer||document.querySelector('dialog[open]:not(#phone-dialog)'))return;
    fieldTimer=window.setTimeout(()=>{
      fieldTimer=undefined;
      if((!awaitingFieldDispatch()&&!awaitingFinalReport())||document.querySelector('dialog[open]:not(#phone-dialog)'))return;
      const first=state.fieldStage===0||awaitingFinalReport();
      state.fieldStage=first&&missions[state.completed]?1:2;
      save();
      renderShell();
      if(first || $('phone-dialog').open)openPhone();
      else notifyMessages(phoneMessages());
      scheduleFieldDispatch();
    },2000);
  }
  document.addEventListener('close',scheduleFieldDispatch,true);
  function scheduleNextDay(){
    if(!districtRestored()||state.nextDayStage!==1||nextDayTimer||document.querySelector('dialog[open]'))return;
    nextDayTimer=window.setTimeout(()=>{
      nextDayTimer=undefined;
      if(!districtRestored()||state.nextDayStage!==1||document.querySelector('dialog[open]'))return;
      state.nextDayStage=2;
      save();
      renderShell();
      openPhone();
    },3000);
  }
  document.addEventListener('close',scheduleNextDay,true);
  $('phone-dialog').addEventListener('close',()=>{
    if(!phoneHasFinalReport)return;
    phoneHasFinalReport=false;
    if(!districtRestored()||state.nextDayStage!==0)return;
    state.nextDayStage=1;
    save();
    renderShell();
    if(operationalMedalPending){
      operationalMedalPending=false;
      celebrateMedal('operativo');
    }
    scheduleNextDay();
  });
  const vlanSchoolMessage=['Formazione VLAN','Torna al Galilei. Impara a separare i quattro reparti del Palazzo dei servizi con le VLAN e a collegarli con trunk e routing.','Giorno 04 · 08:10'];
  const vlanSchoolComplete=['Formazione VLAN completata','Hai completato la formazione al Galilei. Hai configurato VLAN, trunk e gateway e verificato il percorso di riserva con STP.','Giorno 04 · 10:22'];
  const vlanMissionMessage=['Palazzo dei servizi','Dopo la manutenzione alcune postazioni del Palazzo sono rimaste isolate. Individua i guasti su porte access e trunk, attiva i gateway e collauda i collegamenti della scheda tecnica.','Giorno 04 · 13:56'];
  const vlanDoneMessage=['Collaudo completato','Il Palazzo dei servizi è operativo. I collegamenti tra i piani e il routing tra VLAN sono stati verificati. Hai ottenuto la medaglia Tecnico di distretto.','Giorno 04 · 15:41'];
  const vlanLessons=RZVlanUI.lessons;
  const vlanSchoolCount=vlanLessons.length+1;
  const vlanPassed=()=> (state.vlan?.passed.length??0)+Number(Boolean(state.vlan?.stpComplete));
  const vlanTrained=()=>vlanPassed()===vlanSchoolCount;
  const vlanFieldAvailable=()=>vlanTrained()||Boolean(state.vlan?.complete);
  const municipalMedalPending=()=>Boolean(state.routing?.municipalComplete&&state.routing.municipalMedalPending&&state.vlanMorningPending);
  const awaitingVlanMorning=()=>state.routing?.municipalComplete&&state.vlanMorningPending&&!municipalMedalPending();
  let vlanMorningTimer;
  function scheduleVlanMorning(){
    if(!awaitingVlanMorning()||vlanMorningTimer||document.querySelector('dialog[open]'))return;
    const chapter=state.routing;
    vlanMorningTimer=window.setTimeout(()=>{
      vlanMorningTimer=undefined;
      if(state.routing!==chapter||!awaitingVlanMorning()||document.querySelector('dialog[open]'))return;
      delete state.vlanMorningPending;
      save();
      renderShell();
      openPhone(vlanSchoolMessage,{withHistory:true});
    },1000);
  }
  function showMunicipalCompletion(){
    const chapter=state.routing;
    $('phone-dialog').addEventListener('close',()=>{
      if(state.routing!==chapter||!municipalMedalPending())return;
      celebrateMedal('specialista',()=>{
        if(state.routing!==chapter)return;
        delete chapter.municipalMedalPending;
        save();
        renderShell();
        scheduleVlanMorning();
      });
    },{once:true});
    openPhone(municipalReport,{withHistory:true});
  }
  const dhcpAvailable=()=>Boolean(state.vlan?.complete&&!state.vlan.medalPending);
  const dhcpPassed=()=>state.dhcp?.passed.length??0;
  const dhcpTrained=()=>dhcpPassed()===dhcpLessons.length;
  const dhcpMapOpen=()=>dhcpTrained()||Boolean(state.dhcp?.libraryPreviouslyUnlocked);
  const dhcpBriefingPending=()=>Boolean(dhcpAvailable()&&dhcpTrained()&&state.dhcp?.briefingPending);
  const dhcpFieldAvailable=()=>dhcpAvailable()&&dhcpMapOpen()&&!dhcpBriefingPending();
  const dhcpFieldNetworks=RZDhcp.networks.map(net=>({...net,pcName:'PC '+net.label}));
  function dhcpAssignmentInstruction(){
    if(state.dhcp?.marketComplete)return 'Il Mercato di Borgo Est è online.';
    if(state.dhcp?.marketPoolFixed)return 'Vai al Mercato di Borgo Est per attivare il relay DHCP.';
    if(state.dhcp?.complete)return 'Vai al Centro reti e controlla il pool DHCP del Mercato.';
    if(dhcpBriefingPending())return 'Borgo Est è aperto. Attendi il messaggio di Elena.';
    if(!dhcpMapOpen())return 'Torna al Galilei per la formazione DHCP.';
    return 'Vai alla Biblioteca di Borgo Est per configurare e collaudare il DHCP.';
  }
  const dhcpSchoolMessage=['Formazione DHCP','Torna al Galilei per la formazione DHCP. Ti servirà per collegare le postazioni della Biblioteca di Borgo Est.','Giorno 05 · 07:55'];
  const dhcpMissionMessage=['Biblioteca di Borgo Est','Hai completato la formazione DHCP e Borgo Est è ora accessibile dalla mappa. Inizia sul router con show ip dhcp pool per controllare la configurazione di BIBLIOTECA. Usa la scheda tecnica per configurare AMMINISTRAZIONE e verificare le esclusioni. Poi chiedi un indirizzo da ciascun PC, controlla i parametri con ipconfig /all, verifica il collegamento da PC Biblioteca a PC Amministrazione e verifica le assegnazioni sul router.','Giorno 05 · 13:38'];
  const dhcpDoneMessage=['Biblioteca online','I PC della Biblioteca e dell’Amministrazione ricevono un indirizzo dai rispettivi pool DHCP e comunicano tra loro. Il collaudo è concluso e la Biblioteca può aprire.','Giorno 05 · 15:12'];
  const marketServerName=RZDhcp.marketNetwork.serverName;
  const marketRequest=['Mercato di Borgo Est',`Le postazioni del Mercato non riescono a ottenere la configurazione corretta. Al Centro reti, apri il servizio DHCP di ${marketServerName} e confronta il pool MERCATO con la scheda tecnica. Uno dei parametri è errato. Correggilo prima di andare al Mercato.`,'Giorno 05 · 15:26'];
  const marketDoneMessage=['Mercato online','Il server del Centro reti assegna indirizzi distinti a entrambe le postazioni del Mercato attraverso il relay di R-MER. Collaudo completato.','Giorno 05 · 16:48'];
  const dhcpMedalPending=()=>Boolean(state.dhcp?.marketComplete&&state.dhcp.marketMedalPending);
  const appSchoolAvailable=()=>Boolean(state.dhcp?.marketComplete&&!dhcpMedalPending());
  const appSchoolPassed=()=>state.appSchool?.passed.length??0;
  const appSchoolTrained=()=>appSchoolPassed()===RZAppServices.lessons.length;
  const appSchoolTitle='Dal nome alla pagina';
  const appSchoolMessage=['Formazione DNS e HTTP','Stamattina il cielo è coperto su Valle Nord. Al Galilei ti aspetta un nuovo laboratorio. Imparerai a configurare il DNS e a pubblicare una pagina web dai servizi del server.','Giorno 06 · 08:20'];
  const appSchoolDoneMessage=['Prove superate','Hai risolto nomi e alias, seguito le deleghe DNS e pubblicato una pagina che si apre per nome. Ti scriverò quando ci sarà un nuovo intervento sul campo.','Giorno 06 · 11:34'];
  const marketWebRequest=['Mercato sul web','Il Mercato di Borgo Est vuole un sito per pubblicare gli orari e dare informazioni ai visitatori. Crea la pagina, pubblicala sul server web e rendila raggiungibile per nome.','Giorno 06 · 13:07'];
  const sportsRequest=['Siti irraggiungibili','La segreteria del Centro sportivo raggiunge i server tramite IP, ma i siti per nome non si aprono. Controlla il DNS locale e prova dal PC Segreteria sia il portale di Valle Nord sia il nuovo sito del Mercato.','Giorno 06 · 14:49'];
  const appFieldDoneMessage=['Collaudo riuscito','Dal Centro sportivo si aprono sia il portale di Valle Nord sia il nuovo sito del Mercato. Hai ottenuto la medaglia Tecnico dei servizi applicativi.','Giorno 06 · 16:23'];
  const appFieldAvailable=()=>appSchoolAvailable()&&appSchoolTrained();
  const appMedalPending=()=>Boolean(state.appField?.sportsComplete&&state.appField.medalPending);
  const transferSchoolAvailable=()=>Boolean(state.appField?.sportsComplete&&!appMedalPending());
  const transferSchoolPassed=()=>state.transferSchool?.passed.length??0;
  const transferSchoolTrained=()=>transferSchoolPassed()===RZTransferServices.lessons.length;
  const transferSchoolMessage=['Formazione Posta e FTP','Al Galilei ti aspettano due postazioni. Configura la posta del laboratorio, collegala al DNS e usa FTP per trasferire file con i permessi giusti.','Giorno 07 · 07:50'];
  const transferSchoolDoneMessage=['Formazione Posta e FTP completata','Hai superato tutte e quattro le prove del Galilei. Ora sai configurare la posta, usare il DNS per raggiungere il server e gestire i file via FTP in base ai permessi dell’utente.','Giorno 07 · 11:28'];
  const transferFieldComplete=index=>Boolean(state.transferField?.[index]?.complete);
  const nextTransferField=()=>!transferFieldComplete(0)?0:!transferFieldComplete(1)?1:-1;
  const transferNextMessage=()=>nextTransferField()<0?RZTransferServices.fieldDoneMessage:RZTransferServices.fieldMissions[nextTransferField()].notice;
  const transferAssignmentInstruction=()=>!transferSchoolTrained()?'Vai al Galilei per la formazione Posta e FTP.'
    :nextTransferField()===0?'Aiuta il Centro sportivo a inviare l’avviso al Municipio.'
    :nextTransferField()===1?'Raggiungi la Protezione civile e pubblica il nuovo piano dei turni.'
    :'I due interventi di posta e FTP sono conclusi.';
  const aclAvailable=()=>transferFieldComplete(1)&&!state.transferField[1].medalPending;
  const aclPassed=()=>state.acl?.passed.length??0;
  const aclTrained=()=>aclPassed()===acl.lessons.length;
  const aclFieldOpen=()=>aclTrained()&&!state.acl.westBriefing;
  const aclDone=index=>Boolean(state.acl?.field[index]?.complete);
  const nextAclMission=()=>aclDone(1)?null:acl.missions[Number(aclDone(0))];
  const aclInstruction=()=>!aclTrained()?'Vai al Galilei per la formazione sulle ACL.'
    :!aclFieldOpen()?'Leggi il messaggio di Elena per raggiungere Borgo Ovest.'
    :!aclDone(0)?'Raggiungi il Centro civico di Borgo Ovest e collauda gli accessi.'
    :!aclDone(1)?'Raggiungi il Centro sportivo e ripristina l’invio della posta.'
    :'I collaudi delle ACL sono conclusi.';
  const natAvailable=()=>aclDone(1)&&!state.acl.field[1].medalPending;
  const natPassed=()=>state.nat?.passed.length??0;
  const natTrained=()=>natPassed()===nat.lessons.length;
  const natDone=index=>Boolean(state.nat?.field[index]?.complete);
  const nextNatMission=()=>nat.missions.find((_,index)=>!natDone(index))??null;
  const natInstruction=()=>!natTrained()?'Vai al Galilei per la formazione su NAT e PAT.'
    :nextNatMission()?'Raggiungi la Biblioteca di Borgo Est e apri il catalogo a chi si collega da casa.'
    :'Il catalogo della Biblioteca è online.';
  const securityAvailable=()=>natDone(0)&&!state.nat.field[0].medalPending;
  const securityPassed=()=>state.security?.passed.length??0;
  const securityTrained=()=>securityPassed()===security.lessons.length;
  const securityDone=index=>Boolean(state.security?.field[index]?.complete);
  const securityComplete=()=>securityDone(security.missions.length-1);
  const securityOpen=index=>securityTrained()&&(index===0||securityDone(index-1));
  const nextSecurityMission=()=>security.missions.find((_,index)=>!securityDone(index))??null;
  const securityInstruction=()=>!securityTrained()?'Vai al Galilei per la formazione sulla sicurezza del router.'
    :nextSecurityMission()?.instruction??'Il Centro reti e l’Ospedale sono protetti.';
  // Dal capitolo 10 l’avanzamento segue le stesse regole: formazione, interventi in ordine, medaglia.
  function chapterFlow(info){
    const {key,rules}=info;
    const passed=()=>state[key]?.passed.length??0;
    // Il finale non ha prove: conta soltanto che il capitolo sia aperto.
    const trained=()=>rules.lessons.length?passed()===rules.lessons.length:info.available();
    const done=index=>Boolean(state[key]?.field[index]?.complete);
    // Nel finale i guasti arrivano insieme e si possono risolvere in qualsiasi ordine.
    const open=index=>trained()&&(info.anyOrder||index===0||done(index-1));
    const next=()=>rules.missions.find((_,index)=>!done(index))??null;
    return {...info,passed,trained,done,open,next,complete:()=>rules.missions.every((_,index)=>done(index)),
      medalField:()=>state[key]?.field.find(field=>field?.medalPending),
      instruction:()=>trained()?next()?.instruction??info.finished():info.training,
      heading:()=>trained()?next()?.title??'Interventi completati':rules.title,
      pendingMessage:()=>trained()?next()?.notice:rules.intro};
  }
  const wifiChapter=chapterFlow({number:10,key:'wifi',rules:wifi,label:'WI-FI',medal:'wifi',
    available:()=>securityComplete()&&!state.security.field.at(-1).medalPending,render:(index,field)=>renderRouterLab(wifiCourse,index,field),
    training:'Vai al Galilei per la formazione sulle reti Wi-Fi.',trainedLabel:'Formazione sul Wi-Fi completata ✓',finished:()=>'Il torneo e il Mercato sono collegati.'});
  const ipv6Chapter=chapterFlow({number:11,key:'ipv6',rules:ipv6,label:'IPV6',medal:'ipv6',
    available:()=>wifiChapter.complete()&&!wifiChapter.medalField(),render:(index,field)=>renderRouterLab(ipv6Course,index,field),
    training:'Vai al Galilei per la formazione su IPv6.',trainedLabel:'Formazione su IPv6 completata ✓',finished:()=>'I sensori e gli allarmi della città sono in rete.'});
  const vpnChapter=chapterFlow({number:12,key:'vpn',rules:vpn,label:'VPN',medal:'vpn',
    available:()=>ipv6Chapter.complete()&&!ipv6Chapter.medalField(),render:(index,field)=>renderRouterLab(vpnCourse,index,field),
    training:'Vai al Galilei per la formazione sulle VPN.',trainedLabel:'Formazione sulle VPN completata ✓',finished:()=>'I dati dell’Ospedale viaggiano protetti.'});
  const finaleChapter=chapterFlow({number:13,key:'finale',rules:finale,name:'Finale',label:'LA NOTTE DEL TEMPORALE',medal:'completata',anyOrder:true,
    available:()=>vpnChapter.complete()&&!vpnChapter.medalField(),render:index=>renderRouterLab(finaleCourses[finale.missions[index].engine],index,true),
    finished:()=>requestsSolved()?'Valle Nord è collegata e tutte le richieste della città sono risolte.':'Valle Nord è di nuovo collegata. Le prossime chiamate arrivano in «Richieste della città».'});
  const latestChapters=[finaleChapter,vpnChapter,ipv6Chapter,wifiChapter];
  // Dopo il finale: una missione mista alla settimana, scelta dal pannello «Richieste della città».
  const requestsAvailable=()=>finaleChapter.available()&&finaleChapter.complete()&&!finaleChapter.medalField();
  const requestOpen=index=>requestsAvailable()&&(requestsPreview?index<requests.missions.length:requests.isReleased(index,state.requestsFrom??Date.now()));
  const openRequests=()=>requests.missions.filter((_,index)=>requestOpen(index)).length;
  const requestReleaseDate=index=>requests.releaseDate(index,state.requestsFrom??Date.now());
  const requestDone=index=>Boolean(state.richieste?.field[index]?.complete);
  const requestsDone=()=>requests.missions.filter((_,index)=>requestDone(index)).length;
  const requestsSolved=()=>requestsDone()===requests.total;
  // Letto il passaggio di consegne, chi gioca prende il posto di Elena: cambia il titolo e il tesserino porta la sua medaglia.
  const coordinating=()=>requestsAvailable()&&requestsSolved()&&readMessages.has(messageKey(requests.completion));
  // Risolta la 20 con altre ancora aperte: Elena lo ricorda una volta. Le richieste non scadono.
  const requestsSkipped=()=>requestDone(requests.total-1)&&!requestsSolved();
  // Missione scelta per ultima dal giocatore: è quella segnalata sulla mappa.
  const activeRequest=()=>requestsAvailable()&&requests.missions[state.richieste?.active]?state.richieste.active:null;
  const chapterName=({number,name})=>name??'Capitolo '+number;
  // Dopo il finale Elena presenta le richieste: da quel messaggio in città è mattina.
  const requestsBegun=()=>requestsAvailable()&&readMessages.has(messageKey(requests.intro));
  const stormNight=()=>finaleChapter.available();
  // Il capitolo più avanzato tra questi, se il giocatore ci è arrivato.
  const latestChapter=()=>latestChapters.find(({available})=>available());
  function appAssignmentInstruction(){
    if(!appSchoolTrained())return 'Vai al Galilei per la formazione DNS e HTTP.';
    if(!state.appField?.published)return 'Vai al Mercato di Borgo Est e pubblica il suo sito.';
    if(!state.appField.sportsComplete)return 'Ripristina l’accesso ai siti dal Centro sportivo.';
    return 'Il sito del Mercato è online e il Centro sportivo naviga di nuovo.';
  }
  function pendingAppBriefing(){
    if(requestsAvailable())return !requestsBegun()?requests.intro
      :[requestsSkipped()&&requests.reminder,requestsSolved()&&requests.completion].find(message=>message&&!readMessages.has(messageKey(message)))??null;
    if(latestChapter()){
      const message=latestChapter().pendingMessage();
      return message&&!readMessages.has(messageKey(message))?message:null;
    }
    if(securityAvailable()){
      const message=!securityTrained()?security.intro:nextSecurityMission()?.notice;
      return message&&!readMessages.has(messageKey(message))?message:null;
    }
    if(natAvailable()){
      const message=!natTrained()?nat.intro:nextNatMission()?.notice;
      return message&&!readMessages.has(messageKey(message))?message:null;
    }
    if(aclAvailable()){
      const message=!aclTrained()?acl.intro:nextAclMission()?.notice;
      return message&&(state.acl?.westBriefing||!readMessages.has(messageKey(message)))?message:null;
    }
    if(transferSchoolAvailable()){
      const message=transferSchoolTrained()?transferSchoolDoneMessage:transferSchoolMessage;
      if(!readMessages.has(messageKey(message)))return message;
      const next=transferSchoolTrained()?transferNextMessage():null;
      return next&&!readMessages.has(messageKey(next))?next:null;
    }
    if(!appSchoolAvailable()||state.appField?.sportsComplete)return null;
    const message=!appSchoolTrained()?appSchoolMessage:state.appField?.published?sportsRequest:marketWebRequest;
    return readMessages.has(messageKey(message))?null:message;
  }
  let appBriefingTimer;
  function scheduleAppBriefing(){
    if(appBriefingTimer||document.querySelector('dialog[open]'))return;
    const message=pendingAppBriefing();
    if(!message)return;
    appBriefingTimer=window.setTimeout(()=>{
      appBriefingTimer=undefined;
      if(document.querySelector('dialog[open]'))return;
      if(pendingAppBriefing()!==message){
        scheduleAppBriefing();
        return;
      }
      if([requests.intro,requests.reminder].includes(message))$('phone-dialog').addEventListener('close',()=>renderShell(),{once:true});
      openPhone(message,{withHistory:true});
    },650);
  }
  document.addEventListener('close',scheduleAppBriefing,true);
  // La medaglia del coordinatore compare una volta, alla chiusura del passaggio di consegne.
  function celebrateCoordinator(){
    if(!coordinating()||state.coordinatorMedal)return;
    state.coordinatorMedal=true;
    save();
    renderShell();
    celebrateMedal('coordinatore');
  }
  $('phone-dialog').addEventListener('close',celebrateCoordinator);
  function highlightFirstAclMission(){
    city.locateBorgoOvest();
    state.acl.westLocated=true;
    save();
  }
  $('phone-dialog').addEventListener('close',()=>{
    if(!state.acl?.westBriefing||!readMessages.has(messageKey(acl.missions[0].notice)))return;
    state.acl.westBriefing=false;
    renderShell();
    highlightFirstAclMission();
  });
  function showAppFieldCompletion(){
    const chapter=state.appField;
    $('phone-dialog').addEventListener('close',()=>{
      if(state.appField!==chapter||!appMedalPending())return;
      celebrateMedal('servizi-applicativi',()=>{
        if(state.appField!==chapter)return;
        delete chapter.medalPending;
        save();
        renderShell();
        scheduleAppBriefing();
      });
    },{once:true});
    openPhone(appFieldDoneMessage,{withHistory:true});
  }
  function showTransferFieldCompletion(){
    const field=state.transferField[1];
    $('phone-dialog').addEventListener('close',()=>{
      if(state.transferField?.[1]!==field||!field.medalPending)return;
      celebrateMedal('posta-ftp',()=>{
        if(state.transferField?.[1]!==field)return;
        delete field.medalPending;
        save();
        renderShell();
        scheduleAppBriefing();
      });
    },{once:true});
    openPhone(RZTransferServices.fieldDoneMessage,{withHistory:true});
  }
  function showMarketCompletion(){
    const chapter=state.dhcp;
    $('phone-dialog').addEventListener('close',()=>{
      if(state.dhcp!==chapter||!dhcpMedalPending())return;
      celebrateMedal('servizi-rete',()=>{
        if(state.dhcp!==chapter)return;
        delete chapter.marketMedalPending;
        save();
        renderShell();
        scheduleAppBriefing();
      });
    },{once:true});
    openPhone(marketDoneMessage,{withHistory:true});
  }
  let dhcpBriefingTimer;
  function scheduleDhcpBriefing(){
    if(!dhcpBriefingPending()||dhcpBriefingTimer||document.querySelector('dialog[open]'))return;
    const chapter=state.dhcp;
    dhcpBriefingTimer=window.setTimeout(()=>{
      dhcpBriefingTimer=undefined;
      if(state.dhcp!==chapter||!dhcpBriefingPending()||document.querySelector('dialog[open]'))return;
      $('phone-dialog').addEventListener('close',()=>{
        if(state.dhcp!==chapter||!dhcpBriefingPending())return;
        chapter.briefingPending=false;
        save();
        renderShell();
        city.locateBorgoEst();
      },{once:true});
      openPhone(dhcpMissionMessage,{withHistory:true});
    },650);
  }
  document.addEventListener('close',scheduleDhcpBriefing,true);
  const vlanMedalPending=()=>Boolean(state.vlan?.complete&&state.vlan.medalPending);
  function showVlanCompletion(){
    const chapter=state.vlan;
    $('phone-dialog').addEventListener('close',()=>{
      if(state.vlan!==chapter||!vlanMedalPending())return;
      celebrateMedal('distretto',()=>{
        if(state.vlan!==chapter)return;
        delete chapter.medalPending;
        save();
        renderShell();
        openPhone(dhcpSchoolMessage,{withHistory:true});
      });
    },{once:true});
    openPhone(vlanDoneMessage,{withHistory:true});
  }
  document.addEventListener('close',scheduleVlanMorning,true);
  function phoneMessages(){
    const messages=[welcomeMessage];
    if(!graduated())return messages;
    messages.push(graduationMessage);
    if (hasBadgeProfile() && state.stormStage >= 1) messages.push(stormAlert);
    if (hasBadgeProfile() && !awaitingDispatch()) {
      const dispatchTimes=['08:54','10:14','11:43','13:06'];
      const restoreTimes=['10:12','11:41','13:04','14:38'];
      const destinations=['all’ospedale San Luca','alla sede della protezione civile','al Municipio','di nuovo alla Protezione civile'];
      for(let index=0;index<=state.completed;index++){
        const stage=index===state.completed?(state.fieldStage??2):2;
        if(index>0&&stage>=1)messages.push([missions[index-1].site+' · Collegamento ripristinato',fieldMessages[index-1],`Giorno 02 · ${restoreTimes[index-1]}`]);
        if(missions[index]&&stage===2)messages.push([missions[index].site,`Vai ${destinations[index]}. `+missions[index].radio.replace(/^«|»$/g,''),`Giorno 02 · ${dispatchTimes[index]}`]);
      }
    }
    if(nextDayStarted()){
      messages.push(schoolUpdate);
      if(state.routing?.ripComplete)messages.push(schoolUpdateComplete,routingRequest);
      if(state.routing?.ripComplete&&state.routing.complete){
        messages.push(routingComplete);
        if(!municipalDispatchPending())messages.push(municipalRequest);
      }
      if(state.routing?.municipalComplete){
        messages.push(municipalReport);
        if(!state.vlanMorningPending)messages.push(vlanSchoolMessage);
        if(vlanTrained())messages.push(vlanSchoolComplete);
        if(vlanFieldAvailable())messages.push(vlanMissionMessage);
        if(state.vlan?.complete)messages.push(vlanDoneMessage);
        if(dhcpAvailable())messages.push(dhcpSchoolMessage);
        if(dhcpFieldAvailable())messages.push(dhcpMissionMessage);
        if(state.dhcp?.complete)messages.push(dhcpDoneMessage,marketRequest);
        if(state.dhcp?.marketComplete)messages.push(marketDoneMessage);
        if(appSchoolAvailable()){
          messages.push(appSchoolMessage);
          if(appSchoolTrained())messages.push(appSchoolDoneMessage,marketWebRequest);
          if(state.appField?.published)messages.push(sportsRequest);
          if(state.appField?.sportsComplete)messages.push(appFieldDoneMessage);
          if(transferSchoolAvailable())messages.push(transferSchoolMessage);
          if(transferSchoolTrained()){
            messages.push(transferSchoolDoneMessage,RZTransferServices.fieldMissions[0].notice);
            if(transferFieldComplete(0))messages.push(RZTransferServices.fieldMissions[1].notice);
            if(transferFieldComplete(1))messages.push(RZTransferServices.fieldDoneMessage);
            if(aclAvailable())messages.push(acl.intro);
            if(aclTrained())messages.push(acl.missions[0].notice);
            if(aclDone(0))messages.push(acl.missions[1].notice);
            if(aclDone(1))messages.push(acl.completion);
            if(natAvailable()){
              messages.push(nat.intro);
              if(natTrained())messages.push(nat.missions[0].notice);
              if(natDone(0))messages.push(nat.completion);
            }
            if(securityAvailable()){
              messages.push(security.intro);
              security.missions.forEach((mission,index)=>{if(securityOpen(index))messages.push(mission.notice);});
              if(securityComplete())messages.push(security.completion);
            }
            for(const {rules,available,open,complete} of [...latestChapters].reverse()){
              if(!available())continue;
              messages.push(rules.intro);
              rules.missions.forEach((mission,index)=>{if(open(index)&&mission.notice!==rules.intro)messages.push(mission.notice);});
              if(complete())messages.push(rules.completion);
            }
            if(requestsBegun())messages.push(requests.intro);
            if(requestsAvailable())requests.missions.forEach((mission,index)=>{
              if(requestDone(index)||activeRequest()===index)messages.push(mission.notice);
              if(requestDone(index))messages.push(mission.completion);
            });
            if(requestsAvailable()&&readMessages.has(messageKey(requests.reminder)))messages.push(requests.reminder);
            // Il saluto finale arriva solo quando sono risolte tutte, anche se l’ultima non è la 20.
            if(requestsAvailable()&&requestsSolved())messages.push(requests.completion);
          }
        }
      }
    }
    return messages;
  }
  const deliveredMessages = new Set();
  const readMessages = new Set(state.phoneRead);
  function storeReadMessages(){state.phoneRead=[...readMessages];}
  function resetPhoneRead(replayMessage){
    const retained=new Set(phoneMessages().filter(message=>message!==replayMessage).map(messageKey));
    for(const key of readMessages)if(!retained.has(key))readMessages.delete(key);
    storeReadMessages();
  }
  const messageKey=entry=>{
    const [context,message]=entry;
    // Keep the stored read receipt for the Market briefing after changing its labels.
    if(entry===marketRequest)return JSON.stringify(['Missione 09 · '+context,message.replace(marketServerName,'Server1')]);
    // Preserve read receipts after shortening the chapter 5 completion title.
    if(entry===appSchoolDoneMessage)return JSON.stringify(['Formazione DNS e HTTP completata',message]);
    return JSON.stringify([context,message]);
  };
  function notifyMessages(messages){
    const keys=messages.map(messageKey);
    if (keys.some(key=>!readMessages.has(key)&&!deliveredMessages.has(key))) {
      keys.forEach(key=>deliveredMessages.add(key));
      document.dispatchEvent(new Event('retezero:message'));
    }
  }
  function openPhone(focusedMessage,{withHistory=false,throughFocused=false}={}){
    const history=!focusedMessage||withHistory||throughFocused?phoneMessages():[focusedMessage];
    if(focusedMessage&&!history.includes(focusedMessage))history.push(focusedMessage);
    const focusIndex=throughFocused?history.indexOf(focusedMessage):-1;
    const messages=focusIndex>=0?history.slice(0,focusIndex+1):history;
    const unread=messages.filter(message=>!readMessages.has(messageKey(message)));
    const newestMessage=focusedMessage
      ?unread.find(message=>message===focusedMessage)
      :unread.at(-1);
    if(newestMessage)notifyMessages([newestMessage]);
    if(unread.length||(!state.welcomeRead&&messages.includes(welcomeMessage))){
      if(messages.includes(welcomeMessage))state.welcomeRead=true;
      for(const message of unread)readMessages.add(messageKey(message));
      storeReadMessages();
      save();
    }
    const list = $('phone-messages');
    list.replaceChildren(...messages.map(entry => {
      const [context,message,arrival]=entry;
      const item = document.createElement('li');
      const heading = document.createElement('div');
      heading.className='phone-message-heading';
      const label = document.createElement('small');
      const timestamp = document.createElement('small');
      timestamp.className='phone-message-time';
      timestamp.textContent=arrival;
      const bubble = document.createElement('p');
      label.textContent = context;
      if(entry===newestMessage)item.classList.add('phone-message-new');
      bubble.textContent = message.replace(/^«|»$/g, '');
      heading.append(label,timestamp);
      item.append(heading,bubble);
      return item;
    }));
    phoneHasGraduation=Boolean(state.graduationPending&&messages.includes(graduationMessage));
    phoneHasFinalReport=!focusedMessage&&districtRestored()&&state.nextDayStage===0&&state.fieldStage===2;
    if (!$('phone-dialog').open) $('phone-dialog').showModal();
    const briefingIndex=focusedMessage||newestMessage
      ?messages.indexOf(focusedMessage??newestMessage)
      :2 * activeBuilding?.mission + 2;
    const briefing=list.children[briefingIndex];
    if (briefing) {
      list.scrollTop += briefing.getBoundingClientRect().top - list.getBoundingClientRect().top;
    } else {
      list.scrollTop = list.scrollHeight;
    }
  }
  function scheduleSchoolDispatch(message,isPending){
    const showRequest=()=>{
      if(!isPending())return;
      const phone=$('phone-dialog');
      if(phone.open){
        phone.addEventListener('close',showRequest,{once:true});
        return;
      }
      if(!document.querySelector('dialog[open]'))openPhone(message,{withHistory:true});
    };
    window.setTimeout(showRequest,2000);
  }
  function scheduleSchoolMessage(chapter,delay=1000){
    const showMessage=()=>{
      if(state.routing!==chapter||!chapter.ripComplete||chapter.complete)return;
      const phone=$('phone-dialog');
      if(phone.open){
        phone.addEventListener('close',showMessage,{once:true});
        return;
      }
      const dialog=document.querySelector('dialog[open]');
      if(dialog&&!(dialog===$('building-dialog')&&activeBuilding?.id==='school')){
        dialog.addEventListener('close',showMessage,{once:true});
        return;
      }
      openPhone(schoolUpdateComplete);
    };
    if(delay)window.setTimeout(showMessage,delay);
    else showMessage();
  }
  function scheduleWelcomeMessage(){
    const startedState=state;
    window.setTimeout(()=>{
      if(state!==startedState||state.welcomeRead||state.studied.length||state.completed)return;
      const dialog=document.querySelector('dialog[open]');
      if(dialog){
        dialog.addEventListener('close',scheduleWelcomeMessage,{once:true});
        return;
      }
      openPhone(welcomeMessage);
    },2000);
  }
  // Con una richiesta scelta, il telefono si apre sul suo messaggio, in qualunque ordine si risolvano.
  const requestMessage=()=>{
    const index=activeRequest();
    return index===null?undefined:requests.missions[index][requestDone(index)?'completion':'notice'];
  };
  const openRequestPhone=()=>openPhone(requestMessage(),{withHistory:true,throughFocused:Boolean(requestMessage())});
  $('phone-open').addEventListener('click', ()=>activeRequest()===null||requestsSolved()||(requestsSkipped()&&activeRequest()===requests.total-1)?openPhone():openRequestPhone());
  const missionBuildings=['hospital','rescue','townhall','rescue'];
  function chapterSchoolCounts(chapter){
    const latest=latestChapters.find(({number})=>number===chapter);
    if(latest)return [latest.passed(),latest.rules.lessons.length];
    if(chapter===9)return [securityPassed(),security.lessons.length];
    if(chapter===8)return [natPassed(),nat.lessons.length];
    if(chapter===7)return [aclPassed(),acl.lessons.length];
    if(chapter===6)return [transferSchoolPassed(),RZTransferServices.lessons.length];
    if(chapter===5)return [appSchoolPassed(),RZAppServices.lessons.length];
    if(chapter===4)return [dhcpPassed(),dhcpLessons.length];
    if(chapter===3)return [vlanPassed(),vlanSchoolCount];
    if(chapter===2)return [routingLessonResults(state.routing).filter(Boolean).length,routingLessons.length];
    return [state.studied.length,lessons.length];
  }
  function totalChapterCounts(counts){
    const total=[0,0];
    for(const chapter of [1,2,3,4,5,6,7,8,9,10,11,12,13]){
      const [passed,available]=counts(chapter);
      total[0]+=passed;
      total[1]+=available;
    }
    return total;
  }
  function chapterMissionCounts(chapter){
    const latest=latestChapters.find(({number})=>number===chapter);
    if(latest)return [latest.rules.missions.filter((_,index)=>latest.done(index)).length,latest.rules.missions.length];
    if(chapter===9)return [security.missions.filter((_,index)=>securityDone(index)).length,security.missions.length];
    if(chapter===8)return [nat.missions.filter((_,index)=>natDone(index)).length,nat.missions.length];
    if(chapter===7)return [acl.missions.filter((_,index)=>aclDone(index)).length,acl.missions.length];
    if(chapter===6)return [RZTransferServices.fieldMissions.filter((_,index)=>transferFieldComplete(index)).length,RZTransferServices.fieldMissions.length];
    if(chapter===5)return [Number(Boolean(state.appField?.published))+Number(Boolean(state.appField?.sportsComplete)),2];
    if(chapter===4)return [Number(Boolean(state.dhcp?.complete))+Number(Boolean(state.dhcp?.marketComplete)),2];
    if(chapter===3)return [Number(Boolean(state.vlan?.complete)),1];
    if(chapter===2){
      const results=[state.routing?.complete,state.routing?.municipalComplete];
      return [results.filter(Boolean).length,results.length];
    }
    return [state.completed,missions.length];
  }
  // Il tempo cambia durante la giornata, in base all’ora dell’ultimo messaggio.
  const skies={sun:['Sereno','sun'],partly:['Poco nuvoloso','clearing'],clearing:['Schiarite','clearing'],
    cloud:['Nuvoloso','cloud'],rain:['Pioggia','rain'],wind:['Ventoso','wind']};
  const dailySky={
    'Giorno 03':{'00:00':'cloud','16:00':'clearing'},
    'Giorno 04':{'00:00':'sun','15:00':'partly'},
    'Giorno 05':{'00:00':'partly','15:00':'sun'},
    'Giorno 06':{'00:00':'cloud','16:00':'clearing'},
    'Giorno 07':{'00:00':'rain','14:00':'cloud','17:00':'clearing'},
    'Giorno 08':{'00:00':'sun','14:00':'wind'},
    'Giorno 09':{'00:00':'cloud','12:00':'rain','15:00':'clearing'},
    'Giorno 10':{'00:00':'wind','11:00':'cloud','14:00':'partly','17:00':'sun'},
    'Giorno 11':{'00:00':'sun','10:00':'partly','15:00':'wind','18:00':'cloud'},
    'Giorno 12':{'00:00':'rain','10:00':'cloud','14:00':'rain','17:00':'clearing'},
    'Giorno 13':{'00:00':'sun','11:00':'partly','15:00':'cloud'},
    'Giorno 15':{'00:00':'partly','10:00':'sun'},
    'Giorno 16':{'00:00':'cloud','11:00':'partly'},
    'Giorno 17':{'00:00':'wind','12:00':'cloud'},
    'Giorno 18':{'00:00':'rain','09:00':'clearing'},
    'Giorno 19':{'00:00':'sun','13:00':'partly'},
    'Giorno 20':{'00:00':'cloud','17:00':'clearing'},
    'Giorno 21':{'00:00':'partly','10:00':'wind'},
    'Giorno 22':{'00:00':'rain','12:00':'cloud'},
    'Giorno 23':{'00:00':'sun','17:00':'cloud'},
    'Giorno 24':{'00:00':'wind','09:00':'partly'},
    'Giorno 25':{'00:00':'cloud','13:00':'rain'},
    'Giorno 26':{'00:00':'clearing','19:00':'partly'},
    'Giorno 27':{'00:00':'sun','11:00':'wind'},
    'Giorno 28':{'00:00':'partly','10:00':'cloud'},
    'Giorno 29':{'00:00':'wind','11:00':'sun'},
    'Giorno 30':{'00:00':'rain','09:00':'clearing'},
    'Giorno 31':{'00:00':'cloud','17:00':'sun'},
    'Giorno 32':{'00:00':'rain','15:00':'partly'},
    'Giorno 33':{'00:00':'partly','10:00':'wind'},
    'Giorno 34':{'00:00':'cloud','12:00':'sun'},
    'Giorno 35':{'00:00':'sun'}
  };
  // Solo in locale: ?meteo=pioggia mostra un tempo a scelta; ?meteo=temporale la sera dei fulmini.
  const previewStorm=localParams?.get('meteo')==='temporale';
  const previewSky={sereno:'sun',nuvoloso:'cloud',pioggia:'rain',vento:'wind'}[localParams?.get('meteo')];
  function renderShell(){
    const [day, messageTime]=(requestMessage()??phoneMessages().at(-1))[2].split(' · ');
    // Nel finale il temporale dura finché ogni guasto è risolto, poi torna il sereno.
    const request=activeRequest();
    const finaleNight=stormNight()&&request===null&&!requestsBegun(),finaleClear=finaleNight&&finaleChapter.complete()&&!finaleChapter.medalField();
    const schoolEvening=previewStorm||(finaleNight&&!finaleClear)||(awaitingDispatch()&&!state.graduationPending&&(state.stormStage??0)===0);
    const afterMunicipioNight=districtRestored()&&(state.nextDayStage===1||awaitingVlanMorning());
    const dayThree=nextDayStarted();
    const vlanAvailable=dayThree&&state.routing?.municipalComplete&&!state.vlanMorningPending;
    const map=$('map-stage');
    const night=Boolean(schoolEvening||afterMunicipioNight||finaleClear);
    const sky=night?undefined:previewSky??Object.entries(dailySky[day]??{}).filter(([from])=>from<=messageTime).at(-1)?.[1];
    map.classList.toggle('storm',schoolEvening||sky==='rain');
    map.classList.toggle('night',night);
    const cloudy=sky==='cloud'||sky==='rain';
    map.classList.toggle('cloudy',cloudy);
    city.setLighting(night ? 'night' : cloudy ? 'cloudy' : 'day',schoolEvening||sky==='rain');
    let weather={label:'Schiarite',icon:'clearing'};
    if(sky)weather={label:skies[sky][0],icon:skies[sky][1]};
    else if(dayThree||state.completed>=2)weather={label:'Sereno',icon:'sun'};
    else if(state.completed===1)weather={label:'Poco nuvoloso',icon:'clearing'};
    if(schoolEvening)weather={label:'Temporale',icon:'storm'};
    if(afterMunicipioNight||finaleClear)weather={label:'Notte serena',icon:'moon'};
    const time=finaleNight?messageTime:afterMunicipioNight||schoolEvening?'21:20':messageTime;
    const weatherPanel = document.querySelector('.weather');
    weatherPanel.setAttribute('aria-label', `Meteo della simulazione: ${weather.label.toLowerCase()}, ${day.toLowerCase()}, ore ${time}`);
    weatherPanel.querySelector('use').setAttribute('href', `#weather-${weather.icon}`);
    weatherPanel.querySelector('span').replaceChildren(
      document.createTextNode(weather.label),
      Object.assign(document.createElement('small'), {textContent:`${day.toUpperCase()} · ${time} · VALLE NORD`})
    );
    const rank=badgeTitle(avatars[state.avatar]?.role||'Tecnico');
    $('phone-open').hidden=false;
    document.querySelector('.profile-chip').hidden=!graduated();
    $('profile-rank').replaceChildren(document.createTextNode('Il tuo tesserino'),Object.assign(document.createElement('small'),{textContent:graduated()?(hasBadgeProfile()?`${rank} · ${xp()} XP`:'Da configurare'):`Da ottenere · ${state.studied.length}/${lessons.length} prove`}));
    document.querySelector('.profile-chip').setAttribute('aria-label',graduated()?'Apri il tuo tesserino da tecnico':`Il tuo tesserino: completa le ${lessons.length} prove della scuola`);
    $('progress-label').textContent=latestChapter()?(latestChapter().trained()?'INTERVENTI':'PROVE SCUOLA'):securityAvailable()?(securityTrained()?'INTERVENTI':'PROVE SCUOLA'):natAvailable()?(natTrained()?'INTERVENTI':'PROVE SCUOLA'):aclAvailable()?(aclTrained()?'INTERVENTI':'PROVE SCUOLA'):transferSchoolAvailable()?(transferSchoolTrained()?'INTERVENTI':'PROVE SCUOLA'):appFieldAvailable()?'INTERVENTI':appSchoolAvailable()?'PROVE SCUOLA':'PERCORSO';
    $('progress-count').textContent=(latestChapter()?(latestChapter().trained()?chapterMissionCounts:chapterSchoolCounts)(latestChapter().number):securityAvailable()?(securityTrained()?chapterMissionCounts(9):chapterSchoolCounts(9)):natAvailable()?(natTrained()?chapterMissionCounts(8):chapterSchoolCounts(8)):aclAvailable()?(aclTrained()?chapterMissionCounts(7):chapterSchoolCounts(7)):transferSchoolAvailable()?(transferSchoolTrained()?chapterMissionCounts(6):chapterSchoolCounts(6)):appFieldAvailable()?chapterMissionCounts(5):appSchoolAvailable()?chapterSchoolCounts(5)
      :chapterMissionCounts(dhcpAvailable()?4:vlanAvailable?3:dayThree?2:1)).join('/');
    $('journey').replaceChildren();
    const stages=[{id:'school',title:'Scuola di reti',info:`${chapterSchoolCounts(1).join('/')} prove`,done:graduated(),active:!graduated()},...missions.map((mission,index)=>({id:missionBuildings[index],missionIndex:index,title:index===3?mission.title:mission.site,info:!graduated()?'Richiede tesserino':index===state.completed?(index===3?'Protezione civile · VLSM':mission.title):'In attesa',done:index<state.completed,active:graduated()&&index===state.completed}))];
    if(dayThree&&!vlanAvailable){
      const trained=Boolean(state.routing?.ripComplete);
      stages.splice(0,stages.length,{id:'school',title:schoolUpdateTitle,info:'Routing statico e RIP',active:!trained,done:trained});
      if(trained)stages.push({id:'hospital',title:'Richiesta di assistenza',info:'Ospedale · Centrale · Protezione civile',active:!state.routing.complete,done:state.routing.complete});
      if(trained&&state.routing.complete&&!municipalDispatchPending())stages.push({id:'townhall',title:municipalTitle,info:'Routing dinamico · RIPv2',active:!state.routing.municipalComplete,done:state.routing.municipalComplete});
    }
    let currentAssignment;
    // Il conto delle settimane parte dalla fine del gioco e resta anche se si rifà il finale.
    if(requestsAvailable()&&!state.requestsFrom){
      state.requestsFrom=Date.now();
      save();
    }
    $('city-requests').hidden=!requestsAvailable();
    // Anche la home legge requestsSeen, per l'etichetta «Nuova missione» (home/assets/scripts/novita.js).
    const freshRequests=Math.max(0,openRequests()-(state.requestsSeen??0));
    $('city-requests').classList.toggle('has-new',freshRequests>0);
    $('city-requests-count').textContent=freshRequests===1?'Nuova missione':freshRequests?freshRequests+' nuove missioni':`Risolte ${requestsDone()} su ${requests.total}`;
    if(vlanAvailable){
      const trained=vlanTrained();
      const trainingInfo=vlanPassed()===vlanLessons.length?RZStp.title:'Switch, trunk e routing';
      stages.splice(0,stages.length,{
        id:'school',title:vlanSchoolMessage[0],info:trainingInfo,active:!trained,done:trained
      });
      if(trained)stages.push({
        id:'services',title:vlanMissionMessage[0],info:'Quattro piani · Quattro VLAN',
        active:!state.vlan?.complete,done:state.vlan?.complete
      });
      currentAssignment=stages.at(-1);
    }
    if(dhcpAvailable()){
      const trained=dhcpTrained();
      stages.splice(0,stages.length,{id:'school',title:'Formazione DHCP',info:`${chapterSchoolCounts(4).join('/')} prove`,active:!trained,done:trained});
      if(dhcpFieldAvailable())stages.push({id:'library',title:dhcpMissionMessage[0],info:'Biblioteca e Amministrazione · DHCP',active:!state.dhcp?.complete,done:state.dhcp?.complete});
      if(state.dhcp?.complete)stages.push({
        id:state.dhcp.marketPoolFixed?'market':'network-centre',
        title:marketRequest[0],
        info:state.dhcp.marketPoolFixed?'Mercato · Relay e collaudo':'Centro reti · Controllo del pool',
        active:!state.dhcp.marketComplete,done:state.dhcp.marketComplete
      });
    }
    if(appSchoolAvailable()){
      const trained=appSchoolTrained();
      const published=Boolean(state.appField?.published);
      const restored=Boolean(state.appField?.sportsComplete);
      stages.splice(0,stages.length,
        {id:'school',title:appSchoolMessage[0],info:`${chapterSchoolCounts(5).join('/')} prove`,active:!trained,done:trained},
        {id:'market',title:marketWebRequest[0],info:trained?'Mercato · Pubblicazione del sito':'Dopo la formazione',
          active:trained&&!published,done:published,locked:!trained},
        {id:'sports-centre',title:sportsRequest[0],info:published?'Centro sportivo · DNS della segreteria':'Dopo il Mercato',
          active:published&&!restored,done:restored,locked:!published}
      );
    }
    if(transferSchoolAvailable()){
      const trained=transferSchoolTrained();
      stages.splice(0,stages.length,{id:'school',title:transferSchoolMessage[0],info:`${chapterSchoolCounts(6).join('/')} prove`,active:!trained,done:trained},
        ...RZTransferServices.fieldMissions.map(({site,title},index)=>({
          id:site,title,info:index===0?'Centro sportivo · Posta e DNS':'Protezione civile · Trasferimento FTP',
          active:trained&&nextTransferField()===index,done:transferFieldComplete(index),
          locked:!trained||(index===1&&!transferFieldComplete(0))
        })));
    }
    if(aclAvailable()){
      stages.splice(0,stages.length,
        {id:'school',title:acl.title,info:`${chapterSchoolCounts(7).join('/')} prove`,active:!aclTrained(),done:aclTrained()},
        ...acl.missions.map((mission,index)=>({
          id:mission.site,title:mission.title,info:index?'Centro sportivo · Posta e ACL':'Borgo Ovest · Centro civico',
          active:aclFieldOpen()&&nextAclMission()===mission,done:aclDone(index),
          locked:!aclFieldOpen()||(index>0&&!aclDone(index-1))
        })));
    }
    if(natAvailable()){
      stages.splice(0,stages.length,
        {id:'school',title:nat.title,info:`${chapterSchoolCounts(8).join('/')} prove`,active:!natTrained(),done:natTrained()},
        ...nat.missions.map((mission,index)=>({
          id:mission.site,title:mission.title,info:'Biblioteca · PAT e port forwarding',
          active:natTrained()&&nextNatMission()===mission,done:natDone(index),locked:!natTrained()
        })));
    }
    if(securityAvailable()){
      stages.splice(0,stages.length,
        {id:'school',title:security.title,info:`${chapterSchoolCounts(9).join('/')} prove`,active:!securityTrained(),done:securityTrained()},
        ...security.missions.map((mission,index)=>({
          id:mission.site,title:mission.title,info:mission.info,
          active:securityTrained()&&nextSecurityMission()===mission,done:securityDone(index),locked:!securityOpen(index)
        })));
    }
    if(latestChapter()){
      const {number,rules,trained,done,open,next,anyOrder}=latestChapter();
      stages.splice(0,stages.length,
        ...(rules.lessons.length?[{id:'school',title:rules.title,info:`${chapterSchoolCounts(number).join('/')} prove`,active:!trained(),done:trained()}]:[]),
        ...rules.missions.map((mission,index)=>({
          id:mission.site,title:mission.title,info:mission.info,
          active:trained()&&(anyOrder?!done(index):next()===mission),done:done(index),locked:!open(index)
        })));
    }
    if(request!==null){
      const {site,title,info}=requests.missions[request],done=requestDone(request);
      stages.splice(0,stages.length,{id:site,title,info,active:!done,done});
      $('progress-label').textContent='RICHIESTE';
      $('progress-count').textContent=requestsDone()+'/'+requests.total;
    }
    stages.filter(stage=>(!awaitingDispatch()||stage.id==='school')&&!(stage.active&&awaitingFieldDispatch())&&
      (stage.missionIndex!==3||state.completed>=3)&&(['services','library','network-centre','market','sports-centre','civic-centre'].includes(stage.id)||
        isBuildingDiscovered(stage.id,state.completed,state.studied))).forEach((stage,i)=>{
      const button=makeButton('',()=>openBuilding(stage.id,false,stage.missionIndex),
        'journey-step'+(stage.active?' current':'')+(stage.done?' done':''));
      button.disabled=Boolean(stage.locked);
      const number=Object.assign(document.createElement('span'),{
        className:'step-number',textContent:stage.done?'✓':String(dayThree?i+1:i).padStart(2,'0')
      });
      const text=document.createElement('span');
      const title=Object.assign(document.createElement('strong'),{textContent:stage.title});
      const description=Object.assign(document.createElement('small'),{
        textContent:stage.done?(stage.id==='school'?'Completata ✓':'Online ✓'):stage.info
      });
      text.append(title,description);
      button.append(number,text);
      $('journey').append(button);
    });
    $('world-status').textContent=!graduated()?'La scuola è aperta. Inizia da lì.':(awaitingDispatch()||awaitingFieldDispatch())?'In attesa di indicazioni dalla centrale.':state.completed<missions.length?`${missions[state.completed].site}: intervento disponibile.`:'Distretto riconnesso. Tutti gli interventi completati.';
    $('brief-instruction').textContent=!graduated()?'Completa la scuola, poi ripristina le tre sedi.':(awaitingDispatch()||awaitingFieldDispatch())?'Attendi il messaggio di Elena.':state.completed<missions.length?'Scegli la sede segnalata per il prossimo intervento.':'Le tre sedi sono di nuovo online.';
    if(graduated()&&!hasBadgeProfile()){
      const instruction='Configura il tesserino con nome, età e avatar per iniziare gli interventi.';
      $('world-status').textContent=instruction;
      $('brief-instruction').textContent=instruction;
    }
    if(dayThree){
      const instruction=!state.routing?.ripComplete?'Torna alla scuola di reti per l’aggiornamento.':state.routing.municipalComplete?'Il Municipio comunica con Ospedale e Protezione civile.':municipalDispatchPending()?'Attendi il prossimo messaggio di Elena.':state.routing?.complete?'Vai al Municipio e collegalo alle altre sedi con RIP.':'Verifica il percorso tra ospedale e Protezione civile.';
      $('world-status').textContent=instruction;
      $('brief-instruction').textContent=instruction;
    }
    if(state.routing?.municipalComplete){
      const instruction=municipalMedalPending()?'Il Municipio comunica con Ospedale e Protezione civile.':state.vlanMorningPending?'Attendi il messaggio di Elena al mattino.':vlanTrained()?(state.vlan?.complete?'Palazzo dei servizi collaudato.':'Raggiungi il Palazzo dei servizi.'):vlanPassed()===vlanLessons.length?'Torna al Galilei per la prova su STP.':'Elena ti aspetta al Galilei per la formazione VLAN.';
      $('world-status').textContent=instruction;
      $('brief-instruction').textContent=instruction;
    }
    if(dhcpAvailable()){
      const instruction=request!==null?(requestDone(request)?'Richiesta risolta. Apri «Richieste della città» per vedere le altre.':requests.missions[request].instruction)
        :latestChapter()?latestChapter().instruction():securityAvailable()?securityInstruction():natAvailable()?natInstruction():aclAvailable()?aclInstruction():transferSchoolAvailable()?transferAssignmentInstruction():appSchoolAvailable()
        ?appAssignmentInstruction()
        :dhcpAssignmentInstruction();
      $('world-status').textContent=instruction;
      $('brief-instruction').textContent=instruction;
    }
    const activeRouterFilter=$('cli-router-panel').querySelector('button[aria-pressed="true"]');
    (activeRouterFilter.hidden?$('cli-router-panel').querySelector('.cli-mode-picker button'):activeRouterFilter).click();
    const dayThreeMarkers=dayThree
      ?state.routing?.ripComplete
        ?new Map([
          ['school','Aggiornamento completato ✓'],
          ['hospital','Richiesta di assistenza'],
          ['hq','Centrale'],
          ['rescue','Protezione civile · Destinazione']
        ])
        :new Map([['school',schoolUpdateTitle]])
      :null;
    if(dayThreeMarkers&&state.routing?.ripComplete&&state.routing.complete&&!municipalDispatchPending())dayThreeMarkers.set('townhall',municipalTitle);
    let visibleMarkers=currentAssignment
      ?new Map([[currentAssignment.id,currentAssignment.title]])
      :dayThreeMarkers;
    if(vlanAvailable&&state.vlan?.complete)visibleMarkers.set('services',vlanMissionMessage[0]);
    if(vlanAvailable&&vlanTrained())visibleMarkers.set('school','Formazione VLAN completata ✓');
    let schoolProgress;
    let activityProgress;
    if(dhcpAvailable()){
      schoolProgress=Math.round(dhcpPassed()/dhcpLessons.length*100);
      visibleMarkers=new Map([['school',dhcpTrained()?'Formazione DHCP completata ✓':'Formazione DHCP']]);
      if(dhcpFieldAvailable()){
        visibleMarkers.set('library','Biblioteca · Configurazione e collaudo DHCP');
        if(state.dhcp?.complete)visibleMarkers.set('network-centre','Pool DHCP del Mercato');
        if(state.dhcp?.marketPoolFixed)visibleMarkers.set('market','Relay DHCP e collaudo');
      }
    }
    if(appSchoolAvailable()){
      schoolProgress=Math.round(appSchoolPassed()/RZAppServices.lessons.length*100);
      visibleMarkers=new Map([['school',appSchoolTrained()?'Formazione DNS e HTTP completata ✓':appSchoolMessage[0]]]);
      if(appFieldAvailable()){
        visibleMarkers.set('market',state.appField?.published?'Sito pubblicato ✓':marketWebRequest[0]);
        if(state.appField?.published)visibleMarkers.set('sports-centre',state.appField.sportsComplete?'Accesso ripristinato ✓':sportsRequest[0]);
      }
    }
    if(transferSchoolAvailable()){
      schoolProgress=Math.round(transferSchoolPassed()/RZTransferServices.lessons.length*100);
      visibleMarkers=new Map([['school',transferSchoolTrained()?'Formazione Posta e FTP completata ✓':transferSchoolMessage[0]]]);
      activityProgress=new Map();
      if(transferSchoolTrained())RZTransferServices.fieldMissions.forEach(({site,title},index)=>{
        if(index===1&&!transferFieldComplete(0))return;
        const complete=transferFieldComplete(index);
        visibleMarkers.set(site,complete?title+' ✓':title);
        const verified=state.transferField?.[index]?.verified;
        activityProgress.set(site,complete?100:verified&&Object.values(verified).some(Boolean)?50:0);
      });
    }
    if(aclAvailable()){
      schoolProgress=Math.round(aclPassed()/acl.lessons.length*100);
      visibleMarkers=new Map([['school',aclTrained()?'Formazione ACL completata ✓':acl.title]]);
      activityProgress=new Map();
      if(aclFieldOpen())acl.missions.forEach((mission,index)=>{
        if(index>0&&!aclDone(index-1))return;
        visibleMarkers.set(mission.site,mission.title);
        const lab=state.acl.field[index];
        const started=lab&&(lab.started||Object.keys(lab.observed).length>0);
        activityProgress.set(mission.site,aclDone(index)?100:started?50:0);
      });
    }
    if(natAvailable()){
      schoolProgress=Math.round(natPassed()/nat.lessons.length*100);
      visibleMarkers=new Map([['school',natTrained()?'Formazione NAT e PAT completata ✓':nat.title]]);
      activityProgress=new Map();
      if(natTrained())nat.missions.forEach((mission,index)=>{
        visibleMarkers.set(mission.site,mission.title);
        activityProgress.set(mission.site,natDone(index)?100:state.nat.field[index]?.started?50:0);
      });
    }
    if(securityAvailable()){
      schoolProgress=Math.round(securityPassed()/security.lessons.length*100);
      visibleMarkers=new Map([['school',securityTrained()?'Formazione sulla sicurezza completata ✓':security.title]]);
      activityProgress=new Map();
      security.missions.forEach((mission,index)=>{
        if(!securityOpen(index))return;
        visibleMarkers.set(mission.site,mission.title);
        activityProgress.set(mission.site,securityDone(index)?100:state.security.field[index]?.started?50:0);
      });
    }
    if(latestChapter()){
      const {key,rules,passed,trained,done,open,trainedLabel}=latestChapter();
      schoolProgress=rules.lessons.length?Math.round(passed()/rules.lessons.length*100):100;
      visibleMarkers=new Map([['school',trained()?trainedLabel??'Prove completate ✓':rules.title]]);
      activityProgress=new Map();
      rules.missions.forEach((mission,index)=>{
        if(!open(index))return;
        visibleMarkers.set(mission.site,mission.title);
        activityProgress.set(mission.site,done(index)?100:state[key]?.field[index]?.started?50:0);
      });
    }
    if(request!==null){
      const {site,title}=requests.missions[request];
      visibleMarkers=new Map([['school','Prove completate ✓'],[site,title]]);
      activityProgress=new Map([[site,requestDone(request)?100:state.richieste.field[request]?.started?50:0]]);
    }
    city.update(state,awaitingDispatch(),visibleMarkers,schoolProgress,dhcpAvailable()&&dhcpMapOpen(),activityProgress,aclTrained());
    // Nel finale ogni servizio riparato riaccende la sua zona della città.
    city.showLights(finaleNight?Object.fromEntries(finale.missions.map((mission,index)=>[mission.site,finaleChapter.done(index)])):null);
  }
  function openBuilding(id,showBadge=false,missionIndex){
    const site=buildings.find(b=>b.id===id);if(!site)return;
    const request=activeRequest();
    if(request!==null&&requests.missions[request].site===id){
      activeBuilding=site;
      returnFocus=document.activeElement;
      city.focus(id);
      const dialog=$('building-dialog');
      dialog.classList.remove('school-screen');
      dialog.classList.add('mission-screen');
      $('building-badge').textContent='RICHIESTE DELLA CITTÀ / '+site.name;
      renderRequest(request);
      if(!dialog.open)dialog.showModal();
      return;
    }
    const natMission=natTrained()?nat.missions.findIndex(mission=>mission.site===id):-1;
    const securityMission=security.missions.findIndex((mission,index)=>mission.site===id&&securityOpen(index));
    const latestMissions=latestChapters.map(chapter=>[chapter,chapter.rules.missions.findIndex((mission,index)=>mission.site===id&&chapter.open(index))]);
    const [latest,latestMission]=latestMissions.find(([,index])=>index>=0)??[null,-1];
    const routerMission=Math.max(natMission,securityMission,latestMission);
    const aclMission=acl.missions.findIndex(mission=>mission.site===id);
    if(routerMission>=0||(aclAvailable()&&aclMission>=0)){
      if(routerMission<0&&(!aclFieldOpen()||(aclMission>0&&!aclDone(aclMission-1))))return;
      activeBuilding=site;
      returnFocus=document.activeElement;
      city.focus(id);
      const dialog=$('building-dialog');
      dialog.classList.remove('school-screen');
      dialog.classList.add('mission-screen');
      $('building-badge').textContent=(latest?chapterName(latest).toUpperCase()+' / ':securityMission>=0?'CAPITOLO 09 / ':natMission>=0?'CAPITOLO 08 / ':'CAPITOLO 07 / ')+site.name;
      if(latest)latest.render(latestMission,true);
      else if(securityMission>=0)renderSecurity(securityMission,true);
      else if(natMission>=0)renderNat(natMission,true);
      else renderAcl(aclMission,true);
      if(!dialog.open)dialog.showModal();
      return;
    }
    if(id==='civic-centre')return;
    const transferMission=transferSchoolTrained()?RZTransferServices.fieldMissions.findIndex(mission=>mission.site===id):-1;
    if(transferMission>=0){
      if(transferMission===1&&!transferFieldComplete(0))return;
      activeBuilding=site;
      returnFocus=document.activeElement;
      city.focus(id);
      const dialog=$('building-dialog');
      dialog.classList.remove('school-screen');
      dialog.classList.add('mission-screen');
      $('building-badge').textContent='CAPITOLO 06 / '+site.name;
      renderTransferField(transferMission);
      if(!dialog.open)dialog.showModal();
      return;
    }
    const dhcpField=['library','network-centre','market'].includes(id);
    const appField=appFieldAvailable()&&(id==='market'||id==='sports-centre'&&state.appField?.published);
    if(id==='sports-centre'&&!appField)return;
    if(!appField&&dhcpField){
      if(!dhcpFieldAvailable()||(id==='network-centre'&&!state.dhcp?.complete)||(id==='market'&&!state.dhcp?.marketPoolFixed))return;
    }else if(!appField&&(id==='services'?!(state.routing?.municipalComplete&&vlanFieldAvailable()):id!=='hq'&&!isBuildingDiscovered(id,state.completed,state.studied)))return;
    const index=missionIndex??(id==='rescue'&&state.completed>=3?3:site.mission);
    if(index===3&&state.completed<3)return;
    if (Number.isInteger(site.mission) && !hasBadgeProfile()) {
      openBuilding('hq');
      return;
    }
    if (Number.isInteger(site.mission) && (awaitingDispatch() || (index===state.completed && awaitingFieldDispatch()))) return;
    if(nextDayStarted()&&Number.isInteger(site.mission)
      &&(!state.routing?.ripComplete||(id==='townhall'&&(!state.routing.complete||municipalDispatchPending()))))return;
    activeBuilding=site;returnFocus=document.activeElement;city.focus(id);
    $('building-dialog').classList.toggle('school-screen',id==='school');$('building-dialog').classList.toggle('mission-screen',Number.isInteger(site.mission));$('building-badge').textContent=site.badge+' / '+site.name;
    const routingSite=['hospital','hq','rescue'].indexOf(id);
    const routingLab=nextDayStarted()&&id==='school';
    const routingField=nextDayStarted()&&state.routing?.ripComplete&&routingSite>=0&&!showBadge;
    const municipalField=nextDayStarted()&&state.routing?.ripComplete&&state.routing.complete&&id==='townhall';
    if(id==='school'&&latestChapter()){
      // Il finale non ha prove: la scuola resta sull’ultimo capitolo studiato.
      latestChapters.find(({available,rules})=>available()&&rules.lessons.length).render();
    }else if(id==='school'&&securityAvailable()){
      renderSecurity();
    }else if(id==='school'&&natAvailable()){
      renderNat();
    }else if(id==='school'&&aclAvailable()){
      renderAcl();
    }else if(id==='school'&&transferSchoolAvailable()){
      renderTransferSchool();
    }else if(id==='school'&&appSchoolAvailable()){
      renderAppSchool();
    }else if(appField){
      $('building-dialog').classList.add('mission-screen');
      $('building-badge').textContent='CAPITOLO 05 / '+site.name;
      renderAppField(id==='market');
    }else if(dhcpField||(id==='school'&&dhcpAvailable())){
      $('building-dialog').classList.toggle('mission-screen',dhcpField);
      renderDhcp(dhcpField);
    }else if(id==='services'||(id==='school'&&state.routing?.municipalComplete&&!state.vlanMorningPending)){
      $('building-dialog').classList.toggle('mission-screen',id==='services');
      renderVlan(id==='services');
    }else if(routingLab||routingField||municipalField){
      $('building-dialog').classList.toggle('mission-screen',routingField||municipalField);
      $('building-badge').textContent='CAPITOLO 02 / '+site.name;
      renderRouting(routingLab,municipalField?3:routingField?routingSite:0,undefined,municipalField);
    }else if(id==='school'){activeLesson=Math.max(0,lessons.findIndex(l=>!state.studied.includes(l.id)));renderSchool();}
    else if(id==='hq')renderHeadquarters();else renderMission(site,index);
    if(!$('building-dialog').open)$('building-dialog').showModal();
  }
  function celebrateSchoolCompletion(){
    celebrateMedal('base',()=>{
      const graduationState=state;
      window.setTimeout(()=>{
        if(state!==graduationState||!state.graduationPending)return;
        const modal=document.querySelector('dialog[open]:not(#building-dialog)');
        if(!modal&&activeBuilding?.id==='school'&&$('building-dialog').open){
          openPhone(graduationMessage,{withHistory:true});
        }else scheduleDispatch();
      },1000);
    });
  }
  function closeBuilding(){$('building-dialog').close();activeBuilding=null;if(returnFocus?.isConnected)returnFocus.focus();}
  $('back-city').addEventListener('click',closeBuilding);$('close-building').addEventListener('click',closeBuilding);
  $('building-dialog').addEventListener('close',()=>{
    activeBuilding=null;
    if(document.querySelector('.acl-field-mission'))renderShell();
  });
  document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>b.dataset.action==='calculator'?openCalculator():openBuilding(b.dataset.action,b.dataset.action==='hq')));
  function renderConceptBody(body, intro=''){
    const paragraph=$('concept-text'),list=$('concept-commands');
    const hasCommands=Array.isArray(body);
    paragraph.hidden=hasCommands&&!intro;
    paragraph.textContent=hasCommands?intro:body;
    list.hidden=!hasCommands;
    list.replaceChildren();
    if(!hasCommands)return;
    for(const [command,description,example] of body){
      const item=document.createElement('li');
      const label=document.createElement('code');
      label.textContent=command;
      item.append(label, document.createElement('br'), description);
      if(example){
        const exampleCommand=document.createElement('code');
        exampleCommand.textContent=example;
        item.append(document.createElement('br'),'Esempio  ',exampleCommand);
      }
      list.append(item);
    }
  }
  function schoolLayout({chapter=1,title,score,scoreLabel='PROVE SUPERATE',status,question,practiceContent,tip='Leggi, osserva l’esempio e prova. Puoi tornare su ogni concetto.'}){
    const chapterLabel='CAPITOLO '+String(chapter).padStart(2,'0');
    $('building-badge').textContent=chapterLabel+' / Istituto Galilei';
    return `<div class="school-workspace" data-school-chapter="${chapter}"><header class="school-heading"><div><p class="eyebrow school-chapter-label">${chapterLabel} · ISTITUTO GALILEI</p><h2 id="building-title">${title}</h2></div><div class="school-seal"><strong>${score}</strong><small>${scoreLabel}</small></div></header><div class="school-desk"><aside class="course-nav" aria-label="Lezioni della scuola"></aside><div class="school-main"><div class="study-mode" role="group" aria-label="Vista della lezione"><button id="show-theory" aria-pressed="true">Impara</button><button id="show-practice" aria-pressed="false">Mettiti alla prova</button></div><div class="lesson-columns" data-mode="theory"><section class="theory-card" aria-labelledby="concept-title"><div class="lesson-meta"><span>IMPARA</span><span id="concept-count">1 / 3</span></div><h3 id="concept-title"></h3><p id="concept-text"></p><ul id="concept-commands" hidden></ul><div id="concept-visual" class="concept-visual" hidden></div><div class="concept-navigation"><button id="concept-prev" aria-label="Concetto precedente">←</button><span id="concept-dots" aria-hidden="true"></span><button id="concept-next" aria-label="Concetto successivo">→</button></div><div class="worked-example"></div><p class="elena-tip"><strong>Elena</strong> ${tip}</p></section><section class="practice" aria-labelledby="practice-question"><div class="practice-heading"><span class="eyebrow">METTITI ALLA PROVA</span><span class="practice-status">${status}</span></div><h3 id="practice-question">${question}</h3>${practiceContent}</section></div></div></div></div>`;
  }
  function bindSchoolViews(){
    for(const mode of ['theory','practice']){
      $('show-'+mode).addEventListener('click',()=>{
        document.querySelector('.lesson-columns').dataset.mode=mode;
        $('show-theory').setAttribute('aria-pressed',String(mode==='theory'));
        $('show-practice').setAttribute('aria-pressed',String(mode==='practice'));
      });
    }
  }
  function renderSchool(){
    const lesson=lessons[activeLesson];let concept=0;
    $('building-content').innerHTML=schoolLayout({
      title:lesson.short,
      score:`${state.studied.length} / ${lessons.length}`,
      status:state.studied.includes(lesson.id)?'SUPERATA ✓':`PROVA ${activeLesson+1} / ${lessons.length}`,
      question:state.studied.includes(lesson.id)?lesson.explanation:lesson.question,
      practiceContent:`<form id="practice-form"><div class="fields" id="practice-fields"></div><div class="practice-actions"><button class="primary" type="submit">Verifica →</button><button class="secondary" type="button" id="practice-calculator">Calcolatore</button></div></form><div id="practice-feedback" class="feedback" role="status">Nessuna penalità: puoi riprovare.</div><div id="practice-next"></div>`
    });
    if(lesson.id==='vlsm')$('practice-fields').classList.add('vlsm-practice-fields');
    const practiceForm=$('practice-form'),practiceFooter=document.createElement('div'),practiceSubmit=practiceForm.querySelector('[type="submit"]');practiceSubmit.textContent='Verifica';practiceSubmit.classList.add('action-triangle');practiceFooter.className='practice-footer';practiceForm.append(practiceFooter);practiceFooter.append($('practice-feedback'),practiceForm.querySelector('.practice-actions'),$('practice-next'));
    const nav=document.querySelector('.course-nav');lessons.forEach((item,i)=>{const unlocked=isLessonUnlocked(i,state.studied),done=state.studied.includes(item.id);const b=makeButton('',()=>{if(!unlocked)return;rememberLesson();activeLesson=i;renderSchool();},'course-button'+(activeLesson===i?' active':'')+(!unlocked?' locked':''));const num=document.createElement('span');num.textContent=done?'✓':String(i+1).padStart(2,'0');const text=document.createElement('span');text.textContent=item.short;b.append(num,text);if(i===activeLesson)b.setAttribute('aria-current','step');if(!unlocked){b.disabled=true;b.setAttribute('aria-label',`${item.short}: completa prima il modulo ${i}`);b.title=`Completa prima il modulo ${i}`;}nav.append(b);});
    if(nextDayStarted())addSchoolChapterNavigation(nav,1);
    const badge=document.createElement('div');badge.className='certificate-status';badge.innerHTML=`<strong>${graduated()?'Tesserino ottenuto':'Il tuo tesserino'}</strong><small>${graduated()?'Pronto per il primo intervento.':`${lessons.length} prove per andare sul campo.`}</small>`;nav.append(badge);
    const conceptVisual=$('concept-visual');
    $('concept-prev').innerHTML='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M11.5 4 6.5 9l5 5"/></svg>';
    $('concept-next').innerHTML='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="m6.5 4 5 5-5 5"/></svg>';
    if(lesson.binaryExample){const decimal=lesson.binaryExample,binary=ReteZero.ipv4(decimal).toString(2).padStart(32,'0'),octets=binary.match(/.{8}/g);conceptVisual.innerHTML=`<div class="binary-example-heading"><span>DECIMALE</span><strong>${decimal}</strong></div><div class="binary-example-heading"><span>BINARIO / 32 BIT</span><strong>${octets.join('.')}</strong></div><div class="bit-row" aria-label="${decimal} in binario: ${octets.join(' punto ')}">${octets.map(octet=>`<span class="bit-octet">${[...octet].map(bit=>`<i class="bit-${bit}" title="Bit ${bit}: ${bit==='1'?'acceso':'spento'}">${bit}</i>`).join('')}</span>`).join('')}</div><div class="bit-legend"><span><i class="bit-1">1</i> acceso</span><span><i class="bit-0">0</i> spento</span></div>`;}
    const sampleAddress='192.168.10.77';
    const maskOptions=[0,128,192,224,240,248,252,254,255].map((last,index)=>[`/${24+index}`,`255.255.255.${last}`]);
    let selectedMask='255.255.255.0';
    function updateMaskExample(){
      const card=document.querySelector('.worked-example');
      if(!card?.dataset.dynamicMask)return;
      const [prefix,mask]=maskOptions.find(([,value])=>value===selectedMask)||maskOptions[0],bits=Number(prefix.slice(1)),hostBits=32-bits;
      card.innerHTML=`<div><span class="eyebrow">ESEMPIO / PREFISSO E MASCHERA</span><strong>${prefix}</strong></div><div class="example-result"><span>Bit rete<strong>${bits}</strong></span><span>Bit host<strong>${hostBits}</strong></span><span>Maschera<strong>${mask}</strong></span></div>`;
    }
    let selectedSplitCount=4;
    function renderSubnetVisual(){
      const prefix=24+Math.log2(selectedSplitCount),hostBits=32-prefix,blockSize=2**hostBits,base=ReteZero.ipv4('192.168.10.0');
      const maskLast=256-blockSize,mask=`255.255.255.${maskLast}`;
      conceptVisual.classList.add('subnet-visual');
      conceptVisual.dataset.splitCount=String(selectedSplitCount);
      conceptVisual.innerHTML=`<div class="subnet-visual-heading"><span>SIMULA LA SUDDIVISIONE</span><div role="group" aria-label="Numero di sottoreti">${[2,4,8].map(count=>`<button type="button" data-split="${count}" aria-pressed="${count===selectedSplitCount}" class="${count===selectedSplitCount?'selected':''}">${count} reti</button>`).join('')}</div></div><div class="subnet-visual-summary"><span>Da <strong>192.168.10.0/24</strong></span><span>Risultato <strong>/${prefix} · ${mask}</strong></span><span>Per ogni rete <strong>${blockSize} indirizzi · ${blockSize-2} host</strong></span></div><div class="subnet-table-wrap"><table class="subnet-table"><thead><tr><th>Sottorete</th><th>Rete</th><th>Host utilizzabili</th><th>Broadcast</th></tr></thead><tbody>${Array.from({length:selectedSplitCount},(_,index)=>{const network=base+index*blockSize,broadcast=network+blockSize-1;return `<tr${index===1?' class="focus-row"':''}><th>${index+1}</th><td>${ReteZero.address(network)}</td><td>${ReteZero.address(network+1)} – ${ReteZero.address(broadcast-1)}</td><td>${ReteZero.address(broadcast)}</td></tr>`;}).join('')}</tbody></table></div><p class="subnet-visual-note">La seconda sottorete è evidenziata: individua rete, intervallo host e broadcast nella prova.</p>`;
      conceptVisual.querySelectorAll('[data-split]').forEach(button=>button.addEventListener('click',()=>{selectedSplitCount=Number(button.dataset.split);renderSubnetVisual();}));
    }
    function renderVlsmVisual(){
      const blocks=[
        ['Prima sottorete',20,'192.168.40.0',27],
        ['Seconda sottorete',10,'192.168.40.32',28],
        ['Riserva','—','192.168.40.48',28]
      ];
      conceptVisual.classList.add('subnet-visual');
      if(concept===1){
        const rows=blocks.slice(0,2).map(([,required,network,prefix])=>{
          const {total}=ReteZero.calculate(network,prefix);
          return `<tr><th scope="row">${required}</th><td>${required+2}</td><td>${total} indirizzi</td><td>/${prefix}</td></tr>`;
        });
        conceptVisual.innerHTML=`
          <div class="subnet-visual-heading"><span>DIMENSIONAMENTO VLSM</span></div>
          <div class="subnet-table-wrap"><table class="subnet-table" aria-label="Dimensionamento delle sottoreti VLSM">
            <thead><tr><th scope="col">IP richiesti, gateway incluso</th><th scope="col">Con rete e broadcast</th><th scope="col">Blocco minimo</th><th scope="col">Prefisso</th></tr></thead>
            <tbody>${rows.join('')}</tbody>
          </table></div>`;
        return;
      }
      const rows=blocks.map(([label,required,network,prefix])=>{
        const {first,last,broadcast,hosts}=ReteZero.calculate(network,prefix);
        return `<tr${label==='Riserva'?' class="focus-row"':''}><th scope="row">${label}</th><td>${network}/${prefix}</td><td>${required} / ${hosts}</td><td>${first} – ${last}</td><td>${broadcast}</td></tr>`;
      });
      conceptVisual.innerHTML=`
        <div class="subnet-visual-heading"><span>ASSEGNAZIONE VLSM</span></div>
        <div class="subnet-visual-summary"><span>Rete iniziale <strong>192.168.40.0/26</strong></span><span>Ordine <strong>Dal blocco più grande al più piccolo</strong></span></div>
        <div class="subnet-table-wrap"><table class="subnet-table" aria-label="Piano di indirizzamento VLSM">
          <thead><tr><th scope="col">Blocco</th><th scope="col">Rete e prefisso</th><th scope="col">IP richiesti / disponibili</th><th scope="col">Host utilizzabili</th><th scope="col">Broadcast</th></tr></thead>
          <tbody>${rows.join('')}</tbody>
        </table></div>
        <p class="subnet-visual-note">La /28 parte da .32, subito dopo il broadcast .31. Restano 16 indirizzi contigui nel blocco di riserva.</p>`;
    }
    function renderMaskVisual(){
      const masks=maskOptions.map(([prefix,mask])=>{const bits=Number(prefix.slice(1)),hostBits=32-bits,last=mask.split('.').at(-1);return {prefix,mask,bits,hostBits,binary:Number(last).toString(2).padStart(8,'0'),total:2**hostBits,usable:bits===31?'P2P':bits===32?'1 singolo':String(2**hostBits-2)};});
      const selected=masks.find(item=>item.mask===selectedMask)||masks[0],range=ReteZero.subnet(sampleAddress,selected.bits);
      const selector=`<div class="mask-selector" role="group" aria-label="Scegli il prefisso da osservare"><span>OSSERVA</span>${masks.map(item=>`<button type="button" data-mask="${item.mask}" class="${item.mask===selected.mask?'selected':''}" aria-pressed="${item.mask===selected.mask}">${item.prefix}</button>`).join('')}</div>`;
      const maskBinary='1'.repeat(selected.bits)+'0'.repeat(selected.hostBits),ipPrefixBinary=ReteZero.ipv4('192.168.10.0').toString(2).padStart(32,'0').slice(0,24),displayBinary=ipPrefixBinary+maskBinary.slice(24),octets=displayBinary.match(/.{8}/g),hostMask=maskBinary.slice(selected.bits).match(/.{1,8}/g)?.join(' ')||'—';
      const split=`<div class="mask-split"><span class="mask-network-side"><small class="mask-network-label">IP ESEMPIO · 192.168.10</small><strong class="mask-network-value">${ipPrefixBinary.match(/.{8}/g).join(' ')}</strong></span><i class="mask-boundary" aria-hidden="true"></i><span><small>${selected.hostBits} BIT HOST · MASCHERA</small><strong>${hostMask}</strong></span></div>`;
      const bits=`<div class="bit-row mask-bit-row" aria-label="Primi tre ottetti dell'esempio 192.168.10 in binario; ultimo ottetto della maschera con ${selected.bits} bit di rete e ${selected.hostBits} bit host">${octets.map((octet,octetIndex)=>`<span class="bit-octet">${[...octet].map((bit,bitIndex)=>{const index=octetIndex*8+bitIndex,isHost=index>=selected.bits,isAddressBit=index<24;return `<i class="bit-${bit} ${isHost?'host-part':'network-part'}${index===selected.bits?' host-start':''}${isAddressBit?' address-example':''}">${bit}</i>`;}).join('')}</span>`).join('')}</div><p class="mask-bit-explainer"><strong>IP</strong> = valore binario dell’esempio <span>·</span> <strong>maschera</strong>: 1 rete, 0 host</p>`;
      conceptVisual.classList.add('mask-visual');
      if(concept===1){
        conceptVisual.innerHTML=`${selector}<div class="mask-current"><small>PREFISSO / MASCHERA</small><strong>${selected.prefix} · ${selected.mask}</strong></div>${split}${bits}`;
      }else{
        const firstHost=selected.bits<31?ReteZero.address(range.network+1):ReteZero.address(range.network),lastHost=selected.bits<31?ReteZero.address(range.broadcast-1):ReteZero.address(range.broadcast),hostRange=selected.bits<31?`${firstHost} – ${lastHost}`:selected.bits===31?`${firstHost} – ${lastHost} · P2P`:`${firstHost} · indirizzo singolo`;
        conceptVisual.innerHTML=`${selector}<div class="mask-current"><small>MASCHERA SELEZIONATA</small><strong>${selected.prefix} · ${selected.mask}</strong></div>${split}${bits}<div class="mask-host-summary"><span>Indirizzi nel blocco<strong>${selected.total}</strong></span><span>Host utilizzabili<strong>${selected.usable}</strong></span><span>Intervallo host<strong>${hostRange}</strong></span></div>`;
      }
      conceptVisual.querySelectorAll('.mask-selector button').forEach(button=>button.addEventListener('click',()=>{selectedMask=button.dataset.mask;renderMaskVisual();updateMaskExample();}));
    }
    function renderConcept(){const [title,body]=lesson.paragraphs[concept];$('concept-title').textContent=title;renderConceptBody(body);$('concept-count').textContent=`${concept+1} / ${lesson.paragraphs.length}`;$('concept-dots').textContent=lesson.paragraphs.map((_,i)=>i===concept?'●':'○').join(' ');$('concept-prev').disabled=concept===0;$('concept-next').disabled=concept===lesson.paragraphs.length-1;conceptVisual.hidden=!((lesson.binaryExample&&concept===1)||(lesson.maskVisual&&concept>0)||(lesson.subnetVisual&&concept===1)||(lesson.id==='vlsm'&&concept>0));if(lesson.maskVisual)renderMaskVisual();if(lesson.subnetVisual&&concept===1)renderSubnetVisual();if(lesson.id==='vlsm'&&concept>0)renderVlsmVisual();}
    $('concept-prev').addEventListener('click',()=>{concept=Math.max(0,concept-1);renderConcept();});$('concept-next').addEventListener('click',()=>{concept=Math.min(lesson.paragraphs.length-1,concept+1);renderConcept();});renderConcept();
    bindSchoolViews();
    const example=lesson.example;const workedExample=document.querySelector('.worked-example');workedExample.innerHTML=`<div><span class="eyebrow">ESEMPIO / ${example.title}</span><strong>${example.value}</strong></div><div class="example-result">${example.rows.map(([label,value])=>`<span>${label}<strong>${value}</strong></span>`).join('')}</div>`;if(lesson.maskVisual){workedExample.dataset.dynamicMask='true';updateMaskExample();}
    function updateSchoolAction(){
      if(graduated()){
        badge.querySelector('strong').textContent=hasBadgeProfile()?'Tesserino ottenuto':'Formazione completata';
        badge.querySelector('small').textContent=hasBadgeProfile()?'Pronto per il primo intervento.':'Configura il tesserino per operare.';
      }
      if(!state.studied.includes(lesson.id))return;
      if(activeLesson<lessons.length-1){
        $('practice-next').replaceChildren(makeButton('Continua',()=>{
          rememberLesson();
          activeLesson++;
          renderSchool();
          nav.querySelector('[aria-current="step"]').focus();
        },'primary next-activity action-triangle'));
        return;
      }
      if(!graduated())return;
      const badgeButton=makeButton('Apri il tesserino',()=>openBuilding('hq',true),'primary next-activity action-triangle');
      badgeButton.id='school-open-badge';
      badgeButton.disabled=Boolean(state.graduationPending);
      $('practice-next').replaceChildren(badgeButton);
    }
    function lockPracticeAnswers(){
      if(lesson.terminal)return;
      for(const field of $('practice-fields').querySelectorAll('input:not([type="hidden"]), select, button'))field.disabled=true;
      practiceSubmit.disabled=true;
    }
    function showCompletedPractice(){
      $('practice-question').textContent=lesson.terminal?schoolReviewInstruction:lesson.explanation;
      const feedback=$('practice-feedback');
      feedback.className='feedback';
      feedback.textContent=schoolPassedMessage;
    }
    function completeLesson(){
      const wasGraduated=graduated();
      if(!state.studied.includes(lesson.id))state.studied.push(lesson.id);
      const justGraduated=!wasGraduated&&graduated();
      if(justGraduated)state.graduationPending=true;
      save();
      renderShell();
      document.querySelector('.practice-status').textContent='SUPERATA ✓';
      document.querySelector('.school-seal strong').textContent=`${state.studied.length} / ${lessons.length}`;
      const current=nav.querySelector('[aria-current="step"]');
      current.firstChild.textContent='✓';
      const next=current.nextElementSibling;
      if(next?.classList.contains('course-button')){
        next.disabled=false;
        next.classList.remove('locked');
        next.removeAttribute('aria-label');
        next.removeAttribute('title');
      }
      lockPracticeAnswers();
      showCompletedPractice();
      updateSchoolAction();
      if(justGraduated)celebrateSchoolCompletion();
    }
    updateSchoolAction();
    if(lesson.terminal){renderTrainingTerminal(lesson,completeLesson);}else{
      appendFields($('practice-fields'),lesson.fields,state.lessonDrafts[lesson.id]);
      const calculator=$('practice-calculator');calculator.hidden=!lesson.calculatorExample;calculator.addEventListener('click',()=>openCalculator(lesson.calculatorExample));
      if(state.studied.includes(lesson.id)){
        lockPracticeAnswers();
        showCompletedPractice();
      }
      $('practice-form').addEventListener('submit',event=>{
        event.preventDefault();
        if(state.studied.includes(lesson.id))return;
        rememberLesson();
        const result=practice(activeLesson,state.lessonDrafts[lesson.id]);
        const feedback=$('practice-feedback');
        feedback.className='feedback '+(result.ok?'success':'error');
        feedback.textContent=result.message;
        if(result.ok)completeLesson();
      });
    }
  }
  function setupCommandHistory(input, history){
    let position=history.length;
    let draft='';
    input.addEventListener('keydown',event=>{
      if(event.isComposing||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
      if(event.key!=='ArrowUp'&&event.key!=='ArrowDown')return;
      if(!history.length)return;
      event.preventDefault();
      event.stopPropagation();
      const next=Math.max(0,Math.min(history.length,position+(event.key==='ArrowUp'?-1:1)));
      if(next===position)return;
      if(position===history.length)draft=input.value;
      position=next;
      input.value=position===history.length?draft:history[position];
      input.setSelectionRange(input.value.length,input.value.length);
    });
    const remember=command=>{
      history.push(command);
      remember.reset();
    };
    remember.reset=()=>{
      position=history.length;
      draft='';
    };
    return remember;
  }
  function renderTrainingTerminal(lesson,onComplete){
    const form=$('practice-form'),fields=$('practice-fields'),calculator=$('practice-calculator'),feedback=$('practice-feedback');calculator.hidden=true;fields.className='training-terminal';fields.replaceChildren();
    const routerLesson=lesson.id==='cli-router';
    const steps=lesson.terminal.steps;
    const finalStep=steps.at(-1);
    const pcReview=routerLesson?lessons.find(item=>item.id==='cli').terminal.steps.at(-1):finalStep;
    const topology=document.createElement('div');
    topology.className='routing-school-network';
    const devices=routerLesson?[['pc','PC della LAN'],['router','Router']]:[['pc','PC della LAN']];
    topology.innerHTML=`<div class="routing-path training-device-view"><ol aria-label="${routerLesson?'PC collegato alla porta Fa0/0 del router':'Dispositivo della prova'}">
      ${devices.map(([icon,label])=>{
        const isRouter=icon==='router';
        const tag=routerLesson?'button':'div';
        const state=isRouter?' type="button" aria-pressed="true" aria-expanded="false" aria-controls="training-router-ports"'
          :routerLesson?' type="button" aria-pressed="false" disabled':' aria-current="true"';
        return `<li><${tag} class="routing-device-node" data-training-device="${icon}"${state}>
          <img src="assets/icons/${icon}.png" alt=""><span>${label}</span>
          ${isRouter?'<span id="training-router-ports" class="routing-router-ports" hidden><span>Fa0/0</span></span>':''}
        </${tag}></li>`;
      }).join('')}
    </ol></div>`;
    form.classList.add('routing-school-practice');
    fields.before(topology);
    const screen=document.createElement('div');
    screen.className='terminal-screen';
    screen.setAttribute('aria-live','polite');
    function appendLine(target,textContent,className=''){
      target.append(Object.assign(document.createElement('p'),{textContent,className}));
    }
    const terminalRevision=lesson.id==='cli'?4:2;
    const saved=state.lessonDrafts[lesson.id]??{};
    let step=saved.terminalRevision===terminalRevision?Math.min(Number(saved.terminalStep)||0,steps.length):0;
    if(state.studied.includes(lesson.id))step=steps.length;
    for(const entry of steps.slice(0,step)){
      appendLine(screen,entry.prompt+entry.command,'terminal-command');
      if(entry.response)appendLine(screen,entry.response);
    }
    const prompt=document.createElement('label');
    prompt.className='terminal-prompt';
    const promptText=document.createElement('span');
    promptText.setAttribute('aria-hidden','true');
    promptText.textContent=steps[step]?.prompt??finalStep.prompt;
    const input=Object.assign(document.createElement('input'),{
      name:'command',autocomplete:'off',spellcheck:false,placeholder:'Digita un comando'
    });
    prompt.append(promptText,input);
    fields.append(screen,prompt);
    const routerButton=topology.querySelector('button[data-training-device="router"]');
    const pcButton=topology.querySelector('button[data-training-device="pc"]');
    let activeScreen=screen,review=finalStep;
    const pcScreen=screen.cloneNode(false);
    const history=Array.isArray(saved.terminalHistory)&&saved.terminalRevision===terminalRevision
      ? saved.terminalHistory.filter(command=>typeof command==='string'&&command.trim())
      : steps.slice(0,step).map(({command})=>command);
    const deviceHistory=new Map([[screen,[...history]],[pcScreen,[]]]);
    const rememberCommand=setupCommandHistory(input,history);
    function selectReview(device){
      const onRouter=device==='router';
      const nextScreen=onRouter?screen:pcScreen;
      if(nextScreen!==activeScreen){
        deviceHistory.set(activeScreen,[...history]);
        activeScreen.replaceWith(nextScreen);
        activeScreen=nextScreen;
        history.splice(0,history.length,...deviceHistory.get(activeScreen));
        rememberCommand.reset();
        input.value='';
      }
      review=onRouter?finalStep:pcReview;
      routerButton.setAttribute('aria-pressed',String(onRouter));
      pcButton.setAttribute('aria-pressed',String(!onRouter));
      setDevicePortsOpen(routerButton,onRouter);
      promptText.textContent=review.prompt;
      activeScreen.scrollTop=activeScreen.scrollHeight;
      input.focus({preventScroll:true});
    }
    routerButton?.addEventListener('click',()=>{
      if(step===steps.length)selectReview('router');
      else{
        setDevicePortsOpen(routerButton,true);
        input.focus({preventScroll:true});
      }
    });
    pcButton?.addEventListener('click',()=>selectReview('pc'));
    const question=$('practice-question');
    question.setAttribute('aria-live','polite');
    function updateInstruction(){
      const current=steps[step];
      question.textContent=current?.goal??schoolReviewInstruction;
      if(!current){
        feedback.textContent=schoolPassedMessage;
        if(pcButton)pcButton.disabled=false;
      }
      else feedback.textContent=`Passaggio ${step+1} di ${steps.length}`;
    }
    const submit=form.querySelector('[type="submit"]');submit.textContent='Esegui';updateInstruction();
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const raw=input.value.trim();
      const expected=steps[step];
      if(!raw)return;
      rememberCommand(raw);
      const value=raw.toLowerCase().replace(/\s+/g,' ');
      if(!expected){
        const inspect=terminalCommand(raw,review.prompt)===terminalCommand(review.command,review.prompt)||(review===pcReview&&value==='ipconfig');
        appendLine(activeScreen,review.prompt+raw,'terminal-command');
        appendLine(activeScreen,inspect?review.response:'Prova superata. Usa '+review.command+' per consultare la configurazione.');
        input.value='';
        activeScreen.scrollTop=activeScreen.scrollHeight;
        return;
      }
      const typed=terminalCommand(raw,expected.prompt);
      const accepted=[expected.command,...(expected.aliases??[])].some(command=>typed===terminalCommand(command,expected.prompt));
      if(accepted)step++;
      state.lessonDrafts[lesson.id]={terminalStep:step,terminalRevision,terminalHistory:[...history]};
      save();
      if(!accepted){
        feedback.className='feedback error';
        feedback.textContent=`Riprova. Obiettivo ${step+1}: ${expected.goal}`;
        input.focus({preventScroll:true});
        return;
      }
      appendLine(screen,expected.prompt+raw,'terminal-command');
      if(expected.response)appendLine(screen,expected.response);
      promptText.textContent=steps[step]?.prompt||finalStep.prompt;
      input.value='';
      screen.scrollTop=screen.scrollHeight;
      updateInstruction();
      if(step===steps.length){
        onComplete();
      }else{
        input.placeholder='Digita un comando';
        feedback.className='feedback';
        input.focus();
      }
    });
  }
  function rememberLesson(){const lesson=lessons[activeLesson],form=$('practice-form');if(form&&!lesson.terminal&&!state.studied.includes(lesson.id)){state.lessonDrafts[lesson.id]=Object.fromEntries(new FormData(form));save();}}
  function appendFields(container,fields,draft={}){
    fields.forEach(field=>{const hasChoices=Boolean(field.choices||field.options),saved=typeof draft?.[field.key]==='string'?draft[field.key]:(hasChoices?'':(field.value??''));
      if(hasChoices){
        const group=document.createElement('div'),title=document.createElement('span');
        const grid=document.createElement('div'),input=document.createElement('input');
        const options=field.choices||field.options;
        group.className='field-group';
        title.className='field-label';
        title.textContent=field.label;
        grid.className='choice-grid';
        grid.style.setProperty('--choice-count',String(options.length));
        grid.setAttribute('role','radiogroup');
        grid.setAttribute('aria-label',field.label);
        input.type='hidden';
        input.name=field.key;
        input.value=saved;
        const buttons=options.map(value=>{
          const button=document.createElement('button');
          button.type='button';
          button.className='choice-option';
          button.dataset.value=value;
          button.textContent=field.options?'/'+value:value;
          button.setAttribute('role','radio');
          button.addEventListener('click',()=>{
            input.value=value;
            input.dispatchEvent(new Event('change',{bubbles:true}));
          });
          return button;
        });
        const sync=()=>{
          const checked=buttons.find(button=>button.dataset.value===input.value);
          for(const button of buttons){
            const active=button===checked;
            button.classList.toggle('selected',active);
            button.setAttribute('aria-checked',String(active));
            button.tabIndex=button===(checked||buttons[0])?0:-1;
          }
        };
        grid.addEventListener('keydown',event=>{
          const offset={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[event.key];
          const index=buttons.indexOf(event.target);
          if(!offset||index<0)return;
          event.preventDefault();
          const next=buttons[(index+offset+buttons.length)%buttons.length];
          next.click();
          next.focus();
        });
        input.addEventListener('change',sync);
        grid.append(...buttons);
        group.append(title,input,grid);
        container.append(group);
        sync();
        return;
      }
      const label=document.createElement('label'),input=document.createElement('input');label.textContent=field.label;input.type=field.type||'text';input.placeholder=field.placeholder||'';input.autocomplete='off';input.spellcheck=false;if(input.type==='number'){input.min='0';input.step='1';}else input.inputMode='decimal';input.name=field.key;input.value=saved;label.append(input);container.append(label);
    });
  }
  async function runPcPing(destination,ttl,control,print,timedOut=[]){
    const sent=4;
    const success=ttl!==null;
    const received=success?sent-timedOut.length:0;
    const lost=sent-received;
    const times=[12,39,48,40];
    const lock=control instanceof HTMLButtonElement?'disabled':'readOnly';
    const wasLocked=control[lock];
    control[lock]=true;
    try{
      print(`Pinging ${destination} with 32 bytes of data:\n`);
      for(let attempt=0;attempt<sent;attempt++){
        await new Promise(resolve=>setTimeout(resolve,success?(attempt===0?250:650):1000));
        if(!control.isConnected||!$('building-dialog').open)return false;
        print(success&&!timedOut.includes(attempt)
          ?`Reply from ${destination}: ${destination.includes(':')?'':'bytes=32 '}time=${times[attempt]}ms${destination.includes(':')?'':' TTL='+ttl}`
          :'Request timed out.');
      }
      const lines=[
        `\nPing statistics for ${destination}:`,
        `    Packets: Sent = ${sent}, Received = ${received}, Lost = ${lost} (${lost/sent*100}% loss),`
      ];
      if(success){
        const answered=times.filter((_,attempt)=>!timedOut.includes(attempt));
        const average=Math.floor(answered.reduce((sum,time)=>sum+time,0)/received);
        lines.push('Approximate round trip times in milli-seconds:',
          `    Minimum = ${Math.min(...answered)}ms, Maximum = ${Math.max(...answered)}ms, Average = ${average}ms`);
      }
      print(lines.join('\n'));
      return success;
    }finally{
      control[lock]=wasLocked;
    }
  }
  function setupFieldRouter(index, config, allowed){
    const {ipv4,address}=ReteZero;
    const routerPorts=index===2?ReteZero.municipalPorts:ReteZero.rescuePorts;
    const ports=config.ports;
    if(index===3&&state.completed===3&&config.pings){
      for(const {name} of routerPorts){
        if(!config.pcs?.[name])delete config.pings[name];
      }
    }
    const panel=$('mission-fields');
    const terminalTitle=$('mission-terminal-title');
    const routerTitle=terminalTitle.textContent;
    const promptLabel=document.querySelector('.mission-terminal-form label span');
    let mode='user', selected, range=null, pcIndex=null;
    const pcLabels=['Sala operativa','Squadra mobile'];
    const prompt=()=> pcIndex!==null ? pcLabels[pcIndex]+'>' : (config.hostname||'Router')+{user:'>',privileged:'#',global:'(config)#',port:range?'(config-if-range)#':'(config-if)#'}[mode];
    panel.innerHTML=`
      <label>
        <span class="municipal-port-heading">
          <span id="municipal-port-ip-label">Indirizzo IP</span>
          <span id="mission-port-badges" class="municipal-port-badges">
            <span id="municipal-port-caption" role="status">Porta —</span>
            <span id="municipal-port-state" class="mission-port-state" role="status">OFF</span>
          </span>
        </span>
        <input id="municipal-port-ip" aria-labelledby="municipal-port-ip-label" readonly placeholder="—">
      </label>
      <label>Subnet mask<input id="municipal-port-mask" readonly placeholder="—"></label>
      <label><span id="municipal-port-gateway-label">Gateway del reparto</span><input id="municipal-port-gateway" readonly placeholder="—"></label>
      <label>Server DNS<input name="dns" value="0.0.0.0" readonly placeholder="—"></label>
    `;
    const portBadges=$('mission-port-badges');
    const ipLabel=$('municipal-port-ip-label');
    const gatewayLabel=$('municipal-port-gateway-label');
    const portCaption=$('municipal-port-caption');
    const portIp=$('municipal-port-ip');
    const portMask=$('municipal-port-mask');
    const portGateway=$('municipal-port-gateway');
    const status=$('municipal-port-state');
    const dnsField=panel.querySelector('[name="dns"]');
    function renderPort(){
      const pc=pcIndex===null?null:routerPorts[pcIndex];
      const activePort=pc?.name??selected;
      const port=ports[activePort];
      const pcConfig=pc?config.pcs?.[pc.name]:null;
      terminalTitle.textContent=pc?'PC / '+pcLabels[pcIndex]:routerTitle;
      ipLabel.textContent=pc?'IP del PC':'Indirizzo IP';
      gatewayLabel.textContent=pc?'Gateway predefinito':'Gateway del reparto';
      portBadges.hidden=Boolean(pc);
      const caption=range&&!pc?'Porte Gi0/0-1':activePort?'Porta '+activePort.replace('GigabitEthernet','Gi'):'Porta —';
      if(portCaption.textContent!==caption)portCaption.textContent=caption;
      portIp.value=(pc?pcConfig?.ip:port?.ip)??'';
      portMask.value=(pc?pcConfig?.mask:port?.mask)??'';
      portGateway.value=pc?(pcConfig?.gateway??''):portIp.value;
      dnsField.value=pc?(pcConfig?.dns??''):'0.0.0.0';
      const enabled=range&&!pc?range.every(name=>ports[name]?.enabled):port?.enabled===true;
      status.classList.toggle('is-on',enabled);
      const stateText=enabled?'ON':'OFF';
      if(status.textContent!==stateText)status.textContent=stateText;
      promptLabel.textContent=prompt();
    }
    function selectDevice(device){
      pcIndex=device==='router'?null:Number(device);
      renderPort();
    }
    renderPort();
    async function run(raw,print,ping){
      print(raw,true,prompt());
      const configMode=mode==='global'||mode==='port';
      const typed=pcIndex===null?ReteZeroCli.normalize(raw,configMode):raw.trim().replace(/\s+/g,' ');
      const command=typed.toLowerCase();
      const iface=/^interface gi0\/([01])$/.exec(command);
      const selection=pcIndex===null&&configMode?ReteZeroCli.portRange(command,[0,1]):null;
      const showCommand=configMode&&command.startsWith('do show ')?command.slice(3):mode==='privileged'?command:null;
      const ipCommand=/^ip address (\S+) (\S+)$/.exec(command);
      if(!allowed){print('Completa prima il percorso richiesto.');return;}
      if(pcIndex!==null){
        const port=routerPorts[pcIndex];
        const pcConfig=config.pcs?.[port.name];
        if(command==='ipconfig'||command==='ipconfig /all'){
          print([
            'Indirizzo IPv4: '+(pcConfig?.ip??'0.0.0.0'),
            'Subnet mask: '+(pcConfig?.mask??'0.0.0.0'),
            'Gateway predefinito: '+(pcConfig?.gateway??'0.0.0.0'),
            ...(command.endsWith('/all')?['Server DNS: '+(pcConfig?.dns??'0.0.0.0')]:[])
          ].join('\n'));
          return;
        }
        const expected=ReteZero.calculate(port.network,port.prefix);
        const settings=/^ipconfig (\S+) (\S+) (\S+)(?: (\S+))?$/.exec(command);
        if(settings){
          const [,ip,mask,gateway,dns='0.0.0.0']=settings;
          if(ipv4(ip)!==ipv4(expected.first)||ipv4(mask)!==ipv4(expected.mask)
            ||ipv4(gateway)!==ipv4(expected.last)||ipv4(dns)===null){
            print('Controlla il primo IP utile, la maschera e l’ultimo IP utile per il gateway. Il DNS è facoltativo.');
            return;
          }
          const next={ip:expected.first,mask:expected.mask,gateway:expected.last,dns:address(ipv4(dns))};
          if(Object.keys(next).some(key=>next[key]!==pcConfig?.[key]))delete config.pings?.[port.name];
          (config.pcs??={})[port.name]=next;
          renderPort();
          updateMissionChecklist(index);
          save();
          return;
        }
        const destination=/^ping (\S+)$/.exec(command)?.[1];
        if(!destination){print('Usa ipconfig <IP> <maschera> <gateway> [DNS] oppure ping <gateway>.');return;}
        if(!pcConfig){print('Configura prima questo PC con ipconfig <IP> <maschera> <gateway>.');return;}
        const target=ipv4(destination);
        if(target===null){print(`Ping request could not find host ${destination}.`);return;}
        const reachable=target===ipv4(pcConfig.gateway)&&ReteZero.verifyRouterPort(ports,port,pcIndex).ok;
        if(await ping(address(target),reachable?255:null)){
          (config.pings??={})[port.name]=true;
          updateMissionChecklist(index);
          save();
        }
        return;
      }
      if(command==='enable'&&mode==='user')mode='privileged';
      else if(command==='configure terminal'){
        if(mode==='user'){
          print('% Digita prima enable. Quando compare Router#, puoi entrare in configurazione.');
          return;
        }
        if(mode!=='privileged'){
          print('% Comando non valido in questa modalità.');
          return;
        }
        mode='global';
      }
      else if(iface&&(mode==='global'||mode==='port')){
        selected=routerPorts[Number(iface[1])].name;
        range=null;
        mode='port';
      }else if(selection){
        if(!selection.length){print(ReteZeroCli.invalidRange);return;}
        range=selection.map(number=>routerPorts[number].name);
        selected=range[0];
        mode='port';
      }else if(command==='exit'&&mode==='port'){mode='global';range=null;}
      else if((command==='exit'&&mode==='global')||(command==='end'&&(mode==='global'||mode==='port'))){mode='privileged';range=null;}
      else if(command==='disable'&&mode==='privileged')mode='user';
      else if(mode==='global'&&/^hostname [a-z][a-z0-9-]{0,31}$/i.test(typed))config.hostname=typed.split(' ')[1];
      else if(ipCommand&&mode==='port'){
        if(range){print('% Assegna l’indirizzo IP a una porta per volta.');return;}
        const ip=ipv4(ipCommand[1]),mask=ipv4(ipCommand[2]);
        if(ip===null||mask===null||!/^1*0*$/.test(mask.toString(2).padStart(32,'0'))){
          print('% Indirizzo IPv4 o maschera non valida.');
          return;
        }
        const nextIp=address(ip),nextMask=address(mask);
        if(ports[selected]?.ip!==nextIp||ports[selected]?.mask!==nextMask){config.routerStep=0;delete config.pings?.[selected];}
        ports[selected]={...ports[selected],ip:nextIp,mask:nextMask};
      }else if((command==='no shutdown'||command==='shutdown')&&mode==='port'){
        const enabled=command==='no shutdown';
        for(const name of range??[selected]){
          if(Boolean(ports[name]?.enabled)!==enabled){config.routerStep=0;delete config.pings?.[name];}
          ports[name]={...ports[name],enabled};
        }
      }else if(showCommand==='show running-config'){
        print(['Building configuration...','!','hostname '+(config.hostname||'Router'),'!',...routerPorts.flatMap(({name})=>{
          const port=ports[name];
          return ['interface '+name,port?.ip?` ip address ${port.ip} ${port.mask}`:' no ip address',...(port?.enabled?[]:[' shutdown']),'!'];
        }),'end'].join('\n'));
        return;
      }else if(showCommand==='show ip interface brief'){
        const lines=routerPorts.map(({name})=>{
          const port=ports[name],status=port?.enabled?'up':'administratively down';
          return name.padEnd(22)+(port?.ip||'unassigned').padEnd(17)+status.padEnd(23)+(port?.enabled?'up':'down');
        });
        print(['Interface             IP-Address       Status                 Protocol',...lines].join('\n'));
        const result=index===2?ReteZero.verify(index,config)
          :routerPorts.map((port,i)=>ReteZero.verifyRouterPort(ports,port,i)).find(check=>!check.ok)??{ok:true};
        if(result.ok)config.routerStep=Math.max(2,config.routerStep??0);
        const feedback=$('mission-feedback');
        feedback.className=result.ok?'feedback':'feedback error';
        feedback.textContent=result.ok?(index===3?'Porte controllate. Configura entrambi i PC e verifica i gateway con un ping.':'Porte controllate. Premi «Applica e verifica» per concludere.'):result.message;
      }else{print('% Comando non valido in questa modalità.');return;}
      renderPort();
      updateMissionChecklist(index);
      save();
    }
    return {selectDevice,run};
  }
  function hostMissionStep(index){
    const draft=state.drafts[index];
    return draft?.hostStep ?? (index===0 ? draft?.hospitalStep ?? 0 : 0);
  }
  function updateMissionChecklist(index){
    const list=$('mission-steps');
    if(!list)return;
    const config=state.drafts[index];
    const completed=index===0&&state.completed>0 ? list.children.length : hostMissionStep(index);
    let routerChecks;
    if(index===2){
      const portChecks=ReteZero.municipalPorts.map((port,portIndex)=>
        ReteZero.verifyRouterPort(config?.ports,port,portIndex).ok);
      const allPortsReady=portChecks.every(Boolean);
      const routerStep=config?.routerStep??0;
      routerChecks=[...portChecks,allPortsReady&&routerStep>=2,allPortsReady&&routerStep>=3];
    }
    if(index===3){
      const ready=ReteZero.rescuePorts.map((port,i)=>ReteZero.verifyRouterPort(config?.ports,port,i).ok);
      routerChecks=[...ready,ready.every(Boolean)&&(config?.routerStep??0)>=2,ready.every(Boolean)&&ReteZero.rescuePorts.every(port=>config.pings?.[port.name]),config?.routerStep===3&&ReteZero.verify(3,config).ok];
    }
    Array.from(list.children).forEach((item,stepIndex)=>{
      const done=routerChecks ? routerChecks[stepIndex] : stepIndex<completed;
      const status=item.firstElementChild;
      status.textContent=done?'✓':'';
      status.setAttribute('aria-label',done?'Completato':'Da completare');
      item.classList.toggle('is-complete',done);
    });
  }
  function setupMissionTerminal(index,allowed,router,inspections,consoleDevices){
    const terminalForm=document.querySelector('.mission-terminal-form'),output=document.querySelector('.mission-terminal-output'),configForm=$('mission-form'),input=terminalForm.elements.command;
    const logs=state.missionLogs??=[];
    const savedLog=logs[index];
    const log=logs[index]=Array.isArray(savedLog)
      ? savedLog.filter(entry=>entry&&typeof entry.message==='string'&&typeof entry.isCommand==='boolean')
      : [];
    let activeDevice='router';
    const history=[];
    const rememberCommand=setupCommandHistory(input,history);
    const legacyPcPrompts=['Sala operativa>','Squadra mobile>'];
    if(index===3){
      // Older saves mark the device only on the command that precedes each response.
      let previousDevice='router';
      for(const entry of log){
        if(entry.isCommand){
          const pc=legacyPcPrompts.indexOf(entry.prompt);
          previousDevice=pc===-1?'router':String(pc);
        }
        entry.device??=previousDevice;
      }
    }
    const appendLine=({message,isCommand,prompt})=>{
      const line=document.createElement('p');
      line.className=isCommand?'terminal-command':'';
      line.textContent=isCommand?(prompt||'C:\\>')+' '+message:message;
      output.append(line);
    };
    const scrollToLatest=()=>{output.scrollTop=output.scrollHeight;};
    function renderLog(){
      output.replaceChildren();
      history.length=0;
      for(const entry of log){
        if((entry.device??'router')!==activeDevice)continue;
        appendLine(entry);
        if(entry.isCommand)history.push(entry.message);
      }
      rememberCommand.reset();
      scrollToLatest();
    }
    renderLog();
    const devices=document.querySelectorAll('[data-field-device]');
    const inspection=$('mission-device-inspection');
    const terminal=terminalForm.closest('.mission-cli');
    const title=$('mission-terminal-title');
    const terminalTitle=title.textContent;
    devices.forEach(button=>button.addEventListener('click',()=>{
      const device=button.dataset.fieldDevice;
      const rows=inspections.get(device);
      for(const item of devices){
        const selected=item.dataset.fieldDevice===device;
        item.setAttribute('aria-pressed',String(selected));
        const ports=item.querySelector('.routing-router-ports');
        if(ports)ports.hidden=!selected;
      }
      inspection.hidden=!rows;
      configForm.hidden=terminal.hidden=Boolean(rows);
      if(rows){
        const name=consoleDevices.find(([id])=>id===device)[1];
        title.textContent=name;
        inspection.replaceChildren(...rows.map(([label,value])=>{
          const row=document.createElement('label');
          row.append(label,Object.assign(document.createElement('input'),{value,readOnly:true,tabIndex:-1}));
          return row;
        }));
        return;
      }
      if(device!==activeDevice){
        activeDevice=device;
        input.value='';
        renderLog();
      }
      if(router)router.selectDevice(device);
      else title.textContent=terminalTitle;
      input.focus({preventScroll:true});
    }));
    if(!output.childElementCount&&index<2&&index<state.completed){
      const saved=state.drafts[index];
      if(saved&&ReteZero.verify(index,saved).ok){
        const {mask}=ReteZero.calculate(saved.ip,Number(saved.prefix));
        const args=[saved.ip,mask];
        if(saved.gateway)args.push(saved.gateway);
        if(saved.gateway&&saved.dns&&saved.dns!=='0.0.0.0')args.push(saved.dns);
        const command='ipconfig '+args.join(' ');
        appendLine({message:command,isCommand:true});
        rememberCommand(command);
      }
    }
    const print=(message,isCommand=false,prompt,device=activeDevice)=>{
      const entry={message,isCommand,prompt,device};
      log.push(entry);
      if(device===activeDevice){
        appendLine(entry);
        scrollToLatest();
      }
      save();
    };
    const setField=(name,value)=>{
      const field=configForm.elements.namedItem(name);
      field.value=value;
      field.dispatchEvent(new Event('change',{bubbles:true}));
    };
    terminalForm.addEventListener('submit',event=>{
      event.preventDefault();
      input.focus({preventScroll:true});
      const raw=input.value.trim();
      if(!raw||input.readOnly)return;
      rememberCommand(raw);
      input.value='';
      if(router){
        const device=activeDevice;
        router.run(raw,print,(destination,ttl)=>
          runPcPing(destination,ttl,input,message=>print(message,false,undefined,device)));
        return;
      }
      print(raw,true);
      const [name,ip,mask,gateway,dns,...extra]=raw.toLowerCase().split(/\s+/);
      if(name==='ipconfig'&&(!ip||(ip==='/all'&&!mask))){
        const data=Object.fromEntries(new FormData(configForm));
        const info=ReteZero.calculate(data.ip,Number(data.prefix));
        print([
          'FastEthernet0 Connection:(default port)',
          '',
          '   IPv4 Address....................: '+(data.ip||'0.0.0.0'),
          '   Subnet Mask.....................: '+(data.prefix?info?.mask||'0.0.0.0':'0.0.0.0'),
          '   Default Gateway.................: '+(data.gateway||'0.0.0.0'),
          ...(ip==='/all'?['   DNS Servers.....................: '+(data.dns||'0.0.0.0')]:[])
        ].join('\n'));
        if(allowed&&ip==='/all'&&hostMissionStep(index)===1){
          state.drafts[index].hostStep=2;
          save();
          updateMissionChecklist(index);
          const feedback=$('mission-feedback');
          feedback.className='feedback';
          feedback.textContent='Configurazione controllata. Premi «Applica e verifica» per concludere.';
        }
        return;
      }
      const prefix=[24,25,26,27].find(bits=>ReteZero.calculate('0.0.0.0',bits).mask===mask);
      if(name!=='ipconfig'||extra.length||prefix===undefined||!ReteZero.calculate(ip,prefix)
        ||(gateway&&!ReteZero.calculate(gateway,24))
        ||(dns&&!ReteZero.calculate(dns,24))){
        print('Invalid Command.');
        return;
      }
      if(!allowed){print('Completa prima il percorso richiesto.');return;}
      const hostRange=ReteZero.calculate(ip,prefix);
      const hostValue=ReteZero.ipv4(ip);
      if(prefix<31&&(hostValue===ReteZero.ipv4(hostRange.network)||hostValue===ReteZero.ipv4(hostRange.broadcast))){
        print(`${ip} è l’indirizzo di ${hostValue===ReteZero.ipv4(hostRange.network)?'rete':'broadcast'} della sottorete /${prefix}: non si può assegnare a un PC.`);
        return;
      }
      setField('ip',ip);
      setField('prefix',String(prefix));
      if(gateway)setField('gateway',gateway);
      if(dns)setField('dns',dns);
      const config=Object.fromEntries(new FormData(configForm));
      const result=ReteZero.verify(index,config);
      state.drafts[index]={...config,hostStep:result.ok?1:0};
      save();
      updateMissionChecklist(index);
      const feedback=$('mission-feedback');
      feedback.className=result.ok?'feedback':'feedback error';
      feedback.textContent=result.ok?'Configurazione impostata. Controllala con ipconfig /all.':result.message;
    });
  }
  function technicalSheetSection(title,rows){
    const section=document.createElement('section');
    section.className='technical-sheet-section';
    const heading=Object.assign(document.createElement('strong'),{textContent:title});
    const list=document.createElement('dl');
    const addresses=/(\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?|(?:[0-9a-f]{1,4}:){2,7}(?::?[0-9a-f:]*)(?:\/\d{1,3})?|::\/0)/gi;
    for(const [label,value] of rows){
      const term=Object.assign(document.createElement('dt'),{textContent:label});
      const description=document.createElement('dd');
      String(value).split(addresses).forEach((part,index)=>{
        description.append(index%2?Object.assign(document.createElement('code'),{textContent:part}):part);
      });
      list.append(term,description);
    }
    // Un indirizzo IPv6 completo occupa tutta la riga, sotto la sua etichetta.
    if(rows.some(([,value])=>/(?:[0-9a-f]{4}:){7}/i.test(value)))list.className='is-stacked';
    section.append(heading,list);
    return section;
  }
  function fitTechnicalSheet(sheet){
    if(!sheet.getClientRects().length)return;
    let bottom=window.innerHeight;
    for(let parent=sheet.parentElement;parent;parent=parent.parentElement){
      if(getComputedStyle(parent).overflowY==='visible')continue;
      const bounds=parent.getBoundingClientRect();
      bottom=Math.min(bottom,bounds.top+parent.clientTop+parent.clientHeight);
    }
    const available=Math.max(0,Math.floor(bottom-sheet.getBoundingClientRect().top-12));
    sheet.style.setProperty('--technical-sheet-space',available+'px');
  }
  function resizeOpenTechnicalSheet(event){
    const sheet=$('building-dialog').querySelector(':is(#routing-sheet, #mission-sheet-content):not([hidden])');
    if(sheet&&(event.type==='resize'||event.target.contains(sheet)))fitTechnicalSheet(sheet);
  }
  window.addEventListener('resize',resizeOpenTechnicalSheet);
  $('building-dialog').addEventListener('scroll',resizeOpenTechnicalSheet,true);
  function setupMissionHint(){
    const hintButton=$('mission-hint');
    const hintText=$('mission-hint-text');
    const sheetButton=$('mission-sheet');
    const sheet=$('mission-sheet-content');
    const setSheetOpen=open=>{
      sheet.hidden=!open;
      sheetButton.setAttribute('aria-expanded',String(open));
      if(open)fitTechnicalSheet(sheet);
    };
    const setHintOpen=expanded=>{
      hintText.hidden=!expanded;
      hintButton.setAttribute('aria-expanded',String(expanded));
      const label=expanded?'Nascondi indizio':'Mostra indizio';
      hintButton.setAttribute('aria-label',label);
      hintButton.title=label;
    };
    sheetButton.addEventListener('click',()=>{
      setHintOpen(false);
      setSheetOpen(sheet.hidden);
    });
    hintButton.addEventListener('click',()=>{
      setSheetOpen(false);
      setHintOpen(hintText.hidden);
    });
  }
  function missionHeader({eyebrow,title,story,reference,done,doneLabel='COLLEGAMENTO RIPRISTINATO'}){
    return `<div class="building-hero mission-hero"><div><p class="eyebrow">${eyebrow}</p><h2 id="building-title">${title}</h2><p>${story}</p></div><div class="mission-hero-tools"><div class="incident-badge ${done?'repaired':''}"><span>${done?'✓':'!'}</span><strong>${done?doneLabel:'SEGNALAZIONE APERTA'}</strong><small>${reference}</small></div><button id="mission-phone" class="icon-button" type="button" aria-label="Apri i messaggi di Elena" title="Messaggi di Elena" aria-haspopup="dialog"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="#b5d9c4"><path transform="translate(24 0) scale(-1 1)" d="M5.1 3.5c.8-.6 1.9-.5 2.5.3l2.6 3.4c.5.7.5 1.6-.1 2.2l-1.6 1.7a14 14 0 0 0 4.4 4.4l1.7-1.6c.6-.6 1.5-.6 2.2-.1l3.4 2.6c.8.6.9 1.7.3 2.5l-1 1.2c-.8.9-2 1.3-3.1 1C9.7 19.4 4.6 14.3 2.9 7.6c-.3-1.1.1-2.3 1-3.1z"/></svg></button></div></div>`;
  }
  function portStatusLabel(label,portName,on=true){
    const heading=document.createElement('span');
    heading.className='municipal-port-heading';
    const badges=document.createElement('span');
    badges.className='municipal-port-badges';
    if(portName)badges.append(Object.assign(document.createElement('span'),{textContent:portName}));
    const status=Object.assign(document.createElement('span'),{
      className:'mission-port-state'+(on?' is-on':''),textContent:on?'ON':'OFF'
    });
    status.setAttribute('aria-label',on?'Porta attiva':'Porta spenta');
    badges.append(status);
    heading.append(label,badges);
    return heading;
  }
  function missionCli(prefix){
    return `<div class="field-console"><div class="mission-cli">
      <div id="${prefix}-output" class="mission-terminal-output" role="log" aria-label="Risposte del terminale" tabindex="0"></div>
      <form id="${prefix}-form" class="mission-terminal-form">
        <label><span id="${prefix}-prompt" aria-hidden="true"></span><input id="${prefix}-command" aria-label="Comando" placeholder="Digita un comando" autocomplete="off" spellcheck="false"></label>
        <button type="submit">Esegui</button>
      </form>
    </div></div>`;
  }
  function missionReadOnlyFields(rows){
    return rows.map(([label,value])=>{
      const field=document.createElement('label');
      field.className='routing-readonly-field';
      field.append(label,Object.assign(document.createElement('input'),{value,readOnly:true,tabIndex:-1}));
      return field;
    });
  }
  function missionLayout({header,extraClass='',hint='',sheet,ticket,terminalTitle,fields,terminal,notice='',footer,actions,afterFeedback=''}){
    return `${missionHeader(header)}
      <div class="intervention-layout ${extraClass}">
        <aside class="ticket-panel">
          <div class="config-heading">
            <button id="mission-sheet" class="icon-button" type="button" aria-expanded="false" aria-controls="mission-sheet-content">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6"/></svg>
              Scheda tecnica
            </button>
            <button id="mission-hint" class="icon-button" type="button" aria-label="Mostra indizio" title="Mostra indizio" aria-expanded="false" aria-controls="mission-hint-text">?</button>
            <div id="mission-sheet-content" role="region" aria-labelledby="mission-sheet" hidden>${sheet}</div>
            <div id="mission-hint-text" class="hint" hidden>${hint}</div>
          </div>
          ${ticket}
        </aside>
        <section class="configuration" aria-label="Configurazione di rete">
          <div class="config-heading">
            <div><span class="eyebrow">CONFIGURAZIONE DI RETE</span><h3 id="mission-terminal-title">${terminalTitle}</h3></div>
            <span class="onsite">SIMULAZIONE</span>
          </div>
          ${notice}
          <div class="mission-workspace with-prompt">
            <div class="mission-field-column">${fields}</div>
            ${terminal}
          </div>
          ${footer}
          ${afterFeedback}
          <div class="practice-actions mission-actions">${actions}</div>
        </section>
      </div>`;
  }
  function renderMission(site,index){
    const mission=missions[index],allowed=canEnterMission(index,state.completed,state.studied),done=index<state.completed;
    const isRadio=index===1;
    const usesRouter=index>=2;
    const lanLabels=index===2?['PC Sindaco','PC Vicesindaco']:['Sala operativa','Squadra mobile'];
    const lanPorts=index===2?ReteZero.municipalPorts:ReteZero.rescuePorts;
    const terminalLabel=isRadio?'Radio Squadra Nord':'PC Pronto soccorso';
    const switchLinks=isRadio?[['Gi0/1','Router']]:[['Fa0/1',terminalLabel],['Gi0/1','Router']];
    const inspections=new Map(usesRouter
      ? index===2?lanLabels.map((_,port)=>[String(port),[['Collegamento','Router · Gi0/'+port]]]):[]
      : [['switch',switchLinks],['gateway',[['Gi0/0','Switch'],['Indirizzo IPv4',mission.evidence.find(([key])=>key==='Gateway')[1]]]]]);
    const peers=usesRouter?lanLabels:['Switch','Router '+site.name];
    const consoleDevices=usesRouter
      ? [['0',peers[0]],['router','Router'],['1',peers[1]]]
      : [['router',terminalLabel],['switch',peers[0]],['gateway',peers[1]]];
    const localTopology=usesRouter?`<div class="routing-path field-local-path">
      <h3>Architettura di rete</h3>
      <ol>
        <li><button type="button" class="routing-node routing-local-node" data-field-device="0" aria-pressed="false"><img src="assets/icons/pc.png" alt="" width="56" height="56">${lanLabels[0]}</button></li>
        <li><button class="routing-node routing-local-node field-local-router" type="button" data-field-device="router" aria-pressed="true">
          <img src="assets/icons/router.png" alt="" width="56" height="56">Router
          <span class="routing-router-ports" hidden>${lanPorts.map(({name})=>`<span>${name.replace("GigabitEthernet","Gi")}</span>`).join("")}</span>
        </button></li>
        <li><button type="button" class="routing-node routing-local-node" data-field-device="1" aria-pressed="false"><img src="assets/icons/pc.png" alt="" width="56" height="56">${lanLabels[1]}</button></li>
      </ol>
    </div>`:`<div class="routing-path field-local-path">
      <h3>Architettura di rete</h3>
      <ol>
        <li><button type="button" class="routing-node routing-local-node" data-field-device="router" aria-pressed="true"><img src="assets/icons/${isRadio?'radio':'pc'}.png" alt="" width="56" height="56">${terminalLabel}</button></li>
        <li${isRadio?' class="field-radio-link"':''}>
          ${isRadio?'<span class="field-radio-symbol" role="img" aria-label="Collegamento radio">)))</span>':''}
          <button type="button" class="routing-node routing-local-node" data-field-device="switch" aria-pressed="false">
          <img src="assets/icons/switch.png" alt="" width="56" height="56">Switch
          <span class="routing-router-ports" hidden>${isRadio?'':'<span>Fa0/1</span>'}<span class="field-uplink">Gi0/1</span></span>
        </button></li>
        <li><button type="button" class="routing-node routing-local-node field-local-router" data-field-device="gateway" aria-pressed="false">
          <img src="assets/icons/router.png" alt="" width="56" height="56">Router ${site.name}
          <span class="routing-router-ports" hidden><span>Gi0/0</span></span>
        </button></li>
      </ol>
    </div>`;
    $('building-content').innerHTML=missionLayout({
      extraClass:'routing-intervention',
      header:{
        eyebrow:'EPISODIO '+String(index+1).padStart(2,'0')+' / '+site.name,
        title:mission.title+'.',
        story:mission.story,
        reference:'PRATICA VN–0'+(index+1)+' · '+mission.topic,
        done
      },
      sheet:'<div id="mission-evidence"></div>',
      ticket:`${localTopology}${mission.steps ? `<ul class="mission-steps" id="mission-steps" role="list" aria-label="Passaggi dell’intervento">${mission.steps.map(step => `<li><span class="mission-step-status" role="img"></span><span>${step}</span></li>`).join('')}</ul>` : `<div class="ticket-note">${index===2?'Progetta prima le sottoreti, poi verifica gli intervalli.':'Controlla gli indirizzi prima di sostituire apparati funzionanti.'}</div>`}`,
      terminalTitle:index===1?'Radio mobile / Squadra Nord':index===2?'Router / Municipio':index===3?'Router / Protezione civile':'Terminale / Pronto soccorso',
      notice:'<div id="mission-lock"></div>',
      fields:'<form id="mission-form"><div id="mission-fields" class="fields"></div></form><div id="mission-device-inspection" class="fields" hidden></div>',
      terminal:`<div class="field-console"><div class="field-console-devices" role="group" aria-label="Dispositivi della sede">${consoleDevices.map(([device,label])=>`<button type="button" class="routing-device-link" data-field-device="${device}" aria-pressed="${device==='router'}">${label}</button>`).join('')}</div><div class="mission-cli"><div class="mission-terminal-output" aria-live="polite"></div><form class="mission-terminal-form"><label><span>C:\\&gt;</span><input name="command" autocomplete="off" spellcheck="false" placeholder="Digita un comando"></label><button type="submit">Esegui</button></form></div></div>`,
      footer:`<div id="mission-feedback" role="status" class="feedback">${done?'Intervento già completato. Puoi rivedere e provare una configurazione.':'Le modifiche riguardano soltanto la simulazione.'}</div>`,
      afterFeedback:'<div id="mission-next"></div>',
      actions:'<button class="secondary" id="mission-calculator" type="button">Banco di calcolo</button><button class="primary" id="verify-mission" type="submit" form="mission-form">Applica e verifica <span aria-hidden="true">▸</span></button>'
    });
    if(mission.steps)updateMissionChecklist(index);
    $('mission-phone').addEventListener('click', ()=>openPhone());
    $('mission-evidence').append(technicalSheetSection(mission.site,mission.evidence));
    if(mission.evidenceNote){
      const note=document.createElement('p');
      note.className='mission-evidence-note';
      note.textContent=mission.evidenceNote;
      $('mission-evidence').after(note);
    }
    appendFields($('mission-fields'),mission.fields,state.drafts[index]);$('mission-hint-text').textContent=mission.hint;
    setupMissionHint();
    $('mission-calculator').addEventListener('click',()=>openCalculator({ip:index===0?'192.168.10.20':index===1?'192.168.20.70':index===2?'192.168.30.77':'192.168.20.128',prefix:[24,26,25,26][index]}));
    if(index<2){
      const dns=$('mission-form').elements.namedItem('dns');
      dns.value||='0.0.0.0';
      const prefix=$('mission-form').elements.namedItem('prefix');
      const maskLabel=document.createElement('label');
      const mask=document.createElement('input');
      maskLabel.textContent='Subnet mask';
      if(!prefix.value)prefix.value=mission.fields.find(field=>field.key==='prefix').value;
      const storedPrefix=prefix.cloneNode();
      prefix.parentElement.replaceWith(maskLabel);
      maskLabel.append(mask,storedPrefix);
      const renderMask=()=>{mask.value=ReteZero.calculate('0.0.0.0',Number(storedPrefix.value))?.mask||'';};
      storedPrefix.addEventListener('change',renderMask);
      renderMask();
      setupMissionTerminal(index,allowed,null,inspections,consoleDevices);
    }else{
      const config=state.drafts[index]??={};
      config.ports??={};
      setupMissionTerminal(index,allowed,setupFieldRouter(index,config,allowed),inspections,consoleDevices);
      updateMissionChecklist(index);
    }
    $('mission-fields').querySelectorAll('input:not([type="hidden"])').forEach(field=>{
      field.readOnly=true;
      field.tabIndex=-1;
    });
    if(!allowed){const lock=$('mission-lock');lock.className='lock-notice';const text=document.createElement('p');text.textContent=!graduated()?`Prima di intervenire completa le ${lessons.length} prove della scuola e ottieni il tesserino da tecnico.`:'Questo intervento segue quello della sede precedente. Puoi consultare la scheda, poi tornare alla missione aperta.';lock.append(text,makeButton(!graduated()?'Vai alla scuola →':'Apri l’intervento precedente →',()=>openBuilding(!graduated()?'school':missionBuildings[state.completed]),'secondary'));$('verify-mission').disabled=true;}
    $('mission-form').addEventListener('submit',event=>{
      event.preventDefault();
      if(!canEnterMission(index,state.completed,state.studied))return;
      const config=state.drafts[index]??Object.fromEntries(new FormData(event.currentTarget));
      const result=ReteZero.verify(index,config);
      const feedback=$('mission-feedback');
      if(result.ok&&index>=2&&(config.routerStep??0)<2){
        feedback.className='feedback error';
        feedback.textContent='Controlla le porte con show ip interface brief prima di concludere.';
        return;
      }
      if(result.ok&&index<2&&!(index===0&&done)&&hostMissionStep(index)<2){
        feedback.className='feedback error';
        feedback.textContent=hostMissionStep(index)===1?'Esegui ipconfig /all per controllare la configurazione prima di concludere.':'Prima imposta la configurazione dal prompt.';
        return;
      }
      feedback.className='feedback '+(result.ok?'success':'error');
      feedback.textContent=result.message;
      if(!result.ok)return;
      if(index>=2)config.routerStep=3;
      else state.drafts[index]={...config,hostStep:3};
      const fresh=state.completed===index;state.completed=Math.max(state.completed,index+1);if(fresh)state.fieldStage=0;save();renderShell();document.querySelector('.incident-badge').classList.add('repaired');document.querySelector('.incident-badge>span').textContent='✓';document.querySelector('.incident-badge strong').textContent='COLLEGAMENTO RIPRISTINATO';
      if(mission.steps)updateMissionChecklist(index);
      if(fresh&&districtRestored())operationalMedalPending=true;
      const mapButton=makeButton('Vai alla mappa',closeBuilding,'primary');
      const triangle=document.createElement('span');
      triangle.setAttribute('aria-hidden','true');
      triangle.textContent='▸';
      mapButton.append(triangle);
      $('verify-mission').replaceWith(mapButton);
      mapButton.focus({preventScroll:true});
    });
  }
  function badgePortrait(avatar){
    const file=avatars[avatar].file;
    return `<img src="assets/${file}" alt="" width="256" height="256">`;
  }
  const medals={
    base:{label:'Tecnico di base',message:'Hai superato tutte le prove della formazione di base al Galilei.'},
    operativo:{label:'Tecnico operativo',message:'Hai ripristinato le comunicazioni nelle tre sedi di Valle Nord.'},
    specialista:{label:'Tecnico specialista',message:'Hai collegato il Municipio alla rete di Valle Nord. Ora le tre sedi possono coordinarsi.'},
    distretto:{label:'Tecnico di distretto',message:'Hai collaudato la rete del Palazzo dei servizi. I quattro piani possono comunicare attraverso VLAN e gateway.'},
    'servizi-rete':{label:'Tecnico dei servizi di rete',message:'Hai collaudato il DHCP della Biblioteca e collegato le postazioni del Mercato al server del Centro reti.'},
    'servizi-applicativi':{label:'Tecnico dei servizi applicativi',message:'Hai pubblicato il sito del Mercato e ripristinato l’accesso ai siti dal Centro sportivo.'},
    'posta-ftp':{label:'Tecnico di posta e FTP',message:'Hai ripristinato la posta del Centro sportivo e pubblicato il piano dei turni per la Protezione civile.'},
    acl:{label:'Tecnico del controllo degli accessi',message:'Hai collaudato i filtri ACL del Centro civico e ripristinato la posta del Centro sportivo.'},
    nat:{label:'Tecnico degli indirizzi pubblici',message:'Hai dato accesso a Internet alla Biblioteca con un solo indirizzo pubblico e hai aperto il catalogo a chi si collega da casa.'},
    sicurezza:{label:'Tecnico della sicurezza di rete',message:'Hai chiuso l’accesso dimenticato del Centro reti e riportato online l’Ospedale con un firewall che riconosce le risposte.'},
    wifi:{label:'Tecnico delle reti senza fili',message:'Hai collegato il pubblico del torneo e reso di nuovo stabili le casse del Mercato, tenendo separate le reti interne.'},
    ipv6:{label:'Tecnico IPv6',message:'Hai portato online i sensori della città e fatto arrivare gli allarmi del fiume alla Protezione civile.'},
    vpn:{label:'Tecnico delle VPN',message:'Hai fatto arrivare i dati dell’Ospedale alla Protezione civile senza che nessuno potesse leggerli.'},
    completata:{label:'Rete Zero completata',rank:'Tecnico di Valle Nord',message:'Hai riportato in rete tutta la città nella notte del temporale. Arriveranno nuove missioni.'},
    // Non sta nel medagliere: è sul tesserino, accanto al nome.
    coordinatore:{get label(){return coordinatorTitle();},message:''}
  };
  const medalFile=image=>`assets/medaglia-${image}.webp`;
  $('medal-dialog').addEventListener('animationend',event=>{
    if(event.animationName==='medal-land')RZConsegna.burst($('medal-sparks'),$('medal-coin').getBoundingClientRect());
  });
  function celebrateMedal(image,afterClose){
    const medal=medals[image];
    // La medaglia del coordinatore viene applicata sul tesserino: scena in consegna.js.
    if(image==='coordinatore'){
      RZConsegna.play({
        portrait:state.avatar?badgePortrait(state.avatar):'',
        name:state.badgeName,
        age:state.badgeAge?`${state.badgeAge} anni`:'',
        role:[medals.completata.rank.replace(/^Tecnico/,avatars[state.avatar]?.role||'Tecnico'),medal.label],
        scope:[badgeScope(),coordinatorScope],
        stats:badgeStats(latestChapter().number),
        medal:medalFile(image)
      });
      return;
    }
    const dialog=$('medal-dialog');
    dialog.dataset.medal=image;
    $('medal-coin').innerHTML=RZConsegna.solid(medalFile(image));
    $('medal-title').textContent=medal.label;
    $('medal-message').textContent=medal.message;
    if(afterClose)dialog.addEventListener('close',afterClose,{once:true});
    dialog.showModal();
    RZConsegna.ready(dialog);
  }
  function badgeAwards(){
    return [
      {image:'base', earned:graduated(), requirement:'Completa la scuola'},
      {image:'operativo', earned:state.completed>=missions.length, requirement:`Completa tutti gli interventi · ${state.completed}/${missions.length}`},
      {image:'specialista', earned:Boolean(state.routing?.municipalComplete), requirement:'Completa gli interventi del Capitolo 2'},
      {image:'distretto', earned:Boolean(state.vlan?.complete), requirement:'Completa il collaudo del Palazzo dei servizi'},
      {image:'servizi-rete', earned:Boolean(state.dhcp?.marketComplete), requirement:'Completa il collaudo del Mercato di Borgo Est'},
      {image:'servizi-applicativi', earned:Boolean(state.appField?.sportsComplete), requirement:'Completa il collaudo del Centro sportivo'},
      {image:'posta-ftp', earned:transferFieldComplete(1), requirement:'Completa gli interventi del Capitolo 6'},
      {image:'acl', earned:aclDone(1), requirement:'Completa gli interventi del Capitolo 7'},
      {image:'nat', earned:natDone(0), requirement:'Completa l’intervento del Capitolo 8'},
      {image:'sicurezza', earned:securityComplete(), requirement:'Completa gli interventi del Capitolo 9'},
      {image:'wifi', earned:wifiChapter.complete(), requirement:'Completa gli interventi del Capitolo 10'},
      {image:'ipv6', earned:ipv6Chapter.complete(), requirement:'Completa gli interventi del Capitolo 11'},
      {image:'vpn', earned:vpnChapter.complete(), requirement:'Completa l’intervento del Capitolo 12'},
      {image:'completata', earned:finaleChapter.complete(), requirement:'Completa il finale'}
    ];
  }
  const coordinatorTitle=(role=avatars[state.avatar]?.role)=>(role==='Tecnica'?'Coordinatrice':'Coordinatore')+' di Valle Nord';
  // Il titolo del tesserino è sempre quello dell'ultima medaglia ottenuta.
  function badgeTitle(role='Tecnico'){
    if(coordinating())return coordinatorTitle(role);
    const latest=badgeAwards().filter(award=>award.earned).at(-1);
    if(!latest)return 'Apprendista';
    const label=(medals[latest.image].rank??medals[latest.image].label).replace(/^Tecnico/,role);
    return role==='Tecnica'?label.replace(/ operativo$/,' operativa'):label;
  }
  function renderBadgeAwards(){
    const awards=badgeAwards();
    return awards.map(({image,earned,requirement}) => {
      const label=medals[image].label;
      const content=`<img class="badge-award-mark" src="${medalFile(image)}" alt="" width="68" height="68">`;
      return `<li class="badge-award${earned?' earned':''}">
        ${earned?`<button class="badge-replay" type="button" data-medal="${image}" aria-label="Rivedi la medaglia ${label}" aria-haspopup="dialog">${content}</button>`:`${content}<span class="visually-hidden">${label}. ${requirement}</span>`}
      </li>`;
    }).join('');
  }
  const hasBadgeProfile=()=>Boolean(state.badgeName&&state.badgeAge&&state.avatar);
  // I totali in fondo al tesserino, usati anche nel passaggio di consegne.
  const badgeScope=()=>graduated()?'Abilitazione agli interventi del distretto.':'Formazione presso l’Istituto Galilei.';
  const coordinatorScope='Responsabile delle chiamate della città.';
  function badgeStats(chapter){
    const chapterLabel=latestChapter()?.name??'Cap. '+String(chapter).padStart(2,'0');
    const chapterSchool=chapterSchoolCounts(chapter).join('/');
    const [missionsDone,missionsTotal]=chapterMissionCounts(chapter);
    const schoolTotals=totalChapterCounts(chapterSchoolCounts).join('/');
    const missionTotals=totalChapterCounts(chapterMissionCounts).join('/');
    return `<span>
        <strong>${schoolTotals}</strong>PROVE SCUOLA TOTALI
        <small>${chapterLabel} · ${chapterSchoolCounts(chapter)[1]?chapterSchool:'Solo interventi'}</small>
      </span>
      <span>
        <strong>${missionTotals}</strong>INTERVENTI TOTALI
        <small>${chapterLabel} · ${missionsTotal?`${missionsDone}/${missionsTotal}`:'Solo formazione'}</small>
      </span>
      <span><strong>${xp()}</strong>XP</span>`;
  }
  function renderHeadquarters(editing=false){
    const dialog=$('building-dialog');
    if(editing){
      dialog.style.setProperty('--badge-overview-height',`${dialog.getBoundingClientRect().height}px`);
    }else{
      dialog.style.removeProperty('--badge-overview-height');
    }
    const isNew=graduated()&&!hasBadgeProfile();
    const showSettings=isNew||editing;
    const cardTag=showSettings?'form':'section';
    const nextMission=awaitingDispatch()?null:missions[state.completed];
    const chapterTwo=nextDayStarted();
    const chapterTwoComplete=chapterTwo&&Boolean(state.routing?.municipalComplete);
    const vlanAvailable=chapterTwoComplete&&!state.vlanMorningPending;
    const latest=latestChapter();
    const chapter=latest?latest.number:securityAvailable()?9:natAvailable()?8:aclAvailable()?7:transferSchoolAvailable()?6:appSchoolAvailable()?5:dhcpAvailable()?4:vlanAvailable?3:chapterTwo?2:1;
    $('building-content').innerHTML=`<header class="badge-heading">
      <p class="eyebrow">CENTRALE OPERATIVA / VALLE NORD</p>
      <div class="badge-title-row"><h2 id="building-title">Il tuo tesserino</h2>${showSettings?'':'<button type="button" id="badge-settings" class="secondary">Impostazioni</button>'}</div>
    </header>
    <div class="badge-layout${showSettings?' badge-layout-editing':''}">
      <${cardTag} class="technician-card credential" aria-label="Tesserino personale" ${showSettings?'id="badge-setup"':''}>
        <div class="card-top"><span>SERVIZI DI RETE · VALLE NORD</span><span>VN–041</span></div>
        <div class="card-person">
          <div class="credential-portrait">
            <div class="credential-photo" id="badge-photo"></div>
            ${showSettings?`<div class="badge-portrait-controls">
              <button type="button" id="badge-avatar-prev" aria-label="Avatar precedente">‹</button>
              <span id="badge-avatar-position" aria-live="polite"></span>
              <button type="button" id="badge-avatar-next" aria-label="Avatar successivo">›</button>
            </div>`:''}
          </div>
          <div class="badge-identity">
            ${showSettings?`<div class="badge-identity-fields">
              <label>Nome <input name="badgeName" maxlength="40" required autocomplete="off" placeholder="Nome del personaggio"></label>
              <label>Età <input name="badgeAge" type="number" min="1" max="120" required></label>
            </div>`:'<small>TITOLARE</small><h3 id="badge-holder"></h3><p id="badge-age"></p>'}
            <p id="badge-role"></p>
          <p>${coordinating()?coordinatorScope:badgeScope()}</p></div>
          ${coordinating()&&!showSettings?`<button class="badge-replay credential-medal" type="button" data-medal="coordinatore" aria-label="Rivedi la medaglia ${coordinatorTitle()}" aria-haspopup="dialog"><img src="${medalFile('coordinatore')}" alt="" width="256" height="256"></button>`:''}
        </div>
        <div class="card-stats">
          ${badgeStats(chapter)}
        </div>
        ${showSettings?`<div class="badge-setup-actions">
          ${isNew?'':'<button type="button" id="badge-cancel" class="secondary">Annulla</button>'}
          <button type="submit" class="primary">${isNew?'Ottieni il tesserino':'Salva modifiche'}</button>
        </div>`:''}
      </${cardTag}>
      ${showSettings?'':`<section class="badge-options" aria-label="Medaglie di competenza">
        <h3 class="eyebrow badge-awards-title">MEDAGLIE DI COMPETENZA</h3>
        <ul class="badge-awards">${renderBadgeAwards()}</ul>
      </section>`}
      ${showSettings?'':`<section class="badge-next">
        <div><span class="eyebrow">${latest?`${chapterName(latest).toUpperCase()} · ${latest.label}`:securityAvailable()?'CAPITOLO 09 · SICUREZZA E FIREWALL':natAvailable()?'CAPITOLO 08 · NAT E PAT':aclAvailable()?'CAPITOLO 07 · ACL':transferSchoolAvailable()?'CAPITOLO 06 · POSTA E FTP':appSchoolAvailable()?'CAPITOLO 05 · DNS E HTTP':state.dhcp?.marketComplete?'CAPITOLO 04 COMPLETATO':dhcpAvailable()?'CAPITOLO 04 · DHCP':state.vlan?.complete?'CAPITOLO 03 COMPLETATO':chapterTwoComplete?'CAPITOLO 02 COMPLETATO':'IL PROSSIMO PASSO'}</span>
        <h3>${latest?latest.heading():securityAvailable()?(securityTrained()?nextSecurityMission()?.title??'Interventi completati':security.title):natAvailable()?(natTrained()?nextNatMission()?.title??'Interventi completati':nat.title):aclAvailable()?(aclTrained()?nextAclMission()?.title??'Interventi completati':acl.title):transferSchoolAvailable()?(transferSchoolTrained()?(nextTransferField()<0?'Interventi completati':RZTransferServices.fieldMissions[nextTransferField()].title):RZTransferServices.title):appSchoolAvailable()?(appFieldAvailable()?(state.appField?.sportsComplete?'Interventi completati':state.appField?.published?sportsRequest[0]:marketWebRequest[0]):appSchoolTitle):state.dhcp?.marketComplete?'Mercato online':state.dhcp?.complete?marketRequest[0]:dhcpAvailable()?'Un indirizzo per tutti':state.vlan?.complete?'Palazzo dei servizi in rete':chapterTwoComplete?'Valle Nord è di nuovo online':!graduated()?'Scuola di reti':awaitingDispatch()?'Mappa di Valle Nord':nextMission?nextMission.site:'Primo distretto completato'}</h3>
        <p>${latest?latest.instruction():securityAvailable()?securityInstruction():natAvailable()?natInstruction():aclAvailable()?aclInstruction():transferSchoolAvailable()?transferAssignmentInstruction():appSchoolAvailable()?appAssignmentInstruction():state.dhcp?.marketComplete?'Le due postazioni del Mercato ricevono gli indirizzi dal server del Centro reti.':dhcpAvailable()?dhcpAssignmentInstruction():state.vlan?.complete?'I collegamenti tra i piani e il routing tra VLAN sono operativi.':chapterTwoComplete?'Il Municipio è ora collegato all’ospedale e alla Protezione civile.':!graduated()?'Completa la formazione per ottenere l’abilitazione.':awaitingDispatch()?'Torna in città e attendi le indicazioni di Elena.':nextMission?nextMission.title:'Le tre sedi di Valle Nord sono di nuovo collegate.'}</p></div>
        <div class="badge-next-actions">
          <div id="hq-action"></div>
          ${finaleChapter.complete()&&!requestsSolved()?'<small class="badge-next-notice">Nuove missioni in arrivo</small>':''}
        </div>
      </section>`}
    </div>`;
    function updateBadgePreview(name,age,avatar){
      if(!showSettings){
        $('badge-holder').textContent=name||'Nome del personaggio';
        $('badge-age').textContent=age?`${age} anni`:'';
      }
      const portrait=$('badge-photo');
      if(portrait.dataset.avatar!==avatar){
        portrait.dataset.avatar=avatar;
        portrait.innerHTML=avatar?badgePortrait(avatar):'<span>FOTO</span>';
      }
      $('badge-role').textContent=badgeTitle(avatars[avatar]?.role||'Tecnico');
      $('badge-role').hidden=!showSettings&&$('badge-role').textContent===$('badge-holder').textContent;
    }
    updateBadgePreview(state.badgeName,state.badgeAge,state.avatar||'');
    if(showSettings){
      const form=$('badge-setup');
      const name=form.elements.badgeName,age=form.elements.badgeAge;
      const avatarIds=Object.keys(avatars);
      let avatarIndex=Math.max(0,avatarIds.indexOf(state.avatar));
      function selectAvatar(offset){
        avatarIndex=(avatarIndex+offset+avatarIds.length)%avatarIds.length;
        $('badge-avatar-position').textContent=`${avatarIndex+1} / ${avatarIds.length}`;
        updateBadgePreview(null,null,avatarIds[avatarIndex]);
      }
      $('badge-avatar-prev').addEventListener('click',()=>selectAvatar(-1));
      $('badge-avatar-next').addEventListener('click',()=>selectAvatar(1));
      selectAvatar(0);
      name.value=state.badgeName||'';
      age.value=state.badgeAge??'';
      name.addEventListener('input',()=>name.setCustomValidity(''));
      form.addEventListener('submit',event=>{
        event.preventDefault();
        if(!name.value.trim()){
          name.setCustomValidity('Inserisci il nome del personaggio.');
          name.reportValidity();
          return;
        }
        state.badgeName=name.value.trim();
        state.badgeAge=age.valueAsNumber;
        state.avatar=avatarIds[avatarIndex];
        const firstBadge=!$('badge-cancel');
        save();
        renderShell();
        if(firstBadge){closeBuilding();scheduleDispatch();return;}
        renderHeadquarters();
        $('badge-settings').focus();
      });
      $('badge-cancel')?.addEventListener('click',()=>{
        renderHeadquarters();
        $('badge-settings').focus();
      });
      return;
    }
    $('badge-settings').addEventListener('click',()=>{
      renderHeadquarters(true);
      $('badge-setup').elements.badgeName.focus();
    });
    document.querySelectorAll('.badge-replay').forEach(button=>{
      button.addEventListener('click',()=>celebrateMedal(button.dataset.medal));
    });
    const openSchool=(latest&&!latest.trained())||(securityAvailable()&&!securityTrained())||(natAvailable()&&!natTrained())||(aclAvailable()&&!aclTrained())||!graduated()||(vlanAvailable&&!vlanTrained())||(dhcpAvailable()&&!dhcpTrained())||(appSchoolAvailable()&&!appSchoolTrained())||(transferSchoolAvailable()&&!transferSchoolTrained());
    $('hq-action').append(makeButton(openSchool?'Entra nella scuola':'Vai alla mappa',
      ()=>openSchool?openBuilding('school'):closeBuilding(),'primary action-triangle'));
  }
  function addSchoolChapterNavigation(nav, active){
    const picker=document.createElement('details');
    picker.className='school-chapter-picker';
    const summary=Object.assign(document.createElement('summary'),{textContent:'Altri capitoli'});
    const chapters=document.createElement('nav');
    chapters.className='school-chapters';
    chapters.setAttribute('aria-label','Capitoli del Galilei');
    const titles=['Formazione di base','Oltre la rete locale'];
    if(state.routing?.municipalComplete&&!state.vlanMorningPending)titles.push('Un palazzo, quattro VLAN');
    if(dhcpAvailable())titles.push('Un indirizzo per tutti');
    if(appSchoolAvailable())titles.push(appSchoolTitle);
    if(transferSchoolAvailable())titles.push(RZTransferServices.title);
    if(aclAvailable())titles.push(acl.title);
    if(natAvailable())titles.push(nat.title);
    if(securityAvailable())titles.push(security.title);
    for(const {available,rules} of [...latestChapters].reverse())if(rules.lessons.length&&available())titles.push(rules.title);
    titles.forEach((title,index)=>{
      const chapter=index+1;
      const button=makeButton('',()=>{
        if(chapter===active){
          picker.open=false;
          summary.focus();
          return;
        }
        if(chapter===1){
          activeLesson=0;
          renderSchool();
        }else if(chapter>=10){
          latestChapters.find(({number})=>number===chapter).render();
        }else if(chapter===9){
          renderSecurity();
        }else if(chapter===8){
          renderNat();
        }else if(chapter===7){
          renderAcl();
        }else if(chapter===6){
          renderTransferSchool();
        }else if(chapter===5){
          renderAppSchool();
        }else if(chapter===4){
          renderDhcp();
        }else if(chapter===3){
          renderVlan(false);
        }else{
          renderRouting(true,0);
        }
        document.querySelector('.school-chapter-picker > summary').focus();
      },'school-chapter-button');
      button.dataset.chapter=chapter;
      if(chapter===active)button.setAttribute('aria-current','true');
      const label=document.createElement('span');
      label.textContent='Capitolo '+String(chapter).padStart(2,'0');
      const heading=document.createElement('strong');
      heading.textContent=title;
      button.append(label,heading);
      chapters.append(button);
    });
    const current=document.createElement('div');
    current.className='school-chapter-button school-current-chapter';
    current.dataset.chapter=active;
    current.setAttribute('aria-current','true');
    current.append(...[...chapters.querySelector('[aria-current]').children].map(child=>child.cloneNode(true)));
    picker.append(summary,chapters);
    nav.prepend(picker,current);
  }
  function bindSchoolSheet(){
    const sheet=$('routing-sheet');
    const trigger=$('open-routing-sheet');
    function setSheetOpen(open){
      sheet.hidden=!open;
      trigger.setAttribute('aria-expanded',String(open));
      if(open)fitTechnicalSheet(sheet);
    }
    trigger.addEventListener('click',()=>setSheetOpen(sheet.hidden));
    trigger.closest('.practice').addEventListener('keydown',event=>{
      if(event.key!=='Escape'||sheet.hidden)return;
      event.preventDefault();
      setSheetOpen(false);
      trigger.focus({preventScroll:true});
    });
  }
  function addVlanLessonNavigation(index){
    const nav=document.querySelector('.course-nav');
    const chapter=state.vlan;
    const firstPending=vlanLessons.findIndex((_,i)=>!chapter.passed.includes(i));
    addSchoolChapterNavigation(nav,3);
    [...vlanLessons,RZStp].forEach(({title},i)=>{
      const done=i===vlanLessons.length?chapter.stpComplete:chapter.passed.includes(i);
      const button=makeButton('',()=>renderVlan(false,i),'course-button'+(i===index?' active':''));
      const marker=document.createElement('span');
      marker.textContent=done?'✓':String(i+1).padStart(2,'0');
      const label=document.createElement('span');
      label.textContent=title;
      button.append(marker,label);
      button.disabled=firstPending>=0&&i>firstPending&&!done;
      button.classList.toggle('locked',button.disabled);
      if(i===index)button.setAttribute('aria-current','step');
      nav.append(button);
    });
  }
  function bindSchoolConcepts(concepts,examples){
    $('concept-prev').innerHTML='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M11.5 4 6.5 9l5 5"/></svg>';
    $('concept-next').innerHTML='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="m6.5 4 5 5-5 5"/></svg>';
    let concept=0;
    function showConcept(){
      const [heading,body,intro]=concepts[concept];
      $('concept-title').textContent=heading;
      renderConceptBody(body,intro);
      $('concept-count').textContent=`${concept+1} / ${concepts.length}`;
      $('concept-dots').textContent=concepts.map((_,i)=>i===concept?'●':'○').join(' ');
      $('concept-prev').disabled=concept===0;
      $('concept-next').disabled=concept===concepts.length-1;
      if(examples){
        const workedExample=document.querySelector('.worked-example');
        const example=examples[concept];
        workedExample.hidden=!example;
        if(example?.rows){
          workedExample.innerHTML=`<table class="app-service-table concept-reference-table" aria-labelledby="concept-title">
            <thead><tr>${example.headers.map(header=>`<th scope="col">${header}</th>`).join('')}</tr></thead>
            <tbody>${example.rows.map(([service,protocol,ports])=>`<tr>
              <th scope="row">${service}</th><td>${protocol}</td><td>${ports}</td>
            </tr>`).join('')}</tbody>
          </table>`;
          return;
        }
        workedExample.innerHTML=example?`
          <div><span class="eyebrow">ESEMPIO / ${example[0]}</span>${example[1]?`<strong>${example[1]}</strong>`:''}</div>
          <div class="example-result"><span>${example[5]??'Comando'}<strong>${example[2]}</strong></span><span>${example[3]}<strong>${example[4]}</strong></span></div>`:'';
      }
    }
    $('concept-prev').onclick=()=>{concept--;showConcept();};
    $('concept-next').onclick=()=>{concept++;showConcept();};
    showConcept();
  }
  function setDevicePortsOpen(button,open){
    $(button.getAttribute('aria-controls')).hidden=!open;
    button.setAttribute('aria-expanded',String(open));
    if(!open)button.classList.remove('ports-hovered');
  }
  function bindSchoolCentralDevice(button,centralDevice,getActiveDevice,selectDevice){
    let previous=getActiveDevice();
    button.onclick=()=>{
      const active=getActiveDevice();
      if(active!==centralDevice)previous=active;
      selectDevice(active===centralDevice?previous:centralDevice);
    };
  }
  function bindFieldPortHover(button){
    if(!button.hasAttribute('aria-expanded'))return;
    button.addEventListener('mouseenter',()=>{
      if(button.getAttribute('aria-expanded')==='true')button.classList.add('ports-hovered');
    });
    button.addEventListener('mouseleave',()=>button.classList.remove('ports-hovered'));
  }
  function switchPrompt(session){
    return session.hostname+(session.privileged?'#':'>');
  }
  function switchCli(session,command){
    const normalized=ciscoCommand(command,false);
    if(normalized==='enable'){
      session.privileged=true;
      return '';
    }
    if(normalized==='disable'||normalized==='exit'){
      session.privileged=false;
      return '';
    }
    if(normalized==='?'||normalized==='help'){
      return 'enable · disable · show interfaces status · show interfaces <porta> · show vlan brief · show running-config';
    }
    if(normalized==='show running-config'){
      if(!session.privileged)return '% Digita prima enable: show running-config richiede la modalità privilegiata.';
      return ['Building configuration...','!','hostname '+session.hostname,'!',...session.ports.flatMap(([port])=>['interface FastEthernet'+port.slice(2),' switchport mode access','!']),'end'].join('\n');
    }
    if(normalized==='show interfaces status'){
      return ['Port      Status       Vlan  Duplex  Speed',
        ...session.ports.map(([port])=>port.padEnd(10)+'connected    1     a-full  a-100')].join('\n');
    }
    if(/^show vlan(?: brief)?$/.test(normalized)){
      return 'VLAN  Name       Status    Ports\n1     default    active    '+session.ports.map(([port])=>port).join(', ');
    }
    const match=/^show interfaces fa(0\/\d+)$/.exec(normalized);
    if(match){
      const port=session.ports.find(([name])=>name.slice(2)===match[1]);
      return port?'FastEthernet'+match[1]+' is up, line protocol is up (connected)\n  Full-duplex, 100Mb/s'
        :'% Invalid interface type and number';
    }
    return '% Comando non riconosciuto. Digita ? per vedere i comandi disponibili.';
  }
  function schoolServerTopology({devices,group,label,active,portsId,ports}){
    return `<div class="routing-school-network">
      <div class="routing-path transfer-topology"><ol aria-label="${label}">
        ${devices.map(({id,name,icon,image=icon+'.png'})=>`<li><button data-${group}-node="${id}" type="button" class="routing-node routing-device-node"
          ${icon==='router'||icon==='switch'?`aria-expanded="${id===active}" aria-controls="${portsId}"`:`aria-pressed="${id===active}"`}>
          <img src="assets/icons/${image}" width="56" height="56" alt=""><span>${name}</span>
          ${icon==='router'||icon==='switch'?`<span id="${portsId}" class="routing-router-ports" ${id!==active?'hidden':''}>${ports.map(([port,peer,side])=>`<span class="transfer-port-${side}" aria-label="${port} verso ${peer}">${port}</span>`).join('')}</span>`:''}
        </button></li>`).join('')}
      </ol></div>
    </div>`;
  }
  function schoolLabTerminal(prefix,inputId=prefix+'-command'){
    return `<div class="routing-console training-terminal">
      <div id="${prefix}-output" class="terminal-screen" role="log" aria-label="Risposte del terminale" tabindex="0"></div>
      <form id="${prefix}-form" class="school-lab-cli-form"><label class="terminal-prompt"><span id="${prefix}-prompt" aria-hidden="true"></span><input id="${inputId}" aria-label="Comando" placeholder="Digita un comando" autocomplete="off" spellcheck="false"></label></form>
    </div>`;
  }
  function serverServiceMenu(name,services){
    return `<button id="open-server-services" class="text-button lab-action-button" type="button" aria-expanded="false" aria-controls="server-services" hidden>Servizi</button>
      <section id="server-services" aria-label="Servizi di ${name}" hidden>
        <h4>Servizi di ${name}</h4>
        ${services.map(([id,label,dialog,enabled,icon=label==='EMAIL'?'mail':label.toLowerCase()])=>`<button id="${id}" class="secondary" type="button" aria-haspopup="dialog" aria-controls="${dialog}">
          <span class="service-menu-label">
            <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-service-${icon}"/></svg>${label}
          </span>${enabled===undefined?'':`<span class="mission-port-state">${enabled?'ON':'OFF'}</span>`}
        </button>`).join('')}
      </section>`;
  }
  function bindServerServiceMenu(otherPanels){
    const trigger=$('open-server-services'),panel=$('server-services');
    function show(open){
      panel.hidden=!open;
      trigger.setAttribute('aria-expanded',String(open));
    }
    const close=()=>show(false);
    trigger.addEventListener('click',()=>{
      for(const [buttonId,panelId] of otherPanels){
        if(!$(panelId).hidden)$(buttonId).click();
      }
      show(panel.hidden);
    });
    for(const [buttonId] of otherPanels)$(buttonId).addEventListener('click',close);
    trigger.closest('.practice, .configuration').addEventListener('keydown',event=>{
      if(event.key!=='Escape'||panel.hidden)return;
      event.preventDefault();
      close();
      trigger.focus();
    });
    function select(selected){
      trigger.hidden=!selected;
      if(!selected)close();
    }
    function selectDevice(name,services){
      select(Boolean(name));
      if(!name)return;
      const title='Servizi di '+name;
      panel.querySelector('h4').textContent=title;
      panel.setAttribute('aria-label',title);
      for(const button of panel.querySelectorAll('button')){
        button.hidden=!services.some(([id])=>id===button.id);
      }
    }
    return {trigger,close,select,selectDevice};
  }
  function serverDhcpDialog(serverName,serverReadOnly){
    const octetFields=(name,label)=>`<div class="server-dhcp-row">
      <span id="server-label-${name}">${label}</span>
      <div class="server-dhcp-octets" role="group" aria-labelledby="server-label-${name}">
        ${Array.from({length:4},(_,index)=>`<input name="${name}${index}" aria-label="${label}, ottetto ${index+1}" inputmode="numeric" pattern="[0-9]{1,3}" maxlength="3" required>`).join('')}
      </div>
    </div>`;
    return `<dialog id="server-dhcp-dialog" aria-labelledby="server-dhcp-title">
      <header class="server-dhcp-heading">
        <h3 id="server-dhcp-title">${serverName}</h3>
        <button id="close-server-editor" class="icon-button" aria-label="Chiudi configurazione DHCP" type="button">×</button>
      </header>
      <div class="server-dhcp-body">
        <form id="server-dhcp-editor">
          <fieldset class="server-dhcp-fields" ${serverReadOnly?'disabled':''}>
            <div class="server-dhcp-settings">
              <h4 class="server-dhcp-section-title">Configurazione DHCP</h4>
              <div class="server-dhcp-toggle" role="group" aria-labelledby="server-dhcp-service-label">
                <span id="server-dhcp-service-label">Servizio</span>
                <label><input name="enabled" type="radio" value="on"> On</label>
                <label><input name="enabled" type="radio" value="off" checked> Off</label>
              </div>
            </div>
            <label class="server-dhcp-row">Nome del pool<input name="name" required maxlength="32"></label>
            <label class="server-dhcp-row">Gateway dei PC<input name="gateway" required inputmode="decimal"></label>
            <label class="server-dhcp-row">Server DNS<input name="dns" required inputmode="decimal"></label>
            ${octetFields('firstIp','IP iniziale')}
            ${octetFields('mask','Maschera')}
            <label class="server-dhcp-row">Numero massimo di client<input name="maxClients" required type="number" min="1" max="253"></label>
          </fieldset>
          <p id="server-dhcp-result" role="status"></p>
          <div class="server-dhcp-actions">
            <button id="show-server-pools" type="button" class="secondary" aria-controls="server-dhcp-pools">Visualizza pool</button>
            <button type="submit" class="primary" ${serverReadOnly?'disabled':''}>Salva il pool</button>
          </div>
        </form>
        <div id="server-dhcp-pools" class="server-dhcp-pool-view" hidden>
          <section class="server-dhcp-pools" aria-labelledby="server-dhcp-pools-title">
            <h4 id="server-dhcp-pools-title">Pool configurati</h4>
            <div id="server-dhcp-pool-summary" role="region" aria-labelledby="server-dhcp-pools-title" tabindex="0"></div>
          </section>
          <div class="server-dhcp-actions">
            <button id="back-to-server-dhcp" type="button" class="secondary">Torna alla configurazione</button>
            ${serverReadOnly?'':'<button id="new-server-pool" type="button" class="secondary">Nuovo pool</button>'}
            <button id="edit-server-pool" type="button" class="primary" hidden>Modifica</button>
          </div>
        </div>
      </div>
    </dialog>`;
  }
  function bindServerDhcp({lab,network,serverReadOnly,menu,notice='',onViewPools,onSaved}){
    const trigger=menu.trigger;
    const closeServerServices=menu.close;
    const service=$('server-service-dhcp');
    const dialog=$('server-dhcp-dialog');
    const editor=$('server-dhcp-editor');
    const close=$('close-server-editor');
    const poolView=$('server-dhcp-pools');
    const viewPools=$('show-server-pools');
    const backToEditor=$('back-to-server-dhcp');
    const editPool=$('edit-server-pool');
    let selectedPool=null;
    function showPoolView(show){
      editor.inert=show;
      poolView.hidden=!show;
      selectedPool=null;
      editPool.hidden=true;
      poolView.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
      dialog.scrollTop=0;
    }
    viewPools.onclick=()=>{
      showPoolView(true);
      onViewPools?.();
      backToEditor.focus({preventScroll:true});
    };
    backToEditor.onclick=()=>{
      showPoolView(false);
      viewPools.focus();
    };
    const fields=editor.elements;
    const poolName=fields.namedItem('name');
    const octets=Object.fromEntries(['firstIp','mask'].map(key=>[key,Array.from({length:4},(_,index)=>fields.namedItem(key+index))]));
    function setAddress(inputs,address){
      address.split('.').forEach((value,index)=>{inputs[index].value=value;});
    }
    for(const inputs of Object.values(octets)){
      for(const input of inputs)input.addEventListener('paste',event=>{
        const address=event.clipboardData.getData('text').trim();
        if(ReteZero.ipv4(address)===null)return;
        event.preventDefault();
        setAddress(inputs,address);
      });
    }
    const result=$('server-dhcp-result');
    let editingPoolName=null;
    function loadPool(pool){
      editor.reset();
      editingPoolName=pool?.name??null;
      if(lab.serverDhcp)fields.enabled.value=lab.serverDhcp.enabled?'on':'off';
      for(const [key,value] of Object.entries(pool??{})){
        if(octets[key])setAddress(octets[key],value);
        else fields.namedItem(key).value=value;
      }
      result.textContent=notice;
      result.classList.remove('error');
    }
    loadPool(lab.serverDhcp?.pools[0]);
    function openPool(pool){
      loadPool(pool);
      showPoolView(false);
      poolName.focus();
    }
    editPool.onclick=()=>openPool(selectedPool);
    const newPool=$('new-server-pool');
    if(newPool)newPool.onclick=()=>openPool(null);
    const poolSummary=$('server-dhcp-pool-summary');
    function renderSavedPools(){
      const pools=lab.serverDhcp?.pools??[];
      if(!pools.length){
        poolSummary.textContent='Nessun pool configurato.';
        return;
      }
      poolSummary.replaceChildren(...pools.map(pool=>{
        const row=document.createElement(serverReadOnly?'div':'button');
        row.className='server-dhcp-pool-option';
        if(!serverReadOnly){
          row.type='button';
          row.setAttribute('aria-pressed','false');
          row.onclick=()=>{
            const next=selectedPool===pool?null:pool;
            poolSummary.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
            selectedPool=next;
            row.setAttribute('aria-pressed',String(Boolean(next)));
            editPool.hidden=!next;
          };
        }
        const end=ReteZero.address(ReteZero.ipv4(pool.firstIp)+pool.maxClients-1);
        for(const [label,value,title] of [
          ['Nome del pool',pool.name],
          ['Gateway',pool.gateway],
          ['Server DNS',pool.dns],
          ['Intervallo IP',pool.maxClients===1?pool.firstIp:pool.firstIp+'–'+end.split('.').at(-1),
            pool.maxClients===1?pool.firstIp:pool.firstIp+' – '+end],
          ['Maschera',pool.mask],
          ['Client',pool.maxClients]
        ]){
          const cell=document.createElement('span');
          cell.append(Object.assign(document.createElement('span'),{textContent:label}),
            Object.assign(document.createElement('strong'),{textContent:value,title:title??value}));
          row.append(cell);
        }
        return row;
      }));
    }
    renderSavedPools();
    service.onclick=()=>{
      closeServerServices();
      showPoolView(false);
      dialog.showModal();
      (serverReadOnly?close:editor.querySelector('[name="enabled"]:checked')).focus();
    };
    close.onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>trigger.focus({preventScroll:true}));
    editor.onsubmit=event=>{
      event.preventDefault();
      if(serverReadOnly)return;
      const settings={
        enabled:fields.enabled.value==='on',name:poolName.value.trim(),
        firstIp:octets.firstIp.map(input=>input.value).join('.'),
        mask:octets.mask.map(input=>input.value).join('.'),
        gateway:fields.gateway.value.trim(),dns:fields.dns.value.trim(),
        maxClients:fields.maxClients.valueAsNumber
      };
      const error=RZDhcp.configureServer(lab,network,settings,editingPoolName);
      result.classList.toggle('error',Boolean(error));
      result.textContent=error?'Pool non salvato. '+error
        :settings.enabled?'Pool salvato. Servizio DHCP attivo.':'Pool salvato. Servizio DHCP spento.';
      if(error)return;
      let portState=service.querySelector('.mission-port-state');
      if(!portState){portState=document.createElement('span');portState.className='mission-port-state';service.append(portState);}
      portState.textContent=settings.enabled?'ON':'OFF';
      editingPoolName=settings.name;
      renderSavedPools();
      onSaved?.();
    };
  }
  function appServiceDialog(recordTypes){
    const toggle=(name,label)=>`<fieldset class="server-dhcp-toggle app-service-toggle"><legend>${label}</legend>
      <label><input id="app-${name}-enabled" name="app-${name}-state" type="radio" value="on"> ON</label>
      <label><input id="app-${name}-disabled" name="app-${name}-state" type="radio" value="off"> OFF</label>
    </fieldset>`;
    return `<dialog id="app-service-dialog" class="server-service-dialog" aria-labelledby="app-service-title">
      <header class="server-dhcp-heading"><h3 id="app-service-title" tabindex="-1"></h3><button id="app-service-close" class="icon-button" type="button" aria-label="Chiudi finestra">×</button></header>
      <div class="server-dhcp-body app-service-body">
        <section id="app-view-dns" aria-label="Configurazione DNS" hidden>
          <div class="server-dhcp-settings"><h4 id="app-dns-section-title" class="server-dhcp-section-title">Configurazione DNS</h4>${toggle('dns','Servizio')}</div>
          <div id="app-dns-list" class="app-dns-panel">
            <div class="app-dns-scroll" role="region" aria-label="Elenco record DNS" tabindex="0">
              <table class="app-service-table" aria-label="Record DNS configurati"><thead><tr><th scope="col">Nome</th><th scope="col">Tipo</th><th scope="col">Valore</th></tr></thead><tbody id="app-dns-records"></tbody></table>
              <p id="app-dns-empty">Nessun record configurato.</p>
            </div>
            <p id="app-dns-result" class="app-service-status" role="status"></p>
            <div class="app-service-actions">
              <button id="app-dns-new" class="primary" type="button">Nuovo record</button>
              <button id="app-dns-edit" class="secondary" type="button" disabled>Modifica</button>
              <button id="app-dns-remove" class="secondary" type="button" disabled>Rimuovi</button>
              <button id="app-dns-cache" class="secondary" type="button">Cache DNS</button>
            </div>
          </div>
          <form id="app-dns-form" class="app-dns-panel" hidden>
            <div class="app-dns-scroll">
              <fieldset class="app-dns-fields"><legend id="app-dns-editor-title">Nuovo record DNS</legend>
                <label class="server-dhcp-row">Nome<input name="name" type="text" maxlength="254" required></label>
                <label class="server-dhcp-row">Tipo<select name="type">${Object.entries(recordTypes).map(([type,label])=>`<option value="${type}">${label}</option>`).join('')}</select></label>
                <label class="server-dhcp-row"><span id="app-dns-value-label">Indirizzo IPv4</span><input name="value" type="text" maxlength="254" required></label>
              </fieldset>
              <p id="app-dns-editor-result" class="app-service-status" role="status"></p>
            </div>
            <div class="app-service-actions">
              <button id="app-dns-editor-back" class="secondary" type="button">Torna ai record</button>
              <button id="app-dns-save" class="primary" type="submit">Aggiungi</button>
            </div>
          </form>
          <section id="app-dns-cache-panel" class="app-dns-panel" aria-labelledby="app-dns-cache-title" hidden>
            <h4 id="app-dns-cache-title" class="server-dhcp-section-title" tabindex="-1">Cache DNS</h4>
            <div class="app-dns-scroll" role="region" aria-label="Risposte in cache" tabindex="0"><ul id="app-dns-cache-entries"></ul></div>
            <div class="app-service-actions">
              <button id="app-dns-cache-back" class="secondary" type="button">Torna ai record</button>
              <button id="app-dns-clear" class="secondary" type="button">Svuota cache</button>
            </div>
          </section>
        </section>
        <section id="app-view-http" aria-label="Configurazione HTTP" hidden>
          <div id="app-http-files">
            <div class="server-dhcp-settings"><h4 class="server-dhcp-section-title">Configurazione web</h4>
              <div class="app-service-switches">${toggle('http','HTTP')}${toggle('https','HTTPS')}</div>
            </div>
            <div class="app-http-files-scroll" role="region" aria-label="Elenco file HTTP" tabindex="0">
              <table class="app-service-table" aria-label="File del server web"><thead><tr><th scope="col">File</th><th scope="col" colspan="2">Azioni</th></tr></thead><tbody id="app-http-file-list"></tbody></table>
            </div>
            <p id="app-http-result" class="app-service-status" role="status"></p>
            <div class="app-service-actions">
              <button id="app-new-file" class="secondary" type="button">Nuovo file</button>
              <label class="app-file-import">Importa HTML<input id="app-import-file" type="file" accept=".html,.htm,text/html"></label>
            </div>
          </div>
          <form id="app-html-editor" aria-label="Editor HTML" hidden>
            <label id="app-html-filename">Nome del file<input type="text" name="filename" maxlength="69" required></label>
            <label class="app-html-source">Codice HTML<textarea name="source" maxlength="32000" spellcheck="false"></textarea></label>
            <p id="app-html-result" class="app-service-status" role="status"></p>
            <div class="app-service-actions"><button id="app-html-back" class="secondary" type="button">Torna ai file</button><button id="app-html-save" class="primary" type="submit">Salva file</button></div>
          </form>
        </section>
        <section id="app-view-browser" aria-label="Browser del laboratorio" hidden>
          <form id="app-browser-form" class="app-browser-form" aria-label="Barra degli indirizzi">
            <label for="app-address" class="visually-hidden">Indirizzo</label>
            <input id="app-address" type="text" inputmode="url" autocomplete="off" spellcheck="false" placeholder="Inserisci un indirizzo" required>
            <button class="primary" type="submit">Apri</button>
          </form>
          <div class="app-browser-viewport">
            <iframe id="app-browser-page" title="Pagina restituita dal server simulato" sandbox src="about:blank"></iframe>
            <div id="app-browser-result" class="visually-hidden" role="status"></div>
          </div>
        </section>
      </div>
    </dialog>`;
  }
  function appInternetButton(nodeClass){
    return `<button id="app-dns-world-open" class="routing-node ${nodeClass}" type="button" aria-haspopup="dialog" aria-controls="app-dns-world">
      <img src="assets/icons/cloud.svg" width="56" height="56" alt=""><span>Internet</span>
    </button>`;
  }
  function appDnsWorldDialog(network){
    return `<dialog id="app-dns-world" aria-labelledby="app-dns-world-title">
      <header class="server-dhcp-heading">
        <h3 id="app-dns-world-title" tabindex="-1">Internet · Rete DNS</h3>
        <button id="app-dns-world-close" class="icon-button" type="button" aria-label="Chiudi mappa">×</button>
      </header>
      <div class="app-world-content">
        <p>Il ${network.school.label} è il DNS privato del PC. Seleziona un server DNS per consultare o modificare i suoi record.</p>
        <div class="app-world-map">
          <img class="app-world-land" src="assets/dns-world-map.png" width="1000" height="425" alt="">
          <svg class="app-world-routes" viewBox="0 0 1000 425" aria-hidden="true">
            <path data-world-hop="0" d="M530 114 Q379 10 228 125"/>
            <path data-world-hop="1" d="M228 125 Q540 -54 886 136"/>
          </svg>
          ${['school','root','tld'].map(zone=>`
            <button type="button" class="app-world-pin" data-app-dns-zone="${zone}" aria-haspopup="dialog" aria-controls="app-service-dialog" title="${network[zone].name} · ${network[zone].ip}">
              <span class="app-world-pin-icon"><img src="assets/icons/server.png" width="38" height="38" alt=""></span>
              <span>${network[zone].label}</span>
            </button>`).join('')}
        </div>
        <p class="app-world-caption">Posizioni simulate · Cartografia Natural Earth</p>
        <details id="app-dns-world-trace" hidden>
          <summary>Percorso della query DNS</summary>
          <pre></pre>
        </details>
      </div>
    </dialog>`;
  }
  function renderAppSchool(index){
    const chapter=state.appSchool??={passed:[],labs:[],lessonLayout:RZAppServices.lessons.length};
    const lessons=RZAppServices.lessons;
    const firstPending=lessons.findIndex((_,i)=>!chapter.passed.includes(i));
    index??=firstPending<0?lessons.length-1:firstPending;
    const lesson=lessons[index];
    const done=chapter.passed.includes(index);
    const lab=RZAppServices.prepareLab(index,chapter.labs[index],chapter.labs[0]);
    chapter.labs[index]=lab;
    const files=RZAppServices.courseFiles(chapter);
    const {ip,clientIp,domain,alias,recordTypes,dnsNetwork,httpLesson,delegationTasks}=RZAppServices;
    const hierarchy=lab.hierarchy;
    const dhcp=RZAppServices.preconfiguredDhcp;
    const serverName='Server Galilei';
    const services=[
      ['server-service-dhcp','DHCP','server-dhcp-dialog',dhcp.serverDhcp.enabled],
      ['app-menu-dns','DNS','app-service-dialog',lab.dns],
      ['app-menu-http','HTTP','app-service-dialog',lab.http]
    ];
    const pcServices=[['app-open-browser','Browser','app-service-dialog']];
    const content=$('building-content');
    content.innerHTML=schoolLayout({
      chapter:5,title:lesson.title,score:`${chapter.passed.length} / ${lessons.length}`,
      status:done?'SUPERATA ✓':`PROVA ${index+1} / ${lessons.length}`,question:done?schoolReviewInstruction:lesson.question,
      practiceContent:`<div class="routing-school-practice">
        <div class="routing-sheet-anchor dhcp-practice-tools">
          <button id="open-routing-sheet" class="text-button" type="button" aria-expanded="false" aria-controls="routing-sheet">Scheda tecnica</button>
          ${serverServiceMenu(serverName,[...services,...pcServices])}
          <div id="routing-sheet" role="region" aria-labelledby="open-routing-sheet" hidden></div>
        </div>
        <div class="routing-school-network">
          <div class="routing-path app-school-topology"><ol aria-label="Schema della rete del Galilei">
            <li><button id="app-select-pc" type="button" class="routing-node routing-device-node" aria-pressed="false"><img src="assets/icons/pc.png" width="56" height="56" alt="">PC Galilei</button></li>
            <li><button id="app-select-switch" type="button" class="routing-node routing-device-node" aria-label="Porte di SW Galilei" aria-expanded="false" aria-controls="app-switch-ports">
              <img src="assets/icons/switch.png" width="56" height="56" alt=""><span>SW Galilei</span>
              <span id="app-switch-ports" class="routing-router-ports" hidden>
                <span aria-label="Fa0/1 verso PC Galilei">Fa0/1</span>
                <span aria-label="Fa0/2 verso Server Galilei">Fa0/2</span>
              </span>
            </button></li>
            <li><button id="app-select-server" type="button" class="routing-node routing-device-node" aria-pressed="true"><img src="assets/icons/server.png" width="56" height="56" alt="">Server Galilei</button></li>
            ${hierarchy?`<li>${appInternetButton('routing-device-node')}</li>`: ''}
          </ol></div>
        </div>
        ${schoolLabTerminal('app-cli','app-cli-input')}
      </div><footer class="practice-footer"><div id="app-practice-feedback" class="feedback" role="status"></div><div class="practice-actions routing-actions">
        <button id="app-tools" class="secondary" type="button">Strumenti</button><button id="app-verify" class="primary action-triangle" type="button">Verifica</button>
      </div></footer>`
    })+appServiceDialog(recordTypes)+serverDhcpDialog(serverName,true)+(hierarchy?appDnsWorldDialog(dnsNetwork):'');
    const nav=content.querySelector('.course-nav');
    addSchoolChapterNavigation(nav,5);
    lessons.forEach((item,i)=>{
      const passed=chapter.passed.includes(i);
      const button=makeButton('',()=>renderAppSchool(i),'course-button'+(i===index?' active':''));
      button.append(Object.assign(document.createElement('span'),{textContent:passed?'✓':String(i+1).padStart(2,'0')}),
        Object.assign(document.createElement('span'),{textContent:item.title}));
      button.disabled=firstPending>=0&&i>firstPending&&!passed;
      button.classList.toggle('locked',button.disabled);
      if(i===index)button.setAttribute('aria-current','step');
      nav.append(button);
    });
    const sheet=$('routing-sheet');
    sheet.append(technicalSheetSection('Rete del Galilei',[
      [hierarchy?'IPv4 del DNS privato':'IPv4 del server',ip],['IPv4 del PC',clientIp],
      ...(!hierarchy?[['Sito web',domain]]:[]),
      ...(index===1?[['Alias del portale',alias]]:[]),
      ...(index===httpLesson?[['Pagina iniziale','index.html']]:[])
    ]));
    if(hierarchy){
      sheet.append(
        technicalSheetSection(dnsNetwork.school.label,[['Record NS per .',dnsNetwork.root.name],['Record A per '+dnsNetwork.root.name,dnsNetwork.root.ip]]),
        technicalSheetSection(dnsNetwork.root.label,[['Server',dnsNetwork.root.name],['Delega NS di com',dnsNetwork.tld.name],['Record A per '+dnsNetwork.tld.name,dnsNetwork.tld.ip]]),
        technicalSheetSection(dnsNetwork.tld.label,[['Record A per '+lesson.target,dnsNetwork.library.ip]]),
        technicalSheetSection(dnsNetwork.library.label,[['Sito della biblioteca',lesson.target],['IPv4 del server',dnsNetwork.library.ip]])
      );
    }
    bindSchoolViews();
    bindSchoolSheet();
    bindSchoolConcepts(lesson.concepts,lesson.examples??[]);
    content.querySelector('.elena-tip').innerHTML='<strong>Elena</strong> Usa la scheda tecnica per controllare nomi e indirizzi della prova.';
    const serverNode=$('app-select-server'),pcNode=$('app-select-pc'),switchNode=$('app-select-switch');
    const switchSession={hostname:'SW-GALILEI',ports:[['Fa0/1','PC Galilei'],['Fa0/2','Server Galilei']]};
    const menu=bindServerServiceMenu([['open-routing-sheet','routing-sheet']]);
    bindServerDhcp({lab:dhcp,serverReadOnly:true,menu,notice:'DHCP già configurato. Il PC della prova usa un indirizzo statico.'});
    const prompt=$('app-cli-prompt'),output=$('app-cli-output'),input=$('app-cli-input');
    const terminals={server:{prompt:'Server Galilei>',history:[],lines:[]},pc:{prompt:'C:\\>',history:[],lines:[]},switch:{history:[],lines:[]}};
    const history=[];
    const remember=setupCommandHistory(input,history);
    let device='server';
    const currentPrompt=()=>device==='switch'?switchPrompt(switchSession):terminals[device].prompt;
    function selectDevice(next,focus=true){
      if(device!==next){
        menu.close();
        device=next;
        history.splice(0,history.length,...terminals[next].history);
        remember.reset();
        input.value='';
        output.replaceChildren(...terminals[next].lines);
        output.scrollTop=output.scrollHeight;
      }
      setDevicePortsOpen(switchNode,device==='switch');
      serverNode.setAttribute('aria-pressed',String(device==='server'));
      pcNode.setAttribute('aria-pressed',String(device==='pc'));
      menu.selectDevice(device==='server'?serverName:device==='pc'?'PC Galilei':null,device==='server'?services:pcServices);
      prompt.textContent=currentPrompt();
      if(focus)input.focus({preventScroll:true});
    }
    serverNode.onclick=()=>selectDevice('server');
    pcNode.onclick=()=>selectDevice('pc');
    bindSchoolCentralDevice(switchNode,'switch',()=>device,selectDevice);
    selectDevice('server',false);
    $('app-cli-form').onsubmit=event=>{
      event.preventDefault();
      const command=input.value.trim();
      if(!command||input.readOnly)return;
      const source=device;
      const terminal=terminals[source];
      function print(message,className=''){
        const line=Object.assign(document.createElement('p'),{textContent:message,className});
        terminal.lines.push(line);
        if(device===source){
          output.append(line);
          output.scrollTop=output.scrollHeight;
        }
      }
      remember(command);
      terminal.history.push(command);
      input.value='';
      input.focus();
      if(command.toLowerCase()==='cls'){
        terminal.lines.length=0;
        output.replaceChildren();
        return;
      }
      print(currentPrompt()+' '+command,'terminal-command');
      if(source==='switch'){
        const reply=switchCli(switchSession,command);
        if(reply)print(reply,'dhcp-terminal-table');
        prompt.textContent=currentPrompt();
        return;
      }
      const reply=runAppCommand(source,command);
      if(reply.destination)void runPcPing(reply.destination,reply.ttl,input,print);
      else print(reply.message);
      if(!done&&reply.dnsChecked){
        hierarchy.checked=true;
        save();
        refresh();
      }
    };
    $('app-tools').onclick=()=>openCalculator();
    const verify=$('app-verify');
    const worldHops=content.querySelectorAll('[data-world-hop]');
    const refresh=()=>{
      const checks=RZAppServices.steps(index,lab,files);
      const next=checks.indexOf(false);
      worldHops.forEach((hop,i)=>{hop.dataset.ready=String(next<0||i<next);});
      verify.disabled=!done&&next>=0;
      if(hierarchy&&!done)$('practice-question').textContent=next<0?'Configurazione verificata.':delegationTasks[next];
      $('app-practice-feedback').textContent=done?schoolPassedMessage:next<0?'Obiettivo raggiunto':`Passaggio ${next+1} di ${checks.length}`;
    };
    verify.textContent=done?(appSchoolTrained()?'Vai alla mappa':'Torna in città'):'Verifica';
    verify.onclick=()=>{
      if(done){closeBuilding();return;}
      if(!RZAppServices.steps(index,lab,files).every(Boolean))return;
      chapter.passed.push(index);
      save();
      renderShell();
      const trained=appSchoolTrained();
      renderAppSchool(trained?index:undefined);
      $('show-practice').click();
      if(trained)$('app-verify').focus();
    };
    const runAppCommand=RZAppServices.mount(content,lab,{files,readonly:done,target:lesson.target,autoOpenHome:index===httpLesson,menu,save,refresh});
    refresh();
  }
  // I capitoli dal 7 al 12 e il finale condividono schermata, dispositivi e servizi. Qui stanno solo le differenze.
  const aclCourse={
    number:7,key:'acl',rules:acl,done:aclDone,trained:aclTrained,tab:'cli-acl-tab',
    routerName:()=>'R-ACL',
    header:{eyebrow:'GIORNO 08 · CONTROLLO DEGLI ACCESSI',reference:'CAPITOLO 07 · ACL',doneLabel:'ACCESSI VERIFICATI'},
    networkLabels:{school:'Due PC e il server collegati al router del Galilei',field:'Due LAN e il server collegati al router'},
    tip:'Usa la scheda tecnica per individuare reti, interfacce e porte. In Strumenti trovi i comandi da usare.',
    serverHint:'Esegui il collaudo dai PC delle due reti.',
    hint:index=>index===1?'<p>Controlla sul router quali regole sono applicate verso il server. Confronta la regola di SMTP con quella di POP3. Ripeti il collaudo dalle due reti dopo la correzione.</p>'
      :'<p>Per il Server Centro civico, usa TCP 80 per HTTP e TCP 21 per FTP. Il blocco implicito copre il traffico che nessuna regola consente. Segui nello schema il percorso delle richieste dalle due reti al server per scegliere dove applicare la lista.</p>',
    routerIp:device=>device.gateway,
    addressLabel:()=>'Indirizzo IP',
    dnsAddress:(scenario,server)=>server.ip,
    sheet(scenario,server,mail){
      const {http,ftp,smtp,pop3}=acl.servicePorts;
      return [...scenario.devices.map(node=>technicalSheetSection(node.name,[
        ['Indirizzo IPv4',node.ip],['Subnet mask','255.255.255.0'],['Rete',node.ip.replace(/\.\d+$/,'.0')+'/24'],
        [node===server?'Interfaccia verso il server':'Interfaccia verso la LAN',portLabel(node.port)],
        ['Gateway',node.gateway]
      ])),technicalSheetSection('Servizi di collaudo',mail?[
        ['SMTP','smtp.'+server.host+' · TCP '+smtp],['POP3','pop3.'+server.host+' · TCP '+pop3]
      ]:[['HTTP',server.host+' · TCP '+http],['FTP',server.ip+' · TCP '+ftp]])];
    },
    openPage:(lab,scenario,device,server,address,record)=>({allowed:acl.probeService(lab,device,server,'http',record)}),
    onTrained(chapter){chapter.westBriefing=true;},
    complete:showAclCompletion
  };
  const natCourse={
    number:8,key:'nat',rules:nat,done:natDone,trained:natTrained,tab:'cli-nat-tab',
    routerName:scenario=>scenario.router,
    header:{eyebrow:'GIORNO 09 · BORGO EST',reference:'CAPITOLO 08 · NAT E PAT',doneLabel:'CATALOGO ONLINE'},
    networkLabels:{school:'Due dispositivi del Galilei e un host su Internet collegati al router',field:'PC, server della Biblioteca e PC esterno collegati al router'},
    tip:'Nella scheda tecnica trovi gli indirizzi privati e quello pubblico. In Strumenti trovi i comandi da usare.',
    packetNote:'<p class="packet-translation" role="status"></p>',
    hint:()=>'<p>Le reti interne sono dietro Gi0/0 e Gi0/1, Internet è oltre Gi0/2. Per far navigare la sala usa il PAT con una ACL standard che comprenda la rete del PC Biblioteca.</p><p>Per il catalogo inoltra soltanto TCP 80 dell’indirizzo pubblico al Server Biblioteca. Un NAT statico senza porte aprirebbe anche l’archivio FTP. Dopo le prove dai PC controlla le traduzioni sul router.</p>',
    routerIp:nat.routerIp,
    dnsAddress:nat.publicAddress,
    addressLabel:device=>device.port===nat.outsidePort?'IP pubblico':'IP privato',
    sheet(scenario,server){
      const outside=nat.external(scenario);
      const {http,ftp}=acl.servicePorts;
      return [technicalSheetSection('Porte del router '+scenario.router,[
        ...scenario.devices.map(node=>[portLabel(node.port)+' · '+this.addressLabel(node),nat.routerIp(node)+'/24'])
      ]),...scenario.devices.map(node=>technicalSheetSection(node.name+(node===outside?' · Internet':' · rete interna'),[
        [this.addressLabel(node),node.ip],...(node===server&&node!==outside?[['IP pubblico · da Internet',scenario.publicIp]]:[]),['Subnet mask','255.255.255.0'],
        ...(node===outside?[['Gateway del provider',node.gateway]]
          :[['Rete',node.ip.replace(/\.\d+$/,'.0')+'/24'],['Gateway · '+portLabel(node.port),node.gateway]])
      ])),technicalSheetSection('Servizi da provare',[['HTTP',server.name+' · TCP '+http],['FTP',server.name+' · TCP '+ftp]])];
    },
    openPage:(lab,scenario,device,server,address,record)=>nat.probe(lab,scenario,device,address,'http',record),
    complete:showNatCompletion
  };
  const securityCourse={
    number:9,key:'security',rules:security,done:securityDone,trained:securityTrained,tab:'cli-security-tab',
    routerName:scenario=>scenario.router,
    header:{eyebrow:'GIORNO 10 · BORGO EST',reference:'CAPITOLO 09 · SICUREZZA E FIREWALL',doneLabel:'ROUTER PROTETTO'},
    networkLabels:{school:'Due PC e un server collegati al router',field:'Dispositivi interni e host su Internet collegati al router'},
    tip:'Nella scheda tecnica trovi indirizzi e password. In Strumenti trovi i comandi da usare.',
    hint:index=>security.missions[index].hint??'<p>Leggi le regole applicate in entrata sulla porta verso Internet. Una consente un servizio che non è il sito. Per toglierla ricrea la lista con lo stesso numero.</p><p>Poi controlla le linee vty. Accettano ancora una connessione in chiaro e non hanno una lista delle reti autorizzate.</p>',
    routerIp:nat.routerIp,
    dnsAddress:nat.publicAddress,
    addressLabel:device=>device.routerIp===undefined?'Indirizzo IP':'IP pubblico',
    sheet(scenario,server){
      const {user,password,secret}=security.credentials;
      const outside=scenario.internet?nat.external(scenario):null;
      return [technicalSheetSection('Accesso al router '+scenario.router,[
        ['Utente',user],['Password dell’utente',password],['Password di enable',secret],...(scenario.domain?[['Dominio',scenario.domain]]:[])
      ]),technicalSheetSection('Porte del router '+scenario.router,scenario.devices.map(node=>
        [portLabel(node.port)+' · '+(node===outside?'verso Internet':'verso '+node.name),nat.routerIp(node)+'/24'])),
      ...scenario.devices.map(node=>technicalSheetSection(node.name+(node===outside?' · Internet':''),[
        [node===outside?'IP pubblico':'Indirizzo IP',node.ip],...(node===server&&outside&&node!==outside?[['IP pubblico · da Internet',scenario.publicIp]]:[]),
        ...(node===server&&node===outside?[['Nome del sito',node.host]]:[]),['Subnet mask','255.255.255.0'],...(node===outside?[['Gateway del provider',node.gateway]]
          :[['Rete',node.ip.replace(/\.\d+$/,'.0')+'/24'],['Gateway',node.gateway]])
      ])),...(outside?[technicalSheetSection('Già configurato',[
        ['PAT',outside===server?'Le due reti interne':'Rete dei tecnici'],...(outside===server?[]:[['Port forwarding',server.name+' · TCP '+acl.servicePorts.http]])
      ])]:[])];
    },
    openPage:(lab,scenario,device,server,address,record)=>security.probe(lab,scenario,device,address,'http',record),
    complete:showSecurityCompletion
  };
  const wifiCourse={
    number:10,key:'wifi',rules:wifi,done:wifiChapter.done,trained:wifiChapter.trained,tab:'cli-wifi-tab',
    centralIcon:'access-point.png',
    routerName:scenario=>scenario.router,
    header:{eyebrow:'GIORNO 11 · BORGO EST',reference:'CAPITOLO 10 · WI-FI',doneLabel:'RETE WI-FI ATTIVA'},
    networkLabels:{school:'Due dispositivi senza fili e un server collegati all’access point',field:'Dispositivi senza fili e server collegati all’access point'},
    tip:'Nella scheda tecnica trovi nomi delle reti, password e VLAN. In Strumenti trovi i comandi da usare.',
    hint:index=>wifi.missions[index].hint,
    dnsAddress:(scenario,server)=>server.ip,
    addressLabel:()=>'Indirizzo IP',
    fieldRows(lab,scenario,node,central){
      const connection=central?null:wifi.link(lab,scenario,node),ip=central?null:wifi.address(lab,scenario,node);
      if(central)return [['Radio · Do0',lab.radio.on?'Accesa':'Spenta'],['Reti trasmesse',lab.radio.ssids.join(', ')||'Nessuna'],['IP di gestione',wifi.manageIp(scenario)]];
      return [['Indirizzo IP',ip??'Nessuno'],['Subnet mask',ip?wifi.mask:'—'],node.ssid?['Rete Wi-Fi',connection?node.ssid:'Non collegato']:['Gateway',ip?wifi.gatewayOf(scenario.vlans[node.vlan]):'—']];
    },
    sheet(scenario,server){
      const tagged=scenario.networks.some(({vlan})=>vlan);
      return [...scenario.networks.map(({ssid,key,vlan,use})=>technicalSheetSection('Rete '+ssid,[
        ['Uso',use],['Nome (SSID)',ssid],['Protezione','WPA2 con AES'],['Password',key],...(vlan?[['VLAN',String(vlan)]]:[])
      ])),technicalSheetSection('Access point '+scenario.router,[
        ['Radio a 2,4 GHz','Do0 · Dot11Radio 0'],['Cavo','Gi0 · GigabitEthernet 0'],['IP di gestione',wifi.manageIp(scenario)]
      ]),...Object.entries(scenario.vlans).map(([id,lan])=>technicalSheetSection(tagged?`VLAN ${id} · ${lan.name}`:'Rete locale',[
        ['Rete',lan.net+'0/24'],['Gateway',wifi.gatewayOf(lan)],...(lan.guest?[['Accesso','Solo Internet']]:[])
      ])),technicalSheetSection(server.name,[['Indirizzo IP',server.ip],['Nome',server.host],['Collegamento','Cavo'+(tagged?' · VLAN '+server.vlan:'')]]),
      ...(scenario.internet?[technicalSheetSection(scenario.internet.name,[['Indirizzo IP',scenario.internet.ip],['Nome',scenario.internet.host]])]:[]),
      technicalSheetSection('Già configurato',[['Dispositivi','Conoscono nome e password della loro rete'],['Indirizzi','Assegnati in automatico'],
        ...(tagged?[['Cavo e router','VLAN '+Object.keys(scenario.vlans).join(' e ')]]:[])])];
    },
    openPage:(lab,scenario,device,server,address,record)=>wifi.probe(lab,scenario,device,address,'http',record),
    complete:()=>showChapterCompletion(wifiChapter)
  };
  const ipv6Course={
    number:11,key:'ipv6',rules:ipv6,done:ipv6Chapter.done,trained:ipv6Chapter.trained,tab:'cli-ipv6-tab',
    routerName:scenario=>scenario.router,
    header:{eyebrow:'GIORNO 12 · VALLE NORD',reference:'CAPITOLO 11 · IPV6',doneLabel:'IPV6 ATTIVO'},
    networkLabels:{school:'Due PC e un server collegati al router',field:'Dispositivi e server collegati al router'},
    tip:'Nella scheda tecnica trovi reti e indirizzi. In Strumenti trovi i comandi da usare.',
    hint:index=>ipv6.missions[index].hint,
    dnsAddress:(scenario,server)=>server.ip,
    addressLabel:()=>'Indirizzo IPv4',
    fieldRows(lab,scenario,node,central){
      if(central)return scenario.devices.map(({port})=>[portStatusLabel('IPv6',portLabel(port),lab.ports[port].on),lab.ports[port].addresses.join(', ')||'Nessuno']);
      const address=ipv6.address(lab,node),gateway=ipv6.gateway(lab,node);
      return [['Indirizzo IPv6',address===null?'Nessuno':ipv6.format(address)],['Gateway IPv6',gateway===null?'Nessuno':ipv6.format(gateway)],['Indirizzo IPv4',node.ip]];
    },
    sheet(scenario,server){
      const text=value=>scenario.fullAddresses?value.replace(/^[^/]+/,part=>ipv6.full(ipv6.parse(part))):value;
      const ports=scenario.devices.map(({port})=>[port,scenario.plan?.[port]??scenario.seedPorts?.[port]]);
      return [technicalSheetSection('Porte del router '+scenario.router,ports.map(([port,address])=>[portLabel(port)+' · IPv6',address?text(address):'Da scegliere'])),
      ...(scenario.assigned?[technicalSheetSection('Rete assegnata dal provider',[['Rete IPv6',scenario.assigned]])]:[]),
      ...scenario.devices.map(node=>technicalSheetSection(node.name+(node.remote?` · dietro ${scenario.far.name}`:''),[
        ...(node.v6.auto?[['IPv6','Automatico']]:[['Indirizzo IPv6',text(node.v6.address)],['Rete IPv6',ipv6.format(ipv6.parsePrefix(node.v6.address+'/64').network)+'/64'],['Gateway IPv6',text(node.v6.gateway)]]),
        ['Indirizzo IPv4',node.ip],...(node===server?[['Nome',node.host]]:[])
      ])),...(scenario.far?[technicalSheetSection('Collegamento con '+scenario.far.name,[['Next-hop IPv6',scenario.far.hop],['Porta di '+scenario.router,portLabel(ipv6.outsidePort)],
        ['Rotte di '+scenario.far.name,'Già configurate']])]:[])];
    },
    openPage:(lab,scenario,device,server,address,record)=>ipv6.openByName(lab,scenario,device,'http',record),
    complete:()=>showChapterCompletion(ipv6Chapter)
  };
  const vpnCourse={
    number:12,key:'vpn',rules:vpn,done:vpnChapter.done,trained:vpnChapter.trained,tab:'cli-vpn-tab',
    routerName:scenario=>scenario.router,
    header:{eyebrow:'GIORNO 13 · VALLE NORD',reference:'CAPITOLO 12 · VPN',doneLabel:'DATI PROTETTI'},
    networkLabels:{school:'Due PC e un server collegati al router',field:'PC, linea Internet e server dell’altra sede collegati al router'},
    tip:'Nella scheda tecnica trovi indirizzi, chiavi e valori dell’accordo. In Strumenti trovi i comandi da usare.',
    hint:index=>vpn.missions[index].hint,
    dnsAddress:(scenario,server)=>server.ip,
    addressLabel:node=>node.internet?'IP pubblico':'Indirizzo IP',
    fieldRows(lab,scenario,node,central){
      if(!central)return [[this.addressLabel(node),node.ip],['Subnet mask',vpn.mask],['Gateway',node.gateway]];
      return [[portStatusLabel('IP pubblico',portLabel(vpn.outsidePort)),scenario.publicIp],['Tunnel 0',lab.tunnel?.ip??'Nessuno'],
        ['Cifratura',vpn.negotiated(lab,scenario)?'Attiva':'Non attiva']];
    },
    sheet(scenario,server){
      const {far,access}=scenario;
      const net=ip=>ip.replace(/\.\d+$/,'.0/24');
      return [...(far?[technicalSheetSection('Tunnel',[['Porta','Tunnel 0'],['Da '+scenario.router,portLabel(vpn.outsidePort)+' · '+scenario.publicIp],['A '+far.name,far.publicIp],
        ['Indirizzo su '+scenario.router,far.peer],['Indirizzo su '+far.name,far.hop],['Subnet mask',vpn.tunnelMask],['Rete dietro '+far.name,far.net+'/24']])]:[]),
      ...(far?.policy?[technicalSheetSection('Accordo tra i router',[['Cifratura','AES 256'],['Controllo','SHA-256'],['Riconoscimento','Chiave comune'],['Gruppo',far.policy.group],['Chiave',far.key]]),
        technicalSheetSection('Protezione dei dati',[['Cifratura','ESP con AES 256'],['Controllo','ESP con SHA-256 HMAC'],['Nomi di regole e profilo','A tua scelta']])]:[]),
      ...(access?[technicalSheetSection('VPN per chi lavora da casa',[['IP pubblico di '+scenario.router,scenario.publicIp],['Gruppo',access.group],['Chiave del gruppo',access.key],['Elenco indirizzi',access.pool],
        ['Primo indirizzo',access.from],['Ultimo indirizzo',access.to],['Utente',access.user],['Password dell’utente',access.password]])]:[]),
      ...scenario.devices.map(node=>technicalSheetSection(node.name+(node.internet?' · Internet':node.remote?` · dietro ${far.name}`:''),[
        [this.addressLabel(node),node.ip],...(node.internet?[]:[['Rete',net(node.ip)]]),['Gateway',node.gateway],...(node===server?[['Nome',node.host]]:[])])),
      technicalSheetSection('Già configurato',far?[['Navigazione su Internet','Attiva'],[far.name,far.strict?'Accetta solo traffico cifrato':far.policy?'Usa gli stessi valori e cifra quando cifri tu':'Tunnel e rotta di ritorno']]
        :[['Protezione dei dati','AES 256 e SHA-256'],['PC Tecnico','Programma VPN con il gruppo '+access.group]])];
    },
    openPage:(lab,scenario,device,server,address,record)=>vpn.probe(lab,scenario,device,address,'http',record),
    complete:()=>showChapterCompletion(vpnChapter)
  };
  // Nel finale ogni guasto usa la schermata del capitolo in cui se ne è studiato l’argomento.
  const finaleCourses=Object.fromEntries(Object.entries({wifi:wifiCourse,nat:natCourse,ipv6:ipv6Course,vpn:vpnCourse}).map(([engine,course])=>[engine,{...course,
    number:13,key:'finale',rules:{...course.rules,missions:finale.missions},done:finaleChapter.done,trained:finaleChapter.trained,
    header:{eyebrow:'GIORNO 14 · VALLE NORD',reference:'FINALE · TEMPORALE'},hint:index=>finale.missions[index].hint,
    complete:()=>showChapterCompletion(finaleChapter)}]));
  // Le richieste della città hanno più apparati nello stesso schema: la rete è in rete.js, il resto è quello degli altri capitoli.
  function requestDiagram(content,scenario,nodes){
    const board=content.querySelector('.request-topology'),links=board.querySelector('svg'),ports=board.querySelector('.request-ports');
    const buttons=new Map([...board.querySelectorAll('[data-request-node]')].map(button=>[button.dataset.requestNode,button]));
    const columnOf=id=>scenario.columns.findIndex(column=>column.includes(id));
    const isDevice=id=>!RZRete.isHost(nodes.get(id));
    const clouds=new Set(scenario.nodes.filter(({kind})=>kind==='cloud').map(({id})=>id));
    // Un tratto comune (Internet o rete dei server) si disegna dal router ai dispositivi visibili.
    const cables=scenario.links.map(link=>link.map(end=>{const [id,port='']=end.split(':');return {id,port};}));
    const shown=cables.filter(ends=>ends.every(({id})=>buttons.has(id)));
    for(const cloud of clouds){
      const members=cables.flatMap(([a,b])=>a.id===cloud?[b]:b.id===cloud?[a]:[]).filter(({id})=>buttons.has(id)).sort((a,b)=>columnOf(a.id)-columnOf(b.id));
      const main=members.find(({id})=>isDevice(id));
      for(const end of members)if(end!==main)shown.push([main,end,members.length>2]);
    }
    let selected=null;
    function draw(){
      const origin=board.getBoundingClientRect(),vertical=getComputedStyle(board.querySelector('ol')).flexDirection==='column';
      const boxes=new Map([...buttons].map(([id,button])=>{
        const {left,right,top,bottom}=button.getBoundingClientRect();
        return [id,{x:[left-origin.left,right-origin.left],y:[top-origin.top,bottom-origin.top]}];
      }));
      const middle=([from,to])=>(from+to)/2,labels=new Map();
      const pairKey=([a,b])=>[a.id,b.id].sort().join();
      const lines=shown.map((cable,index)=>{
        const [a,b,shared]=cable,sameColumn=columnOf(a.id)===columnOf(b.id);
        const main=vertical!==sameColumn?'y':'x',cross=main==='x'?'y':'x';
        const [first,last]=boxes.get(a.id)[main][0]<=boxes.get(b.id)[main][0]?[a,b]:[b,a];
        const twins=shown.filter(other=>pairKey(other)===pairKey(cable)),shift=(twins.indexOf(cable)-(twins.length-1)/2)*48;
        const point=(end,other)=>{
          const [low,high]=boxes.get(end.id)[cross],aim=middle(boxes.get(other.id)[cross]);
          const own=isDevice(end.id)&&!shared&&aim>low+8&&aim<high-8&&(!isDevice(other.id)||high-low>=boxes.get(other.id)[cross][1]-boxes.get(other.id)[cross][0]);
          return (own?aim:middle([low,high]))+shift;
        };
        const start={[main]:boxes.get(first.id)[main][1],[cross]:point(first,last)},stop={[main]:boxes.get(last.id)[main][0],[cross]:point(last,first)};
        for(const [end,at,side] of [[first,start,main==='x'?'right':'bottom'],[last,stop,main==='x'?'left':'top']])
          if(isDevice(end.id)&&/^(?:fa|gi)/.test(end.port))labels.set(end.id+end.port,{...end,...at,side});
        const line=document.createElementNS('http://www.w3.org/2000/svg','line');
        for(const [name,value] of [['x1',start.x],['y1',start.y],['x2',stop.x],['y2',stop.y]])line.setAttribute(name,value);
        if(/^wifi/.test(a.port+b.port))line.classList.add('is-radio');
        return line;
      });
      links.replaceChildren(...lines);
      ports.replaceChildren(...[...labels.values()].filter(({id})=>id===selected).map(({port,x,y,side})=>{
        const label=Object.assign(document.createElement('span'),{textContent:portLabel(port),className:'is-'+side});
        label.style.left=x+'px';
        label.style.top=y+'px';
        return label;
      }));
    }
    new ResizeObserver(draw).observe(board);
    return id=>{
      selected=id;
      for(const [name,button] of buttons)button.setAttribute('aria-pressed',String(name===id));
      draw();
    };
  }
  function requestFields(lab,scenario,node){
    const state=lab.devices[node.id];
    const ports=[...new Set(scenario.links.flat().filter(end=>end.startsWith(node.id+':')).map(end=>portLabel(end.split(':')[1])))].sort((a,b)=>a.localeCompare(b,'it',{numeric:true}));
    // Fa0/1, Fa0/2 e Fa0/3 diventano Fa0/1 - 3.
    const compact=type=>{
      const runs=[];
      for(const number of ports.filter(port=>port.startsWith(type)).map(port=>Number(port.split('/')[1]))){
        if(runs.at(-1)?.[1]===number-1)runs.at(-1)[1]=number;
        else runs.push([number,number]);
      }
      return runs.map(([first,last])=>type+'0/'+first+(last>first?' - '+last:'')).join(', ')||'Nessuna';
    };
    if(node.kind==='switch')return [['Porte collegate',compact('Fa')],['Verso altri apparati',compact('Gi')],
      ['VLAN create',Object.keys(state.vlans).filter(id=>id!=='1').join(', ')||'Nessuna']];
    if(node.kind==='ap')return [['Radio · Do0',state.radio.on?'Accesa':'Spenta'],['Reti trasmesse',state.radio.ssids.join(', ')||'Nessuna'],['IP di gestione',node.manage]];
    if(node.kind==='router'){
      const inner=Object.keys(state.ifs).filter(port=>port.startsWith('gi0/0.')).length;
      return ports.map(port=>{
        const {ip}=state.ifs[port.toLowerCase()],trunk=port==='Gi0/0'&&inner;
        return [port===portLabel(RZRete.WAN)?portStatusLabel('IP pubblico',port):port,ip??(trunk?inner+(inner===1?' sottointerfaccia':' sottointerfacce'):'Nessun indirizzo')];
      });
    }
    const {ip,mask,gateway}=RZRete.status(lab,scenario,node.id);
    return ip?[[node.internet?'IP pubblico':'Indirizzo IP',ip],['Subnet mask',mask],['Gateway',gateway]]:[['Indirizzo IPv6',node.ip6],['Rete IPv6','/64'],['Gateway IPv6',node.gateway6]];
  }
  function renderRequest(index){
    const scenario=requests.missions[index],chapter=state.richieste??={passed:[],labs:[],field:[]};
    const done=requestDone(index),saved=chapter.field[index]=RZRete.prepareLab(scenario,chapter.field[index]);
    const lab=done?structuredClone(saved):saved;
    const nodes=new Map(scenario.columns.flat().map(id=>[id,scenario.nodes.find(node=>node.id===id)]));
    const dnsNode=[...nodes.values()].find(({records})=>records),dnsState=dnsNode?lab.devices[dnsNode.id]:{records:[]};
    const iconOf=({kind,icon})=>icon??({switch:'switch.png',router:'router.png',ap:'access-point.png',server:'server.png'}[kind]??'pc.png');
    const content=$('building-content');
    const services=[['app-menu-dns','DNS','app-service-dialog',true]],pcServices=[['app-open-browser','Browser','app-service-dialog']];
    const nodeButton=({id,name,kind,...node})=>`<button type="button" class="routing-node routing-local-node${RZRete.isHost({kind})?'':' is-device'}" data-request-node="${id}" aria-pressed="false">
      <span class="routing-router-diagram"><img src="assets/icons/${iconOf({kind,...node})}" width="56" height="56" alt=""></span><span>${name}</span></button>`;
    content.innerHTML=missionLayout({
      header:{eyebrow:'RICHIESTE DELLA CITTÀ · '+scenario.level.toUpperCase(),...scenario.header,title:scenario.title,story:scenario.story,done},
      extraClass:'routing-intervention acl-field-mission request-mission',
      sheet:scenario.sheet.map(([title,rows])=>technicalSheetSection(title,rows).outerHTML).join(''),hint:scenario.hint,
      ticket:`<div class="routing-path request-topology" style="--request-rows:${Math.max(...scenario.columns.map(column=>column.length>1&&column.some(id=>!RZRete.isHost(nodes.get(id)))?column.length+1:column.length))}">
        <svg aria-hidden="true"></svg><ol aria-label="Schema della rete">${scenario.columns.map(column=>`<li>${column.map(id=>nodeButton(nodes.get(id))).join('')}</li>`).join('')}</ol><div class="request-ports"></div></div>
        <p class="packet-translation" role="status"></p><ul id="acl-checklist" class="mission-steps" aria-label="Passaggi dell’intervento"></ul>`,
      terminalTitle:'',
      fields:`<div class="dhcp-centre-config"><div id="acl-device-details" class="fields mission-device-fields"></div>
        <div class="dhcp-centre-tools">${serverServiceMenu(dnsNode?.name??'',[...services,...pcServices])}</div></div>`,
      terminal:missionCli('acl-cli'),footer:'<div id="acl-feedback" class="feedback" role="status"></div>',
      actions:`<button id="acl-tools" type="button" class="secondary">Strumenti</button>
        <button id="acl-verify" type="button" class="primary action-triangle">${done?'Torna in città':'Conferma il collaudo'}</button>`
    })+appServiceDialog(RZAppServices.recordTypes);
    $('mission-phone').onclick=openRequestPhone;
    setupMissionHint();
    const input=$('acl-cli-command'),output=$('acl-cli-output'),prompt=$('acl-cli-prompt'),verify=$('acl-verify'),feedback=$('acl-feedback');
    const sessions=new Map([...nodes.keys()].map(id=>[id,{mode:'user',history:[],lines:[]}]));
    const history=[],remember=setupCommandHistory(input,history);
    const menu=bindServerServiceMenu([['mission-sheet','mission-sheet-content'],['mission-hint','mission-hint-text']]);
    const highlight=requestDiagram(content,scenario,nodes);
    let active=[...nodes.values()].find(({kind})=>kind==='pc'),reached=null;
    const update=()=>{if(!done)save();refresh();};
    const dns={get dns(){return !dnsState.dnsOff;},set dns(on){dnsState.dnsOff=!on;},records:dnsState.records};
    const webSite={http:true,https:false,get files(){
      const [title,text]=reached?.page??scenario.page??[reached?.name??'Server','Pagina informativa del server.'];
      return {'index.html':`<main><h1>${title}</h1><p>${text}</p></main>`};
    }};
    RZAppServices.mount(content,dns,{
      files:{},readonly:done||!dnsNode?.editDns,webReadOnly:true,browserReadOnly:true,autoOpenHome:false,prefillAddress:false,resetBrowserOnOpen:true,target:'',
      menu,save:()=>{if(!done)save();},refresh:()=>refresh(),network:{school:{label:dnsNode?.name??'Server DNS'}},webServer:{label:''},webServices:{},browserDevice:()=>active.name,
      remoteSites:{get:()=>webSite,keys:()=>[]},onDnsChange(){RZRete.changed(lab,scenario);},
      resolveName(name){
        const {address,timeout}=RZRete.lookup(lab,scenario,active.id,name);
        return address?{address}:{address:null,lines:[timeout?'Il server DNS non risponde.':'Il server DNS non conosce '+name+'.']};
      },
      canLoadPage({address,host,protocol,verifyVisit}){
        if(protocol!=='http:')return true;
        const {allowed,translation,target}=RZRete.probe(lab,scenario,active.id,address,'http',host,verifyVisit&&!done);
        reached=target;
        showPacket(allowed?translation:null);
        if(verifyVisit&&!done)update();
        return allowed;
      }
    });
    const showPrompt=()=>{prompt.textContent=RZRete.promptOf(active,sessions.get(active.id));};
    // L’indirizzo cambia quando il pacchetto attraversa il router.
    function showPacket(packet){
      const note=content.querySelector('.packet-translation');
      note.replaceChildren();
      if(packet)note.append(packet.label+' '+packet.before,Object.assign(document.createElement('strong'),{textContent:' → '+packet.after}));
    }
    function showFields(){
      const fields=missionReadOnlyFields(requestFields(lab,scenario,active));
      $('acl-device-details').replaceChildren(...fields);
      if(!active.editable||done)return;
      const [ip,mask,gateway]=fields.map(field=>field.querySelector('input'));
      for(const field of [ip,mask,gateway]){
        Object.assign(field,{readOnly:false,tabIndex:0,inputMode:'decimal',autocomplete:'off'});
        field.parentElement.classList.remove('routing-readonly-field');
        field.onchange=()=>{
          const error=RZRete.setAddress(lab,scenario,active.id,{ip:ip.value.trim(),mask:mask.value.trim(),gateway:gateway.value.trim()});
          if(error)feedback.textContent=error;
          else update();
        };
      }
    }
    function select(node,focus=true){
      active=node;
      menu.close();
      const list=node.kind==='pc'?(node.plain?[]:pcServices):node===dnsNode?services:[];
      menu.selectDevice(list.length?node.name:null,list);
      highlight(node.id);
      const session=sessions.get(node.id);
      history.splice(0,history.length,...session.history);
      remember.reset();
      input.value='';
      output.replaceChildren(...session.lines);
      output.scrollTop=output.scrollHeight;
      showPrompt();
      $('mission-terminal-title').textContent='Terminale / '+node.name;
      showFields();
      if(focus)input.focus({preventScroll:true});
    }
    function refresh(){
      const checks=RZRete.results(lab,scenario),next=checks.find(([ok])=>!ok);
      verify.disabled=!done&&Boolean(next);
      if(!done&&!saved.started&&Object.keys(lab.observed).length){
        saved.started=true;
        save();
      }
      feedback.textContent=done?'Intervento completato.':next?next[2]:'Collaudo riuscito. Conferma per concludere l’intervento.';
      $('acl-checklist').replaceChildren(...checks.map(([ok,label])=>{
        const complete=ok||done,item=Object.assign(document.createElement('li'),{className:complete?'is-complete':''});
        const mark=Object.assign(document.createElement('span'),{className:'mission-step-status',textContent:complete?'✓':''});
        mark.setAttribute('aria-label',complete?'Completato':'Da completare');
        item.append(mark,document.createTextNode(label));
        return item;
      }));
      return !next;
    }
    for(const button of content.querySelectorAll('[data-request-node]'))button.onclick=()=>select(nodes.get(button.dataset.requestNode));
    $('acl-cli-form').onsubmit=async event=>{
      event.preventDefault();
      const command=input.value.trim();
      if(!command||input.readOnly)return;
      input.value='';
      const source=active,session=sessions.get(source.id);
      session.history.push(command);
      remember(command);
      function print(message,className=''){
        const line=Object.assign(document.createElement('p'),{textContent:message,className});
        session.lines.push(line);
        if(active!==source)return;
        output.append(line);
        output.scrollTop=output.scrollHeight;
      }
      print(RZRete.promptOf(source,session)+' '+command,'terminal-command');
      const result=RZRete.execute(lab,scenario,source,session,command,done);
      showPrompt();
      if(result?.destination){
        await runPcPing(result.destination,result.ttl,input,print,result.lost);
        if(!input.isConnected||!$('building-dialog').open)return;
        result.record();
      }else if(result)print(result.message??result,!RZRete.isHost(source)&&/\S {2,}\S/.test(result)?'dhcp-terminal-table':'');
      if(RZRete.isHost(source))showPacket(result?.packet);
      showFields();
      update();
    };
    $('acl-tools').onclick=()=>{
      openCalculator();
      showCalculatorReference(true);
      $('cli-router-tab').click();
    };
    verify.onclick=()=>{
      if(done){closeBuilding();return;}
      if(!refresh())return;
      saved.complete=true;
      save();
      closeBuilding();
      renderShell();
      openRequestPhone();
    };
    select(active,false);
    refresh();
  }
  function renderAcl(index,field=false){renderRouterLab(aclCourse,index,field);}
  function renderNat(index,field=false){renderRouterLab(natCourse,index,field);}
  function renderSecurity(index,field=false){renderRouterLab(securityCourse,index,field);}
  function renderRouterLab(course,index,field=false){
    const {rules,number:chapterNumber}=course;
    const chapter=state[course.key]??={passed:[],labs:[],field:[]};
    const scenarios=field?rules.missions:rules.lessons;
    const pending=chapter.passed.length;
    index??=Math.min(pending,scenarios.length-1);
    const scenario=scenarios[index];
    const records=field?chapter.field:chapter.labs;
    const done=field?course.done(index):chapter.passed.includes(index);
    const saved=records[index]=rules.prepareLab(scenario,records[index],records[index-1],done);
    const lab=done?structuredClone(saved):saved;
    const readOnly=done;
    const server=scenario.devices.find(device=>device.host);
    // Nel torneo il calendario sta su un normale PC della segreteria.
    const serverIsPc=server.icon==='pc.png';
    const pcs=scenario.devices.filter(device=>device!==server);
    const routerName=course.routerName(scenario);
    const router={id:'router',name:course.centralIcon?routerName:'Router '+routerName};
    const iconOf=node=>node===router?course.centralIcon??'router.png':node.icon??(node===server?'server.png':'pc.png');
    const nodes=[...scenario.devices.slice(0,2),router,scenario.devices[2]];
    const content=$('building-content');
    const transfer=RZTransferServices;
    const services=[
      ['server-service-dhcp','DHCP','server-dhcp-dialog',true],
      ['app-menu-dns','DNS','app-service-dialog',true],
      ['app-menu-http','HTTP','app-service-dialog',true],
      ['transfer-open-email','EMAIL','transfer-server',true],
      ['transfer-open-ftp','FTP','transfer-server',true]
    ];
    const pcServices=[
      ['app-open-browser','Browser','app-service-dialog'],
      ['transfer-open-mail','MAIL','transfer-mail'],
      ['transfer-open-text','Editor di testo','transfer-text',undefined,'text']
    ];
    const serviceMenu=serverServiceMenu(server.name,[...services,...pcServices]);
    const serviceDialogs=appServiceDialog(RZAppServices.recordTypes)+serverDhcpDialog(server.name,true)
      +'<div id="acl-transfer-panel"></div>'+transfer.mailDialog()+transfer.textDialog();
    const topology=field?`<div class="routing-path municipal-lan-path acl-topology"><ol aria-label="${course.networkLabels.field}">
      ${nodes.map(node=>`<li><button type="button" class="routing-node routing-local-node" data-acl-node="${node.id}" ${node===router?'aria-expanded="false" aria-controls="acl-router-ports"':'aria-pressed="false"'}>
        <span class="routing-router-diagram"><img src="assets/icons/${iconOf(node)}" width="56" height="56" alt=""></span>
        <span>${node.name}</span>
        ${node===router?`<span id="acl-router-ports" class="routing-router-ports" hidden>${scenario.devices.map(device=>`<span aria-label="${portLabel(device.port)} verso ${device.name}">${portLabel(device.port)}</span>`).join('')}</span>`:''}
      </button></li>`).join('')}
    </ol></div>`:schoolServerTopology({
      devices:nodes.map(node=>({...node,icon:node===router?'router':'device',image:iconOf(node)})),
      group:'acl',label:course.networkLabels.school,active:server.id,portsId:'acl-router-ports',
      ports:scenario.devices.map((node,index)=>[portLabel(node.port),node.name,['top','left','right'][index]])
    });
    const sheet=course.sheet(scenario,server,field&&index===1);
    if(course===aclCourse&&!field&&scenario.repair){
      const section=Object.assign(document.createElement('section'),{className:'technical-sheet-section'});
      const heading=Object.assign(document.createElement('strong'),{textContent:'Regole originali della ACL 110'});
      const rules=Object.assign(document.createElement('ol'),{className:'acl-original-rules'});
      acl.seedRules(scenario).forEach((rule,index)=>{
        const item=Object.assign(document.createElement('li'),{value:(index+1)*10});
        item.append(Object.assign(document.createElement('code'),{textContent:'access-list 110 '+rule}));
        rules.append(item);
      });
      section.append(heading,rules);
      sheet.unshift(section);
    }
    const actions=`<button id="acl-tools" type="button" class="secondary">Strumenti</button>
      <button id="acl-verify" type="button" class="primary action-triangle">${done?'Torna in città':field?'Conferma il collaudo':'Verifica'}</button>`;
    if(field){
      content.innerHTML=missionLayout({
        header:{...course.header,...scenario.header,title:scenario.title,story:scenario.story,done},
        extraClass:'routing-intervention acl-field-mission',
        sheet:sheet.map(section=>section.outerHTML).join(''),
        hint:course.hint(index),
        ticket:topology+(course.packetNote??'')+'<ul id="acl-checklist" class="mission-steps" aria-label="Passaggi dell’intervento"></ul>',
        terminalTitle:'Terminale / '+router.name,
        fields:`<div class="dhcp-centre-config"><div id="acl-device-details" class="fields mission-device-fields"></div>
          <div class="dhcp-centre-tools">${serviceMenu}</div></div>`,
        terminal:missionCli('acl-cli'),
        footer:'<div id="acl-feedback" class="feedback" role="status"></div>',actions
      })+serviceDialogs;
      $('mission-phone').onclick=()=>openPhone();
      setupMissionHint();
    }else{
      content.innerHTML=schoolLayout({chapter:chapterNumber,title:scenario.title,score:pending+' / '+scenarios.length,
        status:done?'SUPERATA ✓':`PROVA ${index+1} / ${scenarios.length}`,
        question:done?schoolReviewInstruction:scenario.question,
        tip:course.tip,
        practiceContent:`<div class="routing-school-practice">
          <div class="routing-sheet-anchor dhcp-practice-tools">
            <button id="open-routing-sheet" class="text-button" type="button" aria-controls="routing-sheet" aria-expanded="false">Scheda tecnica</button>
            ${serviceMenu}
            <div id="routing-sheet" role="region" aria-labelledby="open-routing-sheet" hidden></div>
          </div>
          ${topology}${course.packetNote??''}
          ${schoolLabTerminal('acl-cli')}
        </div><footer class="practice-footer"><div id="acl-feedback" class="feedback" role="status"></div>
          <div class="practice-actions routing-actions">${actions}</div></footer>`
      })+serviceDialogs;
      const nav=content.querySelector('.course-nav');
      addSchoolChapterNavigation(nav,chapterNumber);
      scenarios.forEach((lesson,number)=>{
        const passed=chapter.passed.includes(number);
        const button=makeButton('',()=>renderRouterLab(course,number),'course-button'+(index===number?' active':''));
        button.disabled=number>pending&&!passed;
        button.classList.toggle('locked',button.disabled);
        if(index===number)button.setAttribute('aria-current','step');
        button.append(
          Object.assign(document.createElement('span'),{textContent:passed?'✓':String(number+1).padStart(2,'0')}),
          Object.assign(document.createElement('span'),{textContent:lesson.title})
        );
        nav.append(button);
      });
      bindSchoolConcepts(scenario.concepts,scenario.examples);
      bindSchoolViews();
      $('practice-question').setAttribute('aria-live','polite');
      $('routing-sheet').replaceChildren(...sheet);
      bindSchoolSheet();
    }
    const input=$('acl-cli-command'),output=$('acl-cli-output'),prompt=$('acl-cli-prompt'),verify=$('acl-verify');
    const sessions=new Map(nodes.map(node=>[node.id,{mode:'user',history:[],lines:[]}]));
    rules.openSession?.(lab,sessions.get(router.id));
    const history=[],remember=setupCommandHistory(input,history);
    let active=field?router:server;
    const menu=bindServerServiceMenu(field?[['mission-sheet','mission-sheet-content'],['mission-hint','mission-hint-text']]
      :[['open-routing-sheet','routing-sheet']]);
    bindServerDhcp({lab:{serverDhcp:{enabled:true,pools:[]}},serverReadOnly:true,menu,
      notice:'I dispositivi di questa attività usano indirizzi statici.'});
    const serviceState=transfer.createCourse();
    const publicAddress=course.dnsAddress(scenario,server);
    const dns=serviceState.dns;
    dns.dns=true;
    dns.records=[server.host,'smtp.'+server.host,'pop3.'+server.host].map(name=>({name,type:'A',value:publicAddress}));
    const mailService=serviceState.mail[0];
    Object.assign(mailService,{smtp:true,pop3:true,domain:server.host});
    serviceState.ftp.enabled=true;
    serviceState.ftp.files={'avvisi.txt':'Avvisi di '+server.name+'.'};
    const [pageTitle,pageText]=scenario.page??[server.name,'Pagina informativa del server.'];
    const files={'index.html':`<main><h1>${pageTitle}</h1><p>${pageText}</p></main>`};
    const changed=()=>{if(!done)save();refresh();};
    RZAppServices.mount(content,dns,{
      files,readonly:true,webReadOnly:true,browserReadOnly:true,autoOpenHome:false,prefillAddress:false,resetBrowserOnOpen:true,target:server.host,
      menu,save,refresh,network:{school:{ip:server.ip,label:server.name}},
      webServer:{ip:server.ip,label:server.name},webServices:{http:true,https:false},
      browserDevice:()=>active.name,
      remoteSites:new Map([[publicAddress,{files,http:true,https:false}]]),
      canLoadPage({address,protocol,verifyVisit}){
        if(protocol!=='http:')return true;
        const {allowed,packet}=course.openPage(lab,scenario,active,server,address,verifyVisit&&!done);
        if(verifyVisit&&!done)changed();
        if(verifyVisit)showPacket(allowed&&packet);
        return allowed;
      }
    });
    const endpoints={incoming:'pop3.'+server.host,outgoing:'smtp.'+server.host};
    const resolve=name=>RZAppServices.resolveRecords(dns.records,name);
    const devices=pcs.map(device=>({...device,user:device.id}));
    const openMail=transfer.mountMail(content,mailService,{endpoints,readonly:true,resolve,changed,trigger:menu.trigger,devices});
    const openText=transfer.mountTextEditor(content,serviceState.ftp,{readonly:true,changed,trigger:menu.trigger,devices});
    for(const [id,open] of [['transfer-open-mail',openMail],['transfer-open-text',openText]]){
      $(id).onclick=()=>{menu.close();open(pcs.indexOf(active));};
    }
    function openTransferService(ftp){
      menu.close();
      const panel=$('acl-transfer-panel');
      panel.innerHTML=transfer.serverDialog(ftp);
      transfer.mountServer(panel,ftp?serviceState.ftp:mailService,{
        ftp,readonly:true,changed,trigger:menu.trigger,server:server.name
      })();
    }
    $('transfer-open-email').onclick=()=>openTransferService(false);
    $('transfer-open-ftp').onclick=()=>openTransferService(true);
    function promptText(){
      const asked=rules.sessionPrompt?.(sessions.get(active.id),routerName);
      return asked?asked:active===router?(rules.routerPrompt??acl.routerPrompt)(sessions.get(active.id),routerName):active===server&&!serverIsPc?'Server>':'C:\\>';
    }
    // Le password non si leggono né nel campo né nella cronologia.
    const hidden=()=>Boolean(rules.hidesInput?.(sessions.get(active.id)));
    function showPrompt(){
      prompt.textContent=promptText();
      input.placeholder=/^(?:Username|Password|How many)/.test(prompt.textContent)?'':'Digita un comando';
      input.classList.toggle('is-password',hidden());
    }
    function select(node,focus=true){
      active=node;
      menu.close();
      menu.selectDevice(node===router?null:node.name,node===server&&!serverIsPc?services:pcServices);
      for(const button of content.querySelectorAll('[data-acl-node]')){
        const selected=button.dataset.aclNode===node.id;
        if(button.hasAttribute('aria-expanded'))setDevicePortsOpen(button,selected);
        else button.setAttribute('aria-pressed',String(selected));
      }
      const session=sessions.get(node.id);
      history.splice(0,history.length,...session.history);
      remember.reset();
      input.value='';
      output.replaceChildren(...session.lines);
      output.scrollTop=output.scrollHeight;
      showPrompt();
      if(field){
        $('mission-terminal-title').textContent='Terminale / '+node.name;
        showFields();
      }
      if(focus)input.focus({preventScroll:true});
    }
    function showFields(){
      const node=active;
      const rows=course.fieldRows?course.fieldRows(lab,scenario,node,node===router):node===router
        ?scenario.devices.map(device=>[portStatusLabel(course.addressLabel(device),portLabel(device.port)),course.routerIp(device)+'/24'])
        :[[course.addressLabel(node),node.ip],['Subnet mask','255.255.255.0'],['Gateway',node.gateway]];
      $('acl-device-details').replaceChildren(...missionReadOnlyFields(rows));
    }
    // L’indirizzo cambia quando il pacchetto attraversa il router.
    function showPacket(packet){
      const note=content.querySelector('.packet-translation');
      if(!note)return;
      note.replaceChildren();
      if(packet)note.append(packet.label+' '+packet.before,
        Object.assign(document.createElement('strong'),{textContent:' → '+packet.after}));
    }
    function refresh(){
      const checks=rules.results(lab,scenario);
      const next=checks.findIndex(([ok])=>!ok);
      verify.disabled=!done&&next>=0;
      if(field){
        if(!done&&!saved.started&&checks.some(([passed])=>passed)){
          saved.started=true;
          save();
        }
        $('acl-feedback').textContent=done?'Intervento completato.'
          :next<0?'Collaudo riuscito. Conferma per concludere l’intervento.':(checks[next][2]??checks[next][1]);
      }else{
        const question=done?schoolReviewInstruction:next<0?'Configurazione verificata. Premi «Verifica» per proseguire.'
          :next===0?scenario.question:(checks[next][2]??checks[next][1]);
        const instruction=$('practice-question');
        if(instruction.textContent!==question){
          instruction.textContent=question;
          output.scrollTop=output.scrollHeight;
        }
        $('acl-feedback').textContent=done?schoolPassedMessage
          :next<0?'Obiettivo raggiunto':`Passaggio ${next+1} di ${checks.length}`;
      }
      if(field)$('acl-checklist').replaceChildren(...checks.map(([ok,label])=>{
        const item=Object.assign(document.createElement('li'),{className:ok||done?'is-complete':''});
        const mark=Object.assign(document.createElement('span'),{className:'mission-step-status',textContent:ok||done?'✓':''});
        mark.setAttribute('aria-label',ok||done?'Completato':'Da completare');
        item.append(mark,document.createTextNode(label));
        return item;
      }));
      return next===-1;
    }
    for(const node of nodes){
      const button=content.querySelector(`[data-acl-node="${node.id}"]`);
      if(node===router&&!field)bindSchoolCentralDevice(button,router,()=>active,select);
      else button.onclick=()=>select(node);
      if(field)bindFieldPortHover(button);
    }
    $('acl-cli-form').onsubmit=async event=>{
      event.preventDefault();
      const command=input.value.trim();
      if(!command||input.readOnly)return;
      input.value='';
      const source=active;
      const session=sessions.get(source.id);
      const secret=hidden();
      if(!secret){
        session.history.push(command);
        remember(command);
      }
      function print(message,className=''){
        const line=Object.assign(document.createElement('p'),{textContent:message,className});
        session.lines.push(line);
        if(active===source){
          output.append(line);
          output.scrollTop=output.scrollHeight;
        }
      }
      print(promptText()+(secret?'':' '+command),'terminal-command');
      const result=source===router?rules.runRouter(lab,scenario,session,command,readOnly)
        :source===server&&!serverIsPc&&course.serverHint&&!/^ipconfig(?:\s+\/all)?$/i.test(command)?course.serverHint:rules.runPc(lab,scenario,source,command,session,readOnly);
      showPrompt();
      if(result?.destination){
        await runPcPing(result.destination,result.ttl,input,print,result.lost);
        if(!input.isConnected||!$('building-dialog').open)return;
        result.record();
      }else if(result)print(result.message??result,/^(?:Pro|Interface|IPv6 Address|Frequency|802\.11 Client) /.test(result)?'dhcp-terminal-table':'');
      if(source!==router)showPacket(result?.packet);
      // Gli indirizzi automatici e lo stato delle porte cambiano con i comandi.
      if(field&&course.fieldRows)showFields();
      if(!done)save();
      refresh();
    };
    $('acl-tools').onclick=()=>{
      openCalculator();
      showCalculatorReference(true);
      $(course.tab).click();
    };
    verify.onclick=()=>{
      if(done){closeBuilding();return;}
      if(!refresh())return;
      if(field){
        saved.complete=true;
        if(scenarios.every((_,number)=>course.done(number)))saved.medalPending=true;
      }else{
        chapter.passed.push(index);
        if(course.trained())course.onTrained?.(chapter);
      }
      save();
      if(field||course.trained()){
        closeBuilding();
        renderShell();
        if(saved.medalPending)course.complete();
        else scheduleAppBriefing();
      }else{
        renderShell();
        renderRouterLab(course);
        $('show-practice').click();
      }
    };
    select(active,false);
    refresh();
  }
  function showAclCompletion(){
    const field=state.acl.field[1];
    $('phone-dialog').addEventListener('close',()=>{
      if(state.acl?.field[1]!==field||!field.medalPending)return;
      celebrateMedal('acl',()=>{
        if(state.acl?.field[1]!==field)return;
        delete field.medalPending;
        save();
        renderShell();
        scheduleAppBriefing();
      });
    },{once:true});
    openPhone(acl.completion,{withHistory:true});
  }
  function showNatCompletion(){
    const field=state.nat.field[0];
    $('phone-dialog').addEventListener('close',()=>{
      if(state.nat?.field[0]!==field||!field.medalPending)return;
      celebrateMedal('nat',()=>{
        if(state.nat?.field[0]!==field)return;
        delete field.medalPending;
        save();
        renderShell();
        scheduleAppBriefing();
      });
    },{once:true});
    openPhone(nat.completion,{withHistory:true});
  }
  function showChapterCompletion({key,rules,medal,medalField}){
    const field=medalField();
    $('phone-dialog').addEventListener('close',()=>{
      if(!field||medalField()!==field)return;
      celebrateMedal(medal,()=>{
        if(medalField()!==field)return;
        delete field.medalPending;
        save();
        renderShell();
        scheduleAppBriefing();
      });
    },{once:true});
    openPhone(rules.completion,{withHistory:true});
  }
  function showSecurityCompletion(){
    const last=security.missions.length-1;
    const field=state.security.field[last];
    $('phone-dialog').addEventListener('close',()=>{
      if(state.security?.field[last]!==field||!field.medalPending)return;
      celebrateMedal('sicurezza',()=>{
        if(state.security?.field[last]!==field)return;
        delete field.medalPending;
        save();
        renderShell();
        scheduleAppBriefing();
      });
    },{once:true});
    openPhone(security.completion,{withHistory:true});
  }

  function renderTransferSchool(index){
    const transfer=RZTransferServices;
    const course=state.transferSchool??=transfer.createCourse();
    const firstPending=transfer.lessons.findIndex((_,i)=>!course.passed.includes(i));
    index??=firstPending<0?transfer.lessons.length-1:firstPending;
    const lesson=transfer.lessons[index];
    const done=course.passed.includes(index);
    const ftp=index>=2;
    const ftpClient=index===3;
    const lab=done?structuredClone(course):course;
    const mail=ftp?null:lab.mail[index]??=transfer.nextMail(lab.mail[0]);
    const emailService=mail??lab.mail[1]??lab.mail[0];
    const emailEnabled=()=>emailService.smtp&&emailService.pop3;
    const dhcp=RZAppServices.preconfiguredDhcp;
    const appSchool=state.appSchool??{labs:[]};
    const webServices=appSchool.labs[RZAppServices.httpLesson]??{http:true,https:false};
    const webFiles=RZAppServices.courseFiles(appSchool);
    const serverName='Server Galilei';
    const services=[
      ['server-service-dhcp','DHCP','server-dhcp-dialog',dhcp.serverDhcp.enabled],
      ['app-menu-dns','DNS','app-service-dialog',lab.dns.dns],
      ['app-menu-http','HTTP','app-service-dialog',webServices.http],
      ['transfer-open-email','EMAIL','transfer-server',emailEnabled()],
      ['transfer-open-ftp','FTP','transfer-server',lab.ftp.enabled]
    ];
    const pcServices=[
      ['app-open-browser','Browser','app-service-dialog'],
      ['transfer-open-mail','MAIL','transfer-mail'],
      ['transfer-open-text','Editor di testo','transfer-text',undefined,'text']
    ];
    const switchPorts=[['Fa0/1',transfer.pcs[0].name,'top'],['Fa0/2',transfer.pcs[1].name,'left'],['Fa0/3',serverName,'right']];
    const content=$('building-content');
    content.innerHTML=schoolLayout({
      chapter:6,title:lesson.title,tip:lesson.tip,score:course.passed.length+' / '+transfer.lessons.length,
      status:done?'SUPERATA ✓':`PROVA ${index+1} / ${transfer.lessons.length}`,
      question:lesson.tasks[0],
      practiceContent:`<div class="routing-school-practice">
        <div class="routing-sheet-anchor dhcp-practice-tools">
          <button id="open-routing-sheet" class="text-button" type="button" aria-expanded="false" aria-controls="routing-sheet">Scheda tecnica</button>
          ${serverServiceMenu(serverName,[...services,...pcServices])}
          <div id="routing-sheet" role="region" aria-labelledby="open-routing-sheet" hidden></div>
        </div>
        ${schoolServerTopology({
          devices:[...transfer.pcs.map(({name},id)=>({id,name,icon:'pc'})),
            {id:'switch',name:'SW Galilei',icon:'switch'},{id:'server',name:serverName,icon:'server'}],
          group:'transfer',label:'Due PC e il server collegati allo switch del Galilei',active:'server',
          portsId:'transfer-switch-ports',ports:switchPorts
        })}
        ${schoolLabTerminal('transfer-cli')}
      </div>
      <footer class="practice-footer"><div id="transfer-feedback" class="feedback" role="status"></div>
        <div class="practice-actions routing-actions">
          <button id="transfer-tools" class="secondary" type="button">Strumenti</button>
          <button id="transfer-verify" class="primary action-triangle" type="button">Verifica</button>
        </div>
      </footer>`
    })+appServiceDialog(RZAppServices.recordTypes)+serverDhcpDialog(serverName,true)
      +`<div id="transfer-server-panel">${transfer.serverDialog(ftp)}</div>`+transfer.mailDialog()+transfer.textDialog();

    const nav=content.querySelector('.course-nav');
    addSchoolChapterNavigation(nav,6);
    transfer.lessons.forEach((item,i)=>{
      const passed=course.passed.includes(i);
      const button=makeButton('',()=>renderTransferSchool(i),'course-button'+(i===index?' active':''));
      button.append(Object.assign(document.createElement('span'),{textContent:passed?'✓':String(i+1).padStart(2,'0')}),
        Object.assign(document.createElement('span'),{textContent:item.title}));
      button.disabled=firstPending>=0&&i>firstPending&&!passed;
      button.classList.toggle('locked',button.disabled);
      if(i===index)button.setAttribute('aria-current','step');
      nav.append(button);
    });
    const sheet=$('routing-sheet');
    sheet.append(technicalSheetSection('Rete del Galilei',[
      ['IPv4 del server',transfer.ip],...transfer.pcs.map(({name,ip})=>[name,ip]),['Subnet mask','255.255.255.0']
    ]));
    sheet.append(ftp?technicalSheetSection('Account e file FTP',[
      ['segreteria','Elenco e lettura'],['laboratorio','Tutti i cinque permessi'],
      ...(ftpClient?[['Sul server','avvisi.txt'],['Da creare sul PC Laboratorio','consegna.txt']]:[]),
      ['Password','A scelta. Per accedere usa la password impostata sul server.']
    ]):technicalSheetSection('Posta del Galilei',[
      ['Dominio',transfer.domain],...(index===1?[
        ['Server in entrata (POP3)',transfer.mailEndpoints(index).incoming],
        ['Server in uscita (SMTP)',transfer.mailEndpoints(index).outgoing]
      ]:[]),
      ...transfer.pcs.map(({name,user})=>[name,`${user}@${transfer.domain} · utente ${user}`]),
      ['Password','A scelta. Usa la stessa sul server e nel client della relativa casella.']
    ]));
    if(index===1)sheet.append(technicalSheetSection('Record DNS',transfer.mailDnsRecords.map(({name,type,value})=>[
      type+' · '+name,value
    ])));
    bindSchoolViews();
    bindSchoolSheet();
    bindSchoolConcepts(lesson.concepts,lesson.examples);
    const menu=bindServerServiceMenu([['open-routing-sheet','routing-sheet']]);
    bindServerDhcp({lab:dhcp,serverReadOnly:true,menu,notice:'DHCP già configurato. I PC della prova usano indirizzi statici.'});

    const resolve=name=>lab.dns.dns?RZAppServices.resolveRecords(lab.dns.records,name):null;
    const verify=$('transfer-verify');
    function refresh(){
      const issues=transfer.stepIssues(lab,index,resolve);
      const next=issues.findIndex(Boolean);
      verify.disabled=!done&&next>=0;
      verify.textContent=done?(transferSchoolTrained()?'Vai alla mappa':'Torna in città'):'Verifica';
      $('practice-question').textContent=done?schoolReviewInstruction
        :next<0?'Obiettivo raggiunto. Premi Verifica per proseguire.':lesson.tasks[next];
      $('transfer-feedback').textContent=done?schoolPassedMessage:next<0?'Configurazione verificata':`Passaggio ${next+1} di ${lesson.tasks.length} · ${issues[next]}`;
      $('transfer-open-email').querySelector('.mission-port-state').textContent=emailEnabled()?'ON':'OFF';
      $('transfer-open-ftp').querySelector('.mission-port-state').textContent=lab.ftp.enabled?'ON':'OFF';
    }
    function changed(){
      if(!done)save();
      refresh();
    }
    const input=$('transfer-cli-command'),output=$('transfer-cli-output'),prompt=$('transfer-cli-prompt');
    const nodes=[...content.querySelectorAll('[data-transfer-node]')];
    const terminals=Object.fromEntries(nodes.map(node=>[node.dataset.transferNode,{lines:[],history:[],ftp:{mode:'idle',readonly:done}}]));
    const switchSession={hostname:'SW-GALILEI',ports:switchPorts};
    const history=[],remember=setupCommandHistory(input,history);
    let device='server';
    const runAppCommand=RZAppServices.mount(content,lab.dns,{
      files:webFiles,webServices,webReadOnly:true,readonly:done||ftp,editableZones:index===1?undefined:[],
      target:transfer.ip,autoOpenHome:true,browserReadOnly:true,browserDevice:()=>transfer.pcs[Number(device)]?.name,
      menu,save,refresh
    });
    const openMail=transfer.mountMail(content,emailService,{
      endpoints:transfer.mailEndpoints(index),readonly:done||ftp,resolve,changed,trigger:menu.trigger
    });
    $('transfer-open-mail').onclick=()=>{
      menu.close();
      openMail(Number(device));
    };
    const openText=transfer.mountTextEditor(content,lab.ftp,{trigger:menu.trigger,readonly:done,changed});
    $('transfer-open-text').onclick=()=>{
      menu.close();
      openText(Number(device));
    };
    const serverPanel=$('transfer-server-panel');
    function openTransferService(showFtp){
      menu.close();
      serverPanel.innerHTML=transfer.serverDialog(showFtp);
      const open=transfer.mountServer(serverPanel,showFtp?lab.ftp:emailService,{
        ftp:showFtp,readonly:done||(!showFtp&&ftp),
        serviceReadOnly:showFtp?(done||index!==2):(done||ftp),trigger:menu.trigger,changed(){
          if(showFtp){
            for(const terminal of Object.values(terminals))transfer.resetFtpSession(terminal.ftp);
            updatePrompt();
          }
          changed();
        }
      });
      open();
    }
    $('transfer-open-email').onclick=()=>openTransferService(false);
    $('transfer-open-ftp').onclick=()=>openTransferService(true);
    function updatePrompt(){
      const terminal=terminals[device];
      const isPc=device==='0'||device==='1';
      prompt.textContent=device==='switch'?switchPrompt(switchSession):device==='server'?'Server Galilei>':transfer.ftpPrompt(terminal.ftp);
      input.type=ftpClient&&isPc&&terminal.ftp.mode==='password'?'password':'text';
    }
    function selectDevice(next,focus=true){
      if(device!==next){
        menu.close();
        device=next;
        input.value='';
        history.splice(0,history.length,...terminals[device].history);
        remember.reset();
        output.replaceChildren(...terminals[device].lines);
        output.scrollTop=output.scrollHeight;
      }
      for(const node of nodes){
        const selected=node.dataset.transferNode===device;
        if(node.hasAttribute('aria-controls'))setDevicePortsOpen(node,selected);
        else node.setAttribute('aria-pressed',String(selected));
      }
      const pc=transfer.pcs[Number(device)];
      menu.selectDevice(device==='server'?serverName:pc?.name,device==='server'?services:pcServices);
      updatePrompt();
      if(focus)input.focus({preventScroll:true});
    }
    for(const node of nodes){
      const id=node.dataset.transferNode;
      if(id==='switch')bindSchoolCentralDevice(node,id,()=>device,selectDevice);
      else node.onclick=()=>selectDevice(id);
    }
    function print(message,isCommand=false){
      if(!message)return;
      const line=Object.assign(document.createElement('p'),{textContent:message,className:isCommand?'terminal-command':''});
      terminals[device].lines.push(line);
      output.append(line);
      output.scrollTop=output.scrollHeight;
    }
    $('transfer-cli-form').onsubmit=event=>{
      event.preventDefault();
      const session=terminals[device];
      const secret=input.type==='password';
      const command=secret?input.value:input.value.trim();
      if(!command)return;
      input.value='';
      if(!secret){
        remember(command);
        session.history.push(command);
        print(prompt.textContent+' '+command,true);
      }
      if(device==='switch')print(switchCli(switchSession,command));
      else if(ftpClient&&device!=='server'&&(session.ftp.mode!=='idle'||/^(?:ftp|dir|type)(?:\s|$)/i.test(command))){
        print(transfer.ftpCommand(lab.ftp,session.ftp,Number(device),command,resolve));
        changed();
      }else{
        const endpoint={ip:device==='server'?transfer.ip:transfer.pcs[Number(device)].ip,mask:'255.255.255.0',dns:transfer.ip};
        const reply=runAppCommand(device==='server'?'server':'pc',command,endpoint);
        if(reply.clear){session.lines=[];output.replaceChildren();}
        else print(reply.message??(reply.destination?(reply.ttl?'Risposta da ':'Richiesta scaduta verso ')+reply.destination:''));
      }
      updatePrompt();
    };
    $('transfer-tools').onclick=()=>openCalculator();
    verify.onclick=()=>{
      if(done){closeBuilding();return;}
      if(transfer.stepIssues(lab,index,resolve).some(Boolean))return;
      course.passed.push(index);
      if(index===0)course.mail[1]=transfer.nextMail(course.mail[0]);
      save();
      renderShell();
      renderTransferSchool(transferSchoolTrained()?index:undefined);
      $('show-practice').click();
      if(transferSchoolTrained())$('transfer-verify').focus();
    };
    selectDevice('server',false);
    refresh();
  }
  function renderTransferField(index){
    const transfer=RZTransferServices;
    const mission=transfer.fieldMissions[index];
    const fields=state.transferField??=[];
    const saved=fields[index];
    if(!saved?.mail||!saved?.ftp||!saved?.dns)fields[index]={...transfer.createFieldMission(index),...saved};
    const field=fields[index];
    const done=Boolean(field.complete);
    const lab=done?structuredClone(field):field;
    const mail=index===0;
    const {server,ip,pcs}=mission;
    const endpoints=transfer.fieldMailEndpoints(index);
    const files=transfer.fieldFtpFiles;
    const dhcp={serverDhcp:{enabled:true,pools:[{
      name:mail?'LAN-CENTRO-SPORTIVO':'LAN-PROTEZIONE-CIVILE',firstIp:ip.slice(0,ip.lastIndexOf('.')+1)+'100',
      mask:'255.255.255.0',gateway:'0.0.0.0',dns:ip,maxClients:20
    }]}};
    const webServices={http:true,https:true};
    const webTitle=mail?'Centro sportivo di Borgo Est':'Protezione civile di Valle Nord';
    const webFiles={'index.html':`<!doctype html><html lang="it"><title>${webTitle}</title><h1>${webTitle}</h1><p>Portale della rete locale.</p></html>`};
    const serverServices=[
      ['server-service-dhcp','DHCP','server-dhcp-dialog',dhcp.serverDhcp.enabled],
      ['app-menu-dns','DNS','app-service-dialog',lab.dns.dns],
      ['app-menu-http','HTTP','app-service-dialog',webServices.http],
      ['field-open-email','EMAIL','transfer-server',lab.mail.smtp&&lab.mail.pop3],
      ['field-open-ftp','FTP','transfer-server',lab.ftp.enabled]
    ];
    const pcServices=[
      ['app-open-browser','Browser','app-service-dialog'],
      ['field-open-mail','MAIL','transfer-mail'],
      ['field-open-text','Editor di testo','transfer-text',undefined,'text']
    ];
    const nodes=[
      ...pcs.map((pc,number)=>({...pc,id:String(number),icon:'pc'})),
      {id:'switch',name:mail?'SW Centro sportivo':'SW Protezione civile',icon:'switch'},
      {id:'server',name:server,ip,icon:'server'}
    ];
    const switchPorts=nodes.filter(({id})=>id!=='switch').map(({name},i)=>['Fa0/'+(i+1),name]);
    const switchSession={hostname:mail?'SW-SPORT':'SW-PROT',ports:switchPorts};
    const topology=`<div class="routing-path municipal-lan-path transfer-field-topology">
      <ol aria-label="Apparati dell’intervento">
        ${nodes.map(({id,name,icon})=>`<li><button type="button" class="routing-node routing-local-node" data-transfer-node="${id}"
          ${id==='switch'?'aria-expanded="false" aria-controls="field-switch-ports"':'aria-pressed="false"'}>
          <span class="routing-router-diagram"><img src="assets/icons/${icon}.png" width="56" height="56" alt=""></span><span>${name}</span>
          ${id==='switch'?`<span id="field-switch-ports" class="routing-router-ports" hidden>${switchPorts.map(([port,peer])=>`<span aria-label="${port} verso ${peer}">${port}</span>`).join('')}</span>`:''}
        </button></li>`).join('')}
      </ol>
    </div>`;
    function ftpAccessSection(){
      const section=technicalSheetSection('Accesso FTP',[
        ...pcs.map(({user})=>{
          const account=lab.ftp.users[user];
          return [user,account?`Password ${account.password} · ${transfer.ftpPermissionSummary(account)}`:'Utente assente'];
        }),
        ['Piano attuale',files.initial],['Nome provvisorio',files.draft],['Piano pubblicato',files.published]
      ]);
      section.id='field-ftp-access';
      return section;
    }
    const sheet=[
      technicalSheetSection('Dispositivi',[[server,ip],...pcs.map(pc=>[pc.name,pc.ip]),['Subnet mask','255.255.255.0']]),
      mail?technicalSheetSection('Posta del Municipio',[
        ['Dominio di posta',mission.domain],['POP3',endpoints.incoming],['SMTP',endpoints.outgoing],
        ['Da creare',pcs[0].user+'@'+mission.domain],['Password della nuova casella','A scelta'],
        ['Casella del Municipio',pcs[1].user+'@'+mission.domain]
      ]):ftpAccessSection(),
      ...(mail?[technicalSheetSection('Archivio FTP',[['Account di sola lettura','archivio'],['Password di prova','archivio-sport']])]:[])
    ].map(section=>section.outerHTML).join('');
    const hint=mail
      ?`<p>Dal <strong>PC Centro sportivo</strong> esegui <code>nslookup ${endpoints.incoming}</code> e <code>nslookup ${endpoints.outgoing}</code>. Sul server apri <strong>Servizi → DNS</strong> e correggi il CNAME di SMTP usando il dominio comunale indicato nella scheda tecnica.</p>
         <p>Apri <strong>Servizi → EMAIL</strong> sul server e crea la nuova casella. Configura <strong>MAIL</strong> sul PC Centro sportivo con la stessa password e i due nomi DNS. Invia l’avviso, ricevilo sul PC Municipio e usa <strong>Rispondi</strong> dopo averlo selezionato. Torna al PC Centro sportivo e ricevi la risposta.</p>`
      :`<p>Usa l’indirizzo del server e le credenziali della <strong>Scheda tecnica</strong>. Dal PC Segreteria puoi consultare l’elenco dei file. Scarica il piano attuale e prova a ricaricarlo con lo stesso account.</p>
         <p>Sul PC Responsabile apri <strong>Servizi → Editor di testo</strong> e scegli <strong>Nuovo file</strong>. Inserisci <strong>${files.draft}</strong> in <strong>Nome del file</strong>, scrivi i nuovi turni in <strong>Testo</strong> e premi <strong>Salva file</strong>.</p>
         <p>Chiudi l’editor e torna al terminale del PC Responsabile. Collegati al server FTP, carica la bozza e rinominala dallo stesso terminale. Torna poi al PC Segreteria per scaricare il piano aggiornato. In <strong>Strumenti → Comandi CLI</strong> trovi la sintassi.</p>`;
    const content=$('building-content');
    content.innerHTML=missionLayout({
      header:{eyebrow:mail?'GIORNO 07 · CENTRO SPORTIVO':'GIORNO 07 · PROTEZIONE CIVILE',title:mission.title,story:mission.story,
        reference:'CAPITOLO 06 · POSTA E FTP',done,doneLabel:mail?'AVVISO CONFERMATO':'PIANO PUBBLICATO'},
      extraClass:'routing-intervention transfer-field-mission',sheet,hint,terminalTitle:'Terminale / '+pcs[0].name,
      ticket:topology+'<ul id="transfer-field-checks" class="mission-steps" aria-label="Passaggi dell’intervento"></ul>',
      fields:`<div class="dhcp-centre-config">
        <div id="transfer-field-details" class="fields mission-device-fields"></div>
        <div class="dhcp-centre-tools">${serverServiceMenu(server,[...serverServices,...pcServices])}</div>
      </div>`,
      terminal:missionCli('transfer-field'),
      footer:'<div id="transfer-field-feedback" class="feedback" role="status"></div>',
      actions:`<button id="transfer-field-tools" type="button" class="secondary">Strumenti</button>
        <button id="transfer-field-finish" type="button" class="primary action-triangle">${done?'Torna in città':'Conferma il collaudo'}</button>`
    })+appServiceDialog(RZAppServices.recordTypes)+serverDhcpDialog(server,true)
      +`<div id="field-server-panel">${transfer.serverDialog(!mail)}</div>`+transfer.mailDialog()+transfer.textDialog();
    $('mission-phone').onclick=()=>openPhone();
    setupMissionHint();
    const menu=bindServerServiceMenu([['mission-sheet','mission-sheet-content'],['mission-hint','mission-hint-text']]);
    const input=$('transfer-field-command'),output=$('transfer-field-output'),prompt=$('transfer-field-prompt');
    const finish=$('transfer-field-finish');
    const sessions=new Map(nodes.map(node=>[node.id,{node,history:[],lines:[],ftp:{mode:'idle'}}]));
    const history=[],remember=setupCommandHistory(input,history);
    let active=sessions.get('0');
    const resolve=name=>lab.dns?.dns?RZAppServices.resolveRecords(lab.dns.records,name):null;
    function refresh(){
      const steps=transfer.fieldSteps(lab,index,resolve);
      const pending=steps.find(([ok])=>!ok);
      finish.disabled=!done&&Boolean(pending);
      $('transfer-field-feedback').textContent=done?'Intervento completato.'
        :pending?pending[1]:'Collaudo riuscito. Conferma per concludere l’intervento.';
      $('transfer-field-checks').replaceChildren(...steps.map(([ok,label])=>{
        ok=done||ok;
        const item=Object.assign(document.createElement('li'),{className:ok?'is-complete':''});
        const mark=Object.assign(document.createElement('span'),{className:'mission-step-status',textContent:ok?'✓':''});
        mark.setAttribute('aria-label',ok?'Completato':'Da completare');
        item.append(mark,document.createTextNode(label));
        return item;
      }));
      $('field-open-email').querySelector('.mission-port-state').textContent=lab.mail.smtp&&lab.mail.pop3?'ON':'OFF';
    }
    function changed(){
      if(!done)save();
      refresh();
    }
    bindServerDhcp({lab:dhcp,serverReadOnly:true,menu,notice:'Pool attivo. Gli apparati dell’intervento usano indirizzi statici.'});
    const serverPanel=$('field-server-panel');
    function openTransferService(ftp){
      menu.close();
      serverPanel.innerHTML=transfer.serverDialog(ftp);
      const open=transfer.mountServer(serverPanel,ftp?lab.ftp:lab.mail,{
        ftp,readonly:!ftp&&(done||!mail),serviceReadOnly:ftp||done||!mail,trigger:menu.trigger,server,
        changed(){
          if(ftp){
            if(!mail)$('field-ftp-access').replaceWith(ftpAccessSection());
            for(const session of sessions.values())transfer.resetFtpSession(session.ftp);
            if(done){
              field.ftp.users=structuredClone(lab.ftp.users);
              save();
            }
            updatePrompt();
          }
          changed();
        }
      });
      open();
    }
    $('field-open-email').onclick=()=>openTransferService(false);
    $('field-open-ftp').onclick=()=>openTransferService(true);
    const runAppCommand=RZAppServices.mount(content,lab.dns,{
      files:webFiles,readonly:done||!mail,target:mission.domain,menu,save,refresh,
      network:{school:{ip,label:mail?'DNS del Municipio':'DNS della Protezione civile'}},
      webServer:{ip,label:server},webServices,webReadOnly:true,browserReadOnly:true,autoOpenHome:true,
      browserDevice:()=>active.node.name
    });
    const openMail=transfer.mountMail(content,lab.mail,{
      endpoints,readonly:done,resolve,changed,trigger:menu.trigger,devices:pcs,
      onReceive:mail?(pc,messages)=>transfer.observeFieldMail(lab,pc,messages):undefined
    });
    $('field-open-mail').onclick=()=>{menu.close();openMail(Number(active.node.id));};
    const openText=transfer.mountTextEditor(content,lab.ftp,{
      devices:pcs,trigger:menu.trigger,
      changed(pc,name){
        if(done){
          field.ftp.localFiles[pc][name]=lab.ftp.localFiles[pc][name];
          save();
          return;
        }
        if(!mail&&pc===1&&name===files.draft)lab.verified.draft=true;
        changed();
      }
    });
    $('field-open-text').onclick=()=>{menu.close();openText(Number(active.node.id));};
    const deviceButtons=[...content.querySelectorAll('[data-transfer-node]')];
    function updatePrompt(){
      const {id,icon}=active.node;
      prompt.textContent=id==='switch'?switchPrompt(switchSession):id==='server'?server+'>':transfer.ftpPrompt(active.ftp);
      input.type=icon==='pc'&&active.ftp.mode==='password'?'password':'text';
    }
    function selectDevice(id,focus=true){
      if(active.node.id!==id){
        menu.close();
        active.history=[...history];
        active=sessions.get(id);
        history.splice(0,history.length,...active.history);
        remember.reset();
        input.value='';
        output.replaceChildren(...active.lines);
        output.scrollTop=output.scrollHeight;
      }
      const node=active.node;
      menu.selectDevice(node.icon==='switch'?null:node.name,id==='server'?serverServices:pcServices);
      for(const button of deviceButtons){
        const selected=button.dataset.transferNode===id;
        if(button.hasAttribute('aria-expanded'))setDevicePortsOpen(button,selected);
        else button.setAttribute('aria-pressed',String(selected));
      }
      $('mission-terminal-title').textContent='Terminale / '+node.name;
      $('transfer-field-details').replaceChildren(...missionReadOnlyFields(node.icon==='switch'?switchPorts:[
        ['Indirizzo IP',node.ip],['Subnet mask','255.255.255.0'],['DNS',ip]
      ]));
      updatePrompt();
      if(focus)input.focus({preventScroll:true});
    }
    for(const button of deviceButtons){
      button.onclick=()=>selectDevice(button.dataset.transferNode);
      bindFieldPortHover(button);
    }
    $('transfer-field-form').onsubmit=event=>{
      event.preventDefault();
      const session=active,{id,icon}=session.node;
      const secret=input.type==='password';
      const command=secret?input.value:input.value.trim();
      if(!command)return;
      input.value='';
      input.focus({preventScroll:true});
      const print=(message,className='')=>{
        if(!message)return;
        const line=Object.assign(document.createElement('p'),{textContent:message,className});
        session.lines.push(line);
        if(session===active){output.append(line);output.scrollTop=output.scrollHeight;}
      };
      if(!secret){
        remember(command);
        if(command.toLowerCase()==='cls'){
          session.lines.length=0;
          output.replaceChildren();
          return;
        }
        print(prompt.textContent+' '+command,'terminal-command');
      }
      if(id==='switch')print(switchCli(switchSession,command));
      else if(icon==='pc'&&(session.ftp.mode!=='idle'||/^(?:ftp|dir|type)(?:\s|$)/i.test(command))){
        print(transfer.ftpCommand(lab.ftp,session.ftp,Number(id),command,resolve,
          mail?undefined:action=>transfer.observeFieldFtp(lab,Number(id),action)));
        changed();
      }else{
        const reply=runAppCommand(id,command,session.node);
        if(reply.destination)void runPcPing(reply.destination,reply.ttl,input,print);
        else print(reply.message);
        if(mail&&id==='0'&&reply.query){
          for(const [key,name] of Object.entries(endpoints))if(reply.query.name===name)lab.verified[key]=true;
          changed();
        }
      }
      updatePrompt();
    };
    $('transfer-field-tools').onclick=()=>openCalculator();
    finish.onclick=()=>{
      if(done){closeBuilding();return;}
      if(transfer.fieldSteps(lab,index,resolve).some(([ok])=>!ok))return;
      field.complete=true;
      if(index===1)field.medalPending=true;
      save();
      closeBuilding();
      renderShell();
      if(index===1)showTransferFieldCompletion();
      else openPhone(transferNextMessage(),{withHistory:true});
    };
    selectDevice('0',false);
    refresh();
  }
  function renderAppField(publish){
    const {dnsNetwork,recordTypes,fieldMarket,fieldControl,sportsDns,controlFiles,createField,fieldHierarchy,fieldSteps}=RZAppServices;
    const field=state.appField??=createField();
    const lab=publish?field.publish:field.sports;
    const done=Boolean(publish?field.published:field.sportsComplete);
    const market=RZDhcp.marketNetwork;
    const localDns=publish?{label:'DNS di Borgo Est',name:'dns-borgo-est',ip:RZDhcp.dns}:sportsDns;
    const network={school:localDns,root:dnsNetwork.root,tld:dnsNetwork.tld};
    const gateway=publish?market.gateway:'192.168.175.254';
    const router=publish?'R-MER':'R-SPORT';
    const [lanPort,wanPort]=['Gi0/0','Gi0/1'];
    const routerPorts=[
      {name:lanPort,ip:gateway,mask:'255.255.255.0'},
      {name:wanPort,ip:publish?market.transit.r1:'10.30.2.1',mask:'255.255.255.252'}
    ];
    const nextHop=publish?market.transit.r2:'10.30.2.2';
    const switchName=publish?'SW Mercato':'SW Centro sportivo';
    const serverName=publish?fieldMarket.label:localDns.label;
    const server={id:'server',name:serverName,icon:'server',ip:publish?fieldMarket.ip:localDns.ip,gateway};
    const devices=[
      {id:'pc',name:publish?'PC Mercato':'PC Segreteria',icon:'pc',
        ip:publish?(state.dhcp.marketLab?.leases[market.id]?.ip??market.firstIp):'192.168.175.21',gateway},
      publish?server:{id:'pc2',name:'PC Ufficio',icon:'pc',ip:'192.168.175.22',gateway},
      {id:'switch',name:switchName,icon:'switch'},
      {id:'router',name:router,icon:'router',ip:gateway},
      ...(!publish?[server]:[])
    ];
    const switchPorts=devices.filter(({id})=>id!=='switch').map(({name},i)=>['Fa0/'+(i+1),name]);
    const switchSession={hostname:publish?'SW-MERCATO':'SW-SPORT',ports:switchPorts};
    const content=$('building-content');
    const story=publish
      ?'Il Mercato di Borgo Est vuole una pagina con gli orari di apertura e le informazioni per chi lo visita.'
      :'La segreteria raggiunge gli indirizzi IP esterni, ma i siti non si aprono quando usa il loro nome.';
    const hint=publish
      ?'<p>Seleziona <strong>Server HTTP</strong> e apri <strong>Servizi → HTTP</strong>. Attiva HTTP e crea o importa <code>index.html</code>. Inserisci il nome del Mercato e gli orari nel testo della pagina. Premi <strong>Salva file</strong> per aggiornare la spunta.</p><p>Dalla nuvoletta <strong>Internet</strong> apri il DNS .com e aggiungi il record A con i valori della scheda tecnica. Prova il sito dal PC del Mercato.</p>'
      :'<p>Dal PC Segreteria prova il portale di Valle Nord per IP, poi per nome con <code>nslookup &lt;nome&gt;</code>. Quando la query fallisce, apri <strong>Internet</strong> per vedere il percorso verso la radice.</p><p>Confronta i record del server DNS locale con il Root server sulla mappa. Dopo la correzione usa <code>nslookup mercato-borgoest.com</code>, poi visita i due siti per nome.</p>';
    const sheet=[
      technicalSheetSection(activeBuilding.name,[
        ['Gateway · '+router,gateway],['Subnet mask','255.255.255.0'],['Server DNS dei PC',localDns.ip],
        ...devices.filter(({icon})=>icon==='pc').map(({name,ip})=>[name,ip])
      ]),
      ...(publish?[
        technicalSheetSection('Pubblicazione',[
          ['Sito',fieldMarket.name],['IPv4 · Server HTTP',fieldMarket.ip],['File','index.html'],
          ['Titolo visibile','Mercato di Borgo Est'],['Orari','09:00–13:00']
        ])
      ]:[
        technicalSheetSection('Radice DNS',[
          ['Server',dnsNetwork.root.name],['IPv4 corretto',dnsNetwork.root.ip]
        ]),
        technicalSheetSection('Siti da collaudare',[
          ['Portale di Valle Nord',fieldControl.name],['IPv4 di controllo',fieldControl.ip],['Sito del Mercato',fieldMarket.name]
        ])
      ])
    ].map(section=>section.outerHTML).join('');
    const topology=`<div class="routing-path dhcp-topology municipal-lan-path app-field-topology">
      <ol aria-label="Schema della rete di ${activeBuilding.label}">
        ${devices.map(({id,name,icon})=>`<li${id==='router'?' class="app-field-upstream"':''}>
          ${id==='router'?appInternetButton('routing-local-node'):''}
          <button type="button" class="routing-node routing-local-node" data-app-device="${id}"
          ${id==='switch'||id==='router'?`aria-expanded="false" aria-controls="app-field-${id}-ports"`:'aria-pressed="false"'}>
          <span class="routing-router-diagram"><img src="assets/icons/${icon}.png" width="56" height="56" alt=""></span>
          <span>${name}</span>
          ${id==='switch'?`<span id="app-field-switch-ports" class="routing-router-ports" hidden>${switchPorts.map(([port,peer])=>`<span aria-label="${port} verso ${peer}">${port}</span>`).join('')}</span>`:''}
          ${id==='router'?`<span id="app-field-router-ports" class="routing-router-ports" aria-label="Porte di ${router}" hidden>
            <span data-app-router-port="${lanPort}" aria-label="${lanPort} verso ${switchName}">${lanPort}</span>
            <span data-app-router-port="${wanPort}" aria-label="${wanPort} verso Internet">${wanPort}</span>
          </span>`:''}
        </button></li>`).join('')}
      </ol></div>`;
    const terminal=`<div class="field-console">
      <div class="field-console-devices" role="group" aria-label="Dispositivi della sede">
        ${devices.map(({id,name})=>`<button type="button" class="routing-device-link" data-app-device="${id}" aria-pressed="false">${name}</button>`).join('')}
      </div>
      <div class="mission-cli">
        <div id="app-field-output" class="mission-terminal-output" role="log" aria-label="Risposte del terminale" tabindex="0"></div>
        <form id="app-field-form" class="mission-terminal-form">
          <label><span id="app-field-prompt" aria-hidden="true"></span><input id="app-field-command" aria-label="Comando" placeholder="Digita un comando" autocomplete="off" spellcheck="false"></label>
          <button type="submit">Esegui</button>
        </form>
      </div>
    </div>`;
    content.innerHTML=missionLayout({
      header:{eyebrow:'GIORNO 06 · BORGO EST',title:(publish?marketWebRequest:sportsRequest)[0],story,reference:'CAPITOLO 05 · DNS E HTTP',done,doneLabel:publish?'SITO PUBBLICATO':'ACCESSO RIPRISTINATO'},
      extraClass:'routing-intervention',sheet,hint,terminalTitle:'Terminale / '+devices[0].name,
      ticket:topology+'<ul id="app-field-checklist" class="mission-steps" aria-label="Passaggi dell’intervento"></ul>',
      fields:`<div class="dhcp-centre-config">
        <div id="app-field-details" class="fields mission-device-fields"></div>
        <div class="dhcp-centre-tools app-field-tools">
          ${serverServiceMenu(serverName,publish
            ?[['app-menu-http','HTTP','app-service-dialog',Boolean(lab.http)]]
            :[['app-menu-dns','DNS','app-service-dialog',Boolean(lab.dns)]])}
          <button id="app-open-browser" class="text-button lab-action-button" type="button" aria-haspopup="dialog" aria-controls="app-service-dialog">Browser</button>
        </div>
      </div>`,
      terminal,footer:'<div id="app-field-feedback" class="feedback" role="status"></div>',
      actions:`<button id="app-field-tools" type="button" class="secondary">Strumenti</button>
        <button id="app-field-finish" type="button" class="primary action-triangle">${done?'Torna in città':publish?'Conferma la pubblicazione':'Conferma il collaudo'}</button>`
    })+appServiceDialog(recordTypes)+appDnsWorldDialog(network);
    $('mission-phone').onclick=()=>openPhone();
    setupMissionHint();
    const menu=bindServerServiceMenu([['mission-sheet','mission-sheet-content'],['mission-hint','mission-hint-text']]);
    const terminalForm=$('app-field-form'),input=$('app-field-command'),output=$('app-field-output'),finish=$('app-field-finish');
    const deviceButtons=content.querySelectorAll('[data-app-device]');
    const routerPortBadges=content.querySelectorAll('[data-app-router-port]');
    const sessions=new Map(devices.map(device=>[device.id,{device,lines:[],history:[]}]));
    let selected=sessions.get('pc');
    let routerMode='user', routerPort=routerPorts[0];
    const routerPrompts={user:'>',privileged:'#',global:'(config)#',port:'(config-if)#',range:'(config-if-range)#'};
    const history=[];
    const remember=setupCommandHistory(input,history);
    const prompt=()=>selected.device.id==='switch'?switchPrompt(switchSession)
      :selected.device.id==='router'?router+routerPrompts[routerMode]
        :selected.device.icon==='pc'?'C:\\>':selected.device.name+'>';
    function refresh(){
      const checks=fieldSteps(field,publish);
      const next=checks.findIndex(([ok])=>!ok);
      finish.disabled=!done&&next>=0;
      $('app-field-checklist').replaceChildren(...checks.map(([checked,label])=>{
        const ok=done||checked;
        const item=Object.assign(document.createElement('li'),{className:ok?'is-complete':''});
        const mark=Object.assign(document.createElement('span'),{className:'mission-step-status',textContent:ok?'✓':''});
        mark.setAttribute('aria-label',ok?'Completato':'Da completare');
        item.append(mark,document.createTextNode(label));
        return item;
      }));
      $('app-field-feedback').textContent=done?'Intervento completato. Puoi consultare la configurazione.'
        :next>=0?checks[next][1]:'Collaudo riuscito. Conferma per concludere l’intervento.';
      const hops=content.querySelectorAll('[data-world-hop]');
      const localReady=publish||Boolean(checks[0][0]);
      hops[0].dataset.ready=String(localReady);
      hops[1].dataset.ready=String(localReady&&field.publicDns.dns);
    }
    function selectDevice(id,focus=true){
      if(selected.device.id!==id){
        selected.history=[...history];
        selected=sessions.get(id);
        history.splice(0,history.length,...selected.history);
        remember.reset();
        input.value='';
        output.replaceChildren(...selected.lines);
        output.scrollTop=output.scrollHeight;
      }
      const {name,ip,icon}=selected.device;
      menu.select(id==='server');
      $('app-open-browser').hidden=icon!=='pc';
      for(const button of deviceButtons){
        const active=button.dataset.appDevice===id;
        if(button.hasAttribute('aria-expanded'))setDevicePortsOpen(button,active);
        else button.setAttribute('aria-pressed',String(active));
      }
      for(const badge of routerPortBadges){
        const current=id==='router'&&badge.dataset.appRouterPort===routerPort.name;
        if(current)badge.setAttribute('aria-current','true');
        else badge.removeAttribute('aria-current');
      }
      $('mission-terminal-title').textContent='Terminale / '+name;
      $('app-field-prompt').textContent=prompt();
      const details=id==='switch'?switchPorts:id==='router'?[
        ['Indirizzo IP',routerPort.ip,'Porta '+routerPort.name],['Subnet mask',routerPort.mask],
        ['Gateway predefinito',nextHop],['Server DNS','0.0.0.0']
      ]:[
        ['Indirizzo IP',ip],['Subnet mask','255.255.255.0'],['Gateway predefinito',gateway],
        ...(icon==='pc'?[['Server DNS',localDns.ip]]:[])
      ];
      $('app-field-details').replaceChildren(...details.map(([label,value,port])=>{
        const field=document.createElement('label');
        field.className='routing-readonly-field';
        field.append(id==='switch'||port?portStatusLabel(label,port):label,
          Object.assign(document.createElement('input'),{value,readOnly:true,tabIndex:-1}));
        return field;
      }));
      if(focus)input.focus({preventScroll:true});
    }
    for(const button of deviceButtons){
      button.onclick=()=>selectDevice(button.dataset.appDevice);
      bindFieldPortHover(button);
    }
    const webSites=new Map([[fieldControl.ip,{http:true,files:controlFiles}]]);
    if(!publish)webSites.set(fieldMarket.ip,{http:field.publish.http,https:field.publish.https,files:field.files});
    const commandReply=RZAppServices.mount(content,lab,{
      files:field.files,readonly:done,target:publish?fieldMarket.name:fieldControl.name,prefillAddress:!publish,menu,save,refresh,network,
      hierarchy:fieldHierarchy(field),webServer:publish?fieldMarket:{ip:null,label:localDns.label},
      editableZones:publish?['tld']:['school'],remoteSites:webSites,
      onDnsChange(){
        if(publish)return;
        lab.lookupVerified=lab.controlVisited=lab.marketVisited=false;
      },
      onVisit({host,file,address}){
        if(publish||selected.device.id!=='pc'||file!=='index.html')return;
        if(host===fieldControl.name&&address===fieldControl.ip)lab.controlVisited=true;
        if(host===fieldMarket.name&&address===fieldMarket.ip)lab.marketVisited=true;
      }
    });
    terminalForm.onsubmit=event=>{
      event.preventDefault();
      const command=input.value.trim();
      if(!command)return;
      const terminal=selected;
      const {device}=terminal;
      const normalized=command.toLowerCase().replace(/\s+/g,' ');
      function print(message,className=''){
        const line=Object.assign(document.createElement('p'),{textContent:message,className});
        terminal.lines.push(line);
        if(selected===terminal){
          output.append(line);
          output.scrollTop=output.scrollHeight;
        }
      }
      remember(command);
      input.value='';
      input.focus();
      if(normalized==='cls'){
        terminal.lines.length=0;
        output.replaceChildren();
        return;
      }
      print(prompt()+' '+command,'terminal-command');
      if(device.id==='switch'){
        const message=switchCli(switchSession,command);
        if(message)print(message);
      }else if(device.id==='router'){
        const inConfig=['global','port','range'].includes(routerMode);
        const normalized=ciscoCommand(command,inConfig);
        const show=inConfig?normalized.replace(/^do /,''):normalized;
        const port=/^interface gi0\/([01])$/.exec(normalized);
        const range=inConfig?ReteZeroCli.portRange(normalized,[0,1]):null;
        if(normalized==='enable'&&routerMode==='user')routerMode='privileged';
        else if(normalized==='configure terminal'&&routerMode==='privileged')routerMode='global';
        else if(port&&inConfig){
          routerMode='port';
          routerPort=routerPorts[Number(port[1])];
          selectDevice(device.id,false);
        }else if(range){
          if(range.length){
            routerMode='range';
            routerPort=routerPorts[range[0]];
            selectDevice(device.id,false);
          }else print(ReteZeroCli.invalidRange);
        }else if((normalized==='end'&&inConfig)||normalized==='exit'){
          const leavingPort=['port','range'].includes(routerMode);
          routerMode=normalized==='end'?'privileged':{user:'user',privileged:'user',global:'privileged',port:'global',range:'global'}[routerMode];
          if(leavingPort){
            routerPort=routerPorts[0];
            selectDevice(device.id,false);
          }
        }
        else if(normalized==='disable'&&routerMode==='privileged')routerMode='user';
        else if((!inConfig||normalized.startsWith('do '))&&show==='show ip interface brief'){
          print(['Interface             IP-Address       Status       Protocol',
            ...routerPorts.map(({name,ip})=>name.replace('Gi','GigabitEthernet').padEnd(22)+ip.padEnd(17)+'up           up')
          ].join('\n'),'dhcp-terminal-table');
        }else if((!inConfig||normalized.startsWith('do '))&&show==='show ip route'){
          print('Gateway of last resort is '+nextHop+' to network 0.0.0.0\nS*  0.0.0.0/0 [1/0] via '+nextHop);
        }else if((!inConfig||normalized.startsWith('do '))&&show==='show running-config'){
          print(['Building configuration...','!','hostname '+router,'!',...routerPorts.flatMap(({name,ip,mask})=>['interface '+name.replace('Gi','GigabitEthernet'),' ip address '+ip+' '+mask,'!']),'ip route 0.0.0.0 0.0.0.0 '+nextHop,'!','end'].join('\n'));
        }else if(inConfig)print('% Porte già configurate per questa missione. Usa interface <porta> per consultarle.');
        else print('% Usa enable, show ip interface brief, show ip route o show running-config.');
      }else{
        const reply=commandReply(device.id,command,device);
        if(reply.destination)void runPcPing(reply.destination,reply.ttl,input,print);
        else print(reply.message);
        if(!publish&&!done&&device.id==='pc'&&reply.query?.name===fieldMarket.name&&reply.query.address===fieldMarket.ip){
          lab.lookupVerified=true;
          save();
          refresh();
        }
      }
      $('app-field-prompt').textContent=prompt();
    };
    $('app-field-tools').onclick=()=>openCalculator();
    finish.onclick=()=>{
      if(done){closeBuilding();return;}
      if(!fieldSteps(field,publish).every(([ok])=>ok))return;
      if(publish)field.published=true;
      else field.sportsComplete=field.medalPending=true;
      save();
      closeBuilding();
      renderShell();
      if(publish)openPhone(sportsRequest,{withHistory:true});
      else showAppFieldCompletion();
    };
    selectDevice('pc',false);
    refresh();
  }
  const localDhcp=RZDhcp.localServerNetwork;
  const dhcpLessons=[
    {
      title:'Un pool DHCP sul server',
      concepts:[
        ['Indirizzi automatici','PC1, Server1 e R1 sono collegati allo stesso switch (SW1). Quando PC1 chiede un indirizzo via DHCP, lo switch inoltra il broadcast sulla LAN. Server1 assegna l’indirizzo e comunica maschera, gateway e DNS. R1 è il gateway verso le altre reti.'],
        ['Configura il pool su Server1',[
          ['Nome del pool · LAN-GALILEI','Scegli un nome riconoscibile per la rete dei PC.'],
          ['Gateway dei PC · '+localDhcp.gateway,'È l’indirizzo di R1 sulla LAN, usato per raggiungere le altre reti.'],
          ['Server DNS · '+RZDhcp.dns,'È il server che traduce i nomi in indirizzi IP.'],
          ['IP iniziale · '+localDhcp.firstIp,'È il primo indirizzo che il server può assegnare. Inserisci un numero in ciascuna casella.'],
          ['Maschera · '+localDhcp.mask,'Identifica la sottorete /24 dei PC. Inserisci un numero in ciascuna casella.'],
          ['Numero massimo di client · '+localDhcp.maxClients,'Riserva 20 indirizzi da .20 a .39. L’IP statico di Server1 (.10) e il gateway (.254) restano fuori dal pool.']
        ],'Il pool è l’intervallo di indirizzi che Server1 può assegnare ai PC. Apri Servizi → DHCP, compila i campi, seleziona On e premi Salva il pool.'],
        ['Prova da PC1',[
          ['ipconfig dhcp','Da PC1 richiedi un indirizzo dopo aver attivato il servizio su Server1. Nella configurazione completa controlla l’indirizzo assegnato, il gateway R1 e l’IP di Server1 come server DHCP.']
        ]]
      ]
    },
    {
      title:'Un pool DHCP sul router',
      concepts:[
        ['Indirizzi automatici','DHCP assegna automaticamente un indirizzo IPv4 al PC per un periodo chiamato lease. Il router è il gateway della rete collegata a Gi0/0 e risponde direttamente al PC. Avvia la configurazione del pool dal prompt (config)#.'],
        ['Crea il pool DHCP',[
          ['ip dhcp pool <nome>','Crea un pool con un nome e passa al prompt (dhcp-config)#.']
        ]],
        ['Indica rete, gateway e DNS',[
          ['network <rete> <maschera>','Sceglie la sottorete dalla quale il router assegnerà gli indirizzi.'],
          ['default-router <IP>','Indica al client l’indirizzo del proprio gateway.'],
          ['dns-server <IP>','Consegna al client l’indirizzo del DNS da usare.']
        ]],
        ['Rinnova l’indirizzo di PC1',[
          ['ipconfig /renew','Dopo aver completato il pool su R1, chiedi a PC1 di rinnovare la configurazione. Il comando mostra l’indirizzo ricevuto nella rete 192.168.110.0/24.']
        ]]
      ],
      examples:[
        null,
        ['CREAZIONE DEL POOL','Router(config)#','ip dhcp pool LAB','Prompt successivo','Router(dhcp-config)#'],
        ['RETE DEL POOL','Router(dhcp-config)#','network 192.168.110.0 255.255.255.0','Sottorete del pool','192.168.110.0/24']
      ]
    },
    {
      title:'Proteggi l’indirizzo del server',
      concepts:[
        ['Un server con IP statico','PC1, Server1 e R1 sono sulla stessa rete. Il pool DHCP è già configurato. Server1 usa un indirizzo fisso, che va escluso dal pool per evitare che il router lo assegni anche al PC. L’indirizzo dell’interfaccia del router è escluso automaticamente.'],
        ['Escludi un solo indirizzo',[
          ['ip dhcp excluded-address <IP>','Dal prompt (config)# indica l’indirizzo statico del server. Per escludere un singolo indirizzo basta un solo argomento.']
        ]],
        ['Verifica l’assegnazione',[
          ['show ip dhcp binding','Dal prompt privilegiato del router, controlla che l’indirizzo di PC1 compaia nella tabella delle assegnazioni.']
        ],'Dopo aver escluso l’IP statico di Server1, richiedi un indirizzo da PC1 e verifica che sia diverso da quello del server.']
      ],
      examples:[
        null,
        ['ESCLUSIONE DEL SERVER','Router(config)#','ip dhcp excluded-address 192.168.120.1','IP escluso','192.168.120.1'],
        ['ASSEGNAZIONI DHCP','Router#','show ip dhcp binding','Tipo di assegnazione','Automatic']
      ]
    },
    {
      title:'DHCP da un server remoto',
      concepts:[
        ['Due router tra il PC e il server','R1 è il gateway di PC1 e R2 collega la rete di Server1. Le rotte tra i router sono già impostate. Su Server1 crea un pool per la rete di PC1.'],
        ['Inoltra le richieste DHCP',[
          ['ip helper-address <IP-del-server>','Configuralo su Gi0/0 di R1, dove arriva il broadcast di PC1. R2 instrada i pacchetti tra R1 e Server1.']
        ]],
        ['Controlla l’assegnazione','PC1 riceve un indirizzo della propria sottorete, 192.168.130.0/24. Nella configurazione di PC1, il gateway è R1 (192.168.130.254) e il server DHCP è Server1 (192.168.140.10), che si trova nella rete remota.']
      ],
      examples:[null,['DHCP RELAY','Router(config-if)#','ip helper-address 192.168.140.10','Interfaccia','Gi0/0 verso PC1'],null]
    }
  ];
  function renderDhcp(field=false,index){
    const chapter=state.dhcp??={passed:[],labs:[]};
    const atCentre=field&&activeBuilding.id==='network-centre';
    const atMarket=field&&activeBuilding.id==='market';
    const marketMission=atCentre||atMarket;
    if(field&&!marketMission)chapter.field??=RZDhcp.createLab(true);
    RZDhcp.upgradeChapter(chapter);
    const firstPending=dhcpLessons.findIndex((_,i)=>!chapter.passed.includes(i));
    index??=firstPending<0?dhcpLessons.length-1:firstPending;
    const localServer=!field&&index===0;
    const relay=!field&&index===3;
    const serverConfigurable=localServer||relay||atCentre;
    const lab=marketMission?(chapter.marketLab??=RZDhcp.createMarketLab())
      :field?chapter.field:(chapter.labs[index]??=RZDhcp.createLab(false,index-1));
    if(!field&&lab.hostname==='R-BIB')lab.hostname='R1';
    const active=marketMission?RZDhcp.marketClients:field?dhcpFieldNetworks:localServer?[RZDhcp.localServerNetwork]:relay?[RZDhcp.relayNetwork]
      :[{...RZDhcp.schoolNetworks[index-1],label:'Laboratorio '+(index+1),pcName:'PC1'}];
    const serverIp=active[0].serverIp;
    const done=field?Boolean(atCentre?chapter.marketPoolFixed:atMarket?chapter.marketComplete:chapter.complete):chapter.passed.includes(index);
    const serverReadOnly=done||!serverConfigurable;
    const devices=active.map(net=>[String(net.id),net.pcName,'pc',[]]);
    const routerPorts=relay?['Gi0/0','Gi0/1']:active.map(net=>net.routerPort);
    const serverName=marketMission?marketServerName:'Server1';
    const centreRouter='R-CENTRO';
    if(atCentre)devices.splice(0,devices.length,['router',centreRouter,'router',['Gi0/0']]);
    else devices.splice(field?1:devices.length,0,['router',lab.hostname,'router',atMarket?['Gi0/0']:routerPorts]);
    if(relay)devices.push(['router2','R2','router',['Gi0/0','Gi0/1']]);
    if(atCentre||(!field&&serverIp))devices.push(['server',serverName,'server',[]]);
    const routerSessions=new Map(devices.filter(([, ,icon])=>icon==='router').map(([id])=>[id,{mode:'user',pool:null}]));
    let device=atCentre?'server':localServer?devices[0][0]:'router';
    const switchDevice=['switch',atMarket?'SW Mercato':'SW1','switch',[]];
    const topologyDevices=atMarket||localServer?[devices[0],devices[2],switchDevice,devices[1]]:devices;
    const switchPorts=atMarket
      ?[['Fa0/1',devices[0][1]],['Fa0/2',devices[2][1]],['Fa0/3',lab.hostname]]
      :[['Fa0/1','PC1'],['Fa0/2','Server1'],['Fa0/3','R1']];
    const switchSession={hostname:atMarket?'SW-MERCATO':'SW1',ports:switchPorts};
    if(atMarket||localServer)devices.push(switchDevice);
    const topology=`<div class="routing-path dhcp-topology${atMarket?' municipal-lan-path':field?' field-local-path':localServer?' dhcp-switch-topology':''}"><ol aria-label="${atMarket?'Due PC e R-MER collegati allo switch del Mercato':localServer?'PC1, Server1 e R1 collegati allo switch SW1':serverIp&&!relay?'Dispositivi sulla stessa rete locale':'Dispositivi della rete DHCP'}">${topologyDevices.map(([id,name,icon,ports])=>{
      const label=`<span class="routing-router-diagram"><img src="assets/icons/${icon}.png" width="56" height="56" alt=""></span>
        ${ports.length?`<span class="routing-router-ports" id="dhcp-ports-${id}">${ports.map(port=>`<span>${port}</span>`).join('')}</span>`:''}
        <span class="dhcp-device-name">${name}</span>`;
      if(id==='switch')return `<li>
        <button type="button" class="routing-node ${field?'routing-local-node':'routing-device-node'}" data-dhcp-switch aria-label="Porte di ${name}" aria-expanded="false" aria-controls="dhcp-switch-ports">${label}
          <span class="routing-router-ports" id="dhcp-switch-ports" hidden>
            ${switchPorts.map(([port,peer],index)=>`<span class="${['dhcp-switch-port-pc','dhcp-switch-port-peer',''][index]}" aria-label="${port} verso ${peer}">${port}</span>`).join('')}
          </span>
        </button>
      </li>`;
      return `<li><button type="button" class="routing-node ${field?'routing-local-node':'routing-device-node'}" data-dhcp-device="${id}" aria-pressed="${id===device}"${ports.length?` aria-describedby="dhcp-ports-${id}"`:''}>${label}</button></li>`;
    }).join('')}</ol></div>`;
    const net=active[0];
    const sheet=marketMission?`<section class="technical-sheet-section"><strong>Pool MERCATO</strong><dl>
      <dt>Sottorete</dt><dd><code>${net.address}/24</code></dd>
      <dt>Maschera</dt><dd><code>${net.mask}</code></dd>
      <dt>Gateway · R-MER ${net.routerPort}</dt><dd><code>${net.gateway}</code></dd>
      <dt>IP iniziale</dt><dd><code>${net.firstIp}</code></dd>
      <dt>Client massimi</dt><dd>${net.maxClients}</dd>
      <dt>Server DNS</dt><dd><code>${RZDhcp.dns}</code></dd>
    </dl></section>
    <section class="technical-sheet-section"><strong>${serverName} · Centro reti</strong><dl>
      <dt>IP statico</dt><dd><code>${net.serverIp}</code></dd>
      <dt>Gateway · ${centreRouter} Gi0/0</dt><dd><code>${net.serverGateway}</code></dd>
    </dl></section>`:field?`<div>${active.map(network=>`<section class="technical-sheet-section"><strong>${network.label}</strong><dl>
      <dt>Sottorete</dt><dd><code>${network.address}/24</code></dd>
      <dt>Pool DHCP</dt><dd>${network.poolName}</dd>
      <dt>Interfaccia</dt><dd>${network.routerPort}</dd>
      <dt>Maschera</dt><dd><code>${network.mask}</code></dd>
      <dt>Gateway dei PC</dt><dd><code>${network.gateway}</code></dd>
      <dt>IP da escludere</dt><dd><code>${network.firstReserved}</code>–<wbr><code>${network.lastReserved}</code></dd>
    </dl></section>`).join('')}<section class="technical-sheet-section"><strong>DNS comune</strong><dl><dt>Server DNS</dt><dd><code>${RZDhcp.dns}</code></dd></dl></section></div>`
      :`<div>
        <section class="technical-sheet-section"><strong>Rete di PC1</strong><dl>
          <dt>Sottorete</dt><dd><code>${net.address}/24</code></dd>
          <dt>Maschera</dt><dd><code>${net.mask}</code></dd>
          <dt>Gateway · R1${localServer?'':' '+net.routerPort}</dt><dd><code>${net.gateway}</code></dd>
          ${serverConfigurable?`<dt>IP iniziale del pool</dt><dd><code>${net.firstIp}</code></dd>
            <dt>Client massimi</dt><dd>${net.maxClients}</dd>`:''}
          <dt>Server DNS</dt><dd><code>${RZDhcp.dns}</code></dd>
        </dl></section>
        ${relay?`<section class="technical-sheet-section"><strong>Collegamento R1–R2</strong><dl>
          <dt>R1 · Gi0/1</dt><dd><code>${net.transit.r1}/30</code></dd>
          <dt>R2 · Gi0/0</dt><dd><code>${net.transit.r2}/30</code></dd>
        </dl></section>`:''}
        ${net.serverIp?`<section class="technical-sheet-section"><strong>Server1</strong><dl>
          <dt>IP statico</dt><dd><code>${net.serverIp}</code></dd>
          ${relay?`<dt>Gateway · R2 ${net.serverPort}</dt><dd><code>${net.serverGateway}</code></dd>`:''}
        </dl></section>`:''}
      </div>`;
    const commandInput='<span id="dhcp-prompt" aria-hidden="true"></span><input id="dhcp-command" aria-label="Comando" placeholder="Digita un comando" autocomplete="off" spellcheck="false">';
    const terminal=field
      ?`<div class="field-console">
        <div class="field-console-devices" role="group" aria-label="Dispositivi della sede">
          ${devices.map(([id,name])=>`<button type="button" class="routing-device-link" data-dhcp-device="${id}" aria-pressed="${id===device}"><span class="dhcp-device-name">${name}</span></button>`).join('')}
        </div>
        <div class="mission-cli">
          <div id="dhcp-output" class="mission-terminal-output" role="log" aria-label="Risposte del terminale" tabindex="0"></div>
          <form id="dhcp-form" class="mission-terminal-form"><label>${commandInput}</label><button type="submit">Esegui</button></form>
        </div>
      </div>`
      :schoolLabTerminal('dhcp');
    const feedback='<div id="dhcp-feedback" class="feedback" role="status"></div>';
    const actions=`<button id="dhcp-tools" type="button" class="secondary">Strumenti</button><button id="dhcp-finish" type="button" class="primary action-triangle">${done?(field?'Torna in città':'Vai alla mappa'):atCentre?'Conferma la correzione':field?'Conferma il collaudo':'Verifica'}</button>`;
    const content=$('building-content');
    let serverServices;
    const serverEditor=(atCentre||(!field&&serverIp))?serverDhcpDialog(serverName,serverReadOnly):'';
    const serverTools=serverEditor?serverServiceMenu(serverName,[['server-service-dhcp','DHCP','server-dhcp-dialog',Boolean(lab.serverDhcp?.enabled)]]):'';
    if(field){
      const story=atCentre
        ?done?'Il pool MERCATO è pronto. Il collaudo prosegue al Mercato.':`Il pool MERCATO di ${serverName} contiene un parametro errato. Confrontalo con la scheda tecnica e correggilo.`
        :atMarket
          ?done?'Le due postazioni ricevono gli indirizzi dal server del Centro reti.':'Il pool è pronto al Centro reti. Su R-MER inoltra le richieste DHCP al server, poi controlla gli indirizzi ricevuti dai due PC.'
          :done?'I pool DHCP Biblioteca e Amministrazione sono configurati. Puoi consultarli su R-BIB con show ip dhcp pool.':'Controlla il pool BIBLIOTECA, configura AMMINISTRAZIONE e collauda il collegamento tra i due PC.';
      const hint=atCentre
        ?`<p>Su ${serverName} apri <strong>Servizi → DHCP</strong>, scegli <strong>Visualizza pool</strong> e seleziona MERCATO. Confronta i valori con la scheda tecnica, poi scegli <strong>Modifica</strong> e salva la correzione.</p>`
        :atMarket
          ?`<p>Su R-MER entra in configurazione globale e seleziona <code>interface Gi0/0</code>. Usa <code>ip helper-address</code> con l’IP di ${serverName} indicato nella scheda tecnica. Su ciascun PC usa <code>ipconfig dhcp</code> e <code>ipconfig /all</code>.</p>`
          :`<p>Su R-BIB consulta il pool con <code>show ip dhcp pool</code>. Escludi gli IP statici indicati nella scheda tecnica prima di configurare AMMINISTRAZIONE.</p>
            <p>Da ciascun PC usa <code>ipconfig dhcp</code> e <code>ipconfig /all</code>. Da PC Biblioteca usa <code>ping</code> verso l’IP assegnato a PC Amministrazione. Sul router controlla le assegnazioni con <code>show ip dhcp binding</code>.</p>`;
      const deviceFields='<div id="dhcp-device-details" class="fields"></div>';
      content.innerHTML=missionLayout({
        header:{eyebrow:'GIORNO 05 · BORGO EST',title:activeBuilding.name,story,reference:'CAPITOLO 04 · DHCP',done},
        extraClass:'routing-intervention',sheet,hint,
        ticket:topology+'<ul id="dhcp-checklist" class="mission-steps" aria-label="Passaggi dell’intervento"></ul>',
        terminalTitle:'Terminale / '+(atCentre?serverName:lab.hostname),
        fields:atCentre?`<div class="dhcp-centre-config">${deviceFields}<div class="dhcp-centre-tools">${serverTools}</div></div>`:deviceFields,
        terminal,footer:feedback,actions
      })+serverEditor;
      $('mission-phone').onclick=()=>openPhone();
      setupMissionHint();
    }else{
      const lesson=dhcpLessons[index];
      content.innerHTML=schoolLayout({
        chapter:4,title:lesson.title,score:`${dhcpPassed()} / ${dhcpLessons.length}`,
        status:done?'SUPERATA ✓':`PROVA ${index+1} / ${dhcpLessons.length}`,question:'Configura il DHCP.',
        practiceContent:`<div class="routing-school-practice">
          <div class="routing-sheet-anchor dhcp-practice-tools">
            <button id="open-routing-sheet" class="text-button" type="button" aria-expanded="false" aria-controls="routing-sheet">Scheda tecnica</button>
            ${serverTools}
            <div id="routing-sheet" role="region" aria-labelledby="open-routing-sheet" hidden>${sheet}</div>
          </div>
          <div class="routing-school-network">${topology}</div>${terminal}
        </div><footer class="practice-footer">${feedback}<div class="practice-actions routing-actions">${actions}</div></footer>`
      })+serverEditor;
      const nav=content.querySelector('.course-nav');
      addSchoolChapterNavigation(nav,4);
      dhcpLessons.forEach((item,i)=>{
        const button=makeButton('',()=>renderDhcp(false,i),'course-button'+(i===index?' active':''));
        button.append(Object.assign(document.createElement('span'),{textContent:chapter.passed.includes(i)?'✓':String(i+1).padStart(2,'0')}),
          Object.assign(document.createElement('span'),{textContent:item.title}));
        button.disabled=firstPending>=0&&i>firstPending&&!chapter.passed.includes(i);
        button.classList.toggle('locked',button.disabled);
        if(i===index)button.setAttribute('aria-current','step');
        nav.append(button);
      });
      bindSchoolViews();
      bindSchoolSheet();
      bindSchoolConcepts(lesson.concepts,lesson.examples);
      document.querySelector('.elena-tip').innerHTML='<strong>Elena</strong> Usa la scheda tecnica per controllare gli indirizzi della prova.';
    }
    if(serverEditor){
      const otherPanels=atCentre
        ?[['mission-sheet','mission-sheet-content'],['mission-hint','mission-hint-text']]
        :[['open-routing-sheet','routing-sheet']];
      const menu=bindServerServiceMenu(otherPanels);
      serverServices=menu.select;
      bindServerDhcp({
        lab,network:active[0],serverReadOnly,menu,
        notice:serverConfigurable?'':'In questa prova il servizio DHCP è attivo su R1.',
        onViewPools:()=>{
          if(atCentre&&!done&&!lab.marketPoolInspected){
            lab.marketPoolInspected=true;
            refresh();
            save();
          }
        },
        onSaved:()=>{refresh();save();}
      });
    }
    const input=$('dhcp-command'),finish=$('dhcp-finish'),output=$('dhcp-output');
    const terminals=new Map(devices.map(([id])=>[id,{lines:[],history:[]}]));
    const activeHistory=[];
    const remember=setupCommandHistory(input,activeHistory);
    const deviceButtons=[...content.querySelectorAll('[data-dhcp-device]')];
    const switchButton=content.querySelector('[data-dhcp-switch]');
    let lastEndpoint=device;
    function fieldDetails(){
      if(device==='switch')return switchPorts;
      if(device==='server')return [
        ['Indirizzo IP',active[0].serverIp],['Subnet mask',active[0].mask],['Gateway predefinito',active[0].serverGateway]
      ];
      if(device==='router'&&atCentre)return [
        [`Gi0/0 · ${serverName}`,net.serverGateway+'/24'],
        ['Gi0/1 · Verso il Mercato',net.transit.r2+'/30']
      ];
      if(device==='router')return (atMarket?active.slice(0,1):active).map(net=>[`${net.routerPort} · ${net.label}`,net.gateway+'/24']);
      const lease=lab.leases[device];
      return [
        ['Indirizzo IP',lease?.ip??'Nessun indirizzo assegnato'],
        ['Subnet mask',lease?.mask??'—'],
        ['Gateway predefinito',lease?.gateway??'—'],
        ['Server DNS',lease?.dns??'—']
      ];
    }
    function refresh(){
      const checks=marketMission?RZDhcp.marketObjectives(lab,atCentre):RZDhcp.objectives(lab,active,field);
      const current=checks.findIndex(([ok])=>!ok);
      finish.disabled=!done&&current>=0;
      const selectedName=device==='router'&&!atCentre?lab.hostname:devices.find(([id])=>id===device)[1];
      const routerSession=routerSessions.get(device);
      const suffix=routerSession?({user:'>',exec:'#',global:'(config)#',port:routerSession.range?'(config-if-range)#':'(config-if)#',pool:'(dhcp-config)#'})[routerSession.mode]:'>';
      $('dhcp-prompt').textContent=device==='switch'?switchPrompt(switchSession):selectedName+suffix;
      serverServices?.(device==='server');
      if(switchButton)setDevicePortsOpen(switchButton,device==='switch');
      for(const button of deviceButtons){
        button.setAttribute('aria-pressed',String(button.dataset.dhcpDevice===device));
        if(button.dataset.dhcpDevice==='router'&&!atCentre)button.querySelector('.dhcp-device-name').textContent=lab.hostname;
      }
      if(field){
        $('mission-terminal-title').textContent='Terminale / '+selectedName;
        $('dhcp-device-details').replaceChildren(...fieldDetails().map(([label,value])=>{
          const row=document.createElement('label');
          row.className='routing-readonly-field';
          const detail=Object.assign(document.createElement('input'),{value,readOnly:true,tabIndex:-1});
          if(label==='Server DNS')detail.name='dns';
          row.append(device==='router'||device==='switch'?portStatusLabel(label):label,detail);
          return row;
        }));
        $('dhcp-checklist').replaceChildren(...checks.map(([checked,label])=>{
          const ok=done||checked;
          const item=document.createElement('li'),mark=document.createElement('span');
          item.classList.toggle('is-complete',ok);
          mark.className='mission-step-status';
          mark.textContent=ok?'✓':'';
          mark.setAttribute('aria-label',ok?'Completato':'Da completare');
          item.append(mark,document.createTextNode(label));
          return item;
        }));
        $('dhcp-feedback').textContent=done?'Intervento completato. Puoi consultare la configurazione.'
          :atCentre?(finish.disabled?'Controllo del pool in corso.':'Pool corretto. Conferma la correzione.')
            :finish.disabled?'Completa la configurazione e verifica i collegamenti indicati.':'Collegamenti verificati. Conferma il collaudo.';
      }else{
        $('practice-question').textContent=done?schoolReviewInstruction:current<0?'Configurazione verificata.':checks[current][1];
        $('dhcp-feedback').textContent=done?schoolPassedMessage:current<0?'Obiettivo raggiunto':`Passaggio ${current+1} di ${checks.length}`;
      }
    }
    function selectDevice(selected){
      if(selected!=='switch')lastEndpoint=selected;
      if(selected!==device){
        terminals.get(device).history=[...activeHistory];
        device=selected;
        const {lines,history}=terminals.get(device);
        output.replaceChildren(...lines);
        output.scrollTop=output.scrollHeight;
        activeHistory.splice(0,activeHistory.length,...history);
        remember.reset();
        input.value='';
      }
      refresh();
      input.focus({preventScroll:true});
    }
    for(const button of deviceButtons)button.onclick=()=>selectDevice(button.dataset.dhcpDevice);
    if(switchButton)switchButton.onclick=()=>selectDevice(device==='switch'?lastEndpoint:'switch');
    $('dhcp-form').onsubmit=async event=>{
      event.preventDefault();
      const command=input.value.trim();
      if(!command||input.readOnly)return;
      const source=device;
      const terminal=terminals.get(source);
      function print(message,className){
        const line=Object.assign(document.createElement('p'),{textContent:message});
        if(className)line.className=className;
        terminal.lines.push(line);
        if(source===device){
          output.append(line);
          output.scrollTop=output.scrollHeight;
        }
      }
      print($('dhcp-prompt').textContent+' '+command,'terminal-command');
      remember(command);
      input.value='';
      input.focus({preventScroll:true});
      if(source==='switch'){
        const reply=switchCli(switchSession,command);
        if(reply)print(reply,'dhcp-terminal-table');
        refresh();
        return;
      }

      const network=active.find(net=>String(net.id)===source);
      const ping=network&&/^ping\s+(\S+)$/i.exec(command);
      if(ping){
        const destination=ReteZero.ipv4(ping[1]);
        if(destination===null){
          print(`Ping request could not find host ${ping[1]}.`);
          return;
        }
        const peer=field?active.find(net=>net!==network&&ReteZero.ipv4(lab.leases[net.id]?.ip)===destination):null;
        const sourceReady=lab.leases[network.id]?.gateway===network.gateway;
        const reachesPeer=sourceReady&&peer&&lab.leases[peer.id].gateway===peer.gateway;
        const reachesGateway=sourceReady&&destination===ReteZero.ipv4(network.gateway);
        const replied=await runPcPing(ReteZero.address(destination),reachesPeer?(atMarket?128:127):reachesGateway?255:null,input,print);
        if(replied&&!done&&field&&!marketMission&&reachesPeer&&network===active[0]&&peer===active[1]){
          lab.clientPingVerified=true;
          refresh();
          save();
        }
        return;
      }

      const routerSession=routerSessions.get(source);
      if(routerSession)routerSession.name=source==='router'&&!atCentre?lab.hostname:devices.find(([id])=>id===source)[1];
      const typed=routerSession?ciscoCommand(command,!['user','exec'].includes(routerSession.mode)):'';
      const reply=RZDhcp.cli(lab,active,routerSession,source,command,done,field,atCentre);
      if(reply){
        const table=source==='router'&&/^(?:do )?show ip dhcp (?:binding|pool)$/.test(typed)&&reply.includes('\n');
        print(reply,table?'dhcp-terminal-table':'');
      }
      refresh();
      save();
    };
    $('dhcp-tools').onclick=()=>openCalculator();
    finish.onclick=()=>{
      if(finish.disabled)return;
      if(done){closeBuilding();return;}
      if(field){
        if(atCentre)chapter.marketPoolFixed=true;
        else if(atMarket){
          chapter.marketComplete=true;
          chapter.marketMedalPending=true;
        }else chapter.complete=true;
        save();
        closeBuilding();
        renderShell();
        if(atMarket)showMarketCompletion();
        else if(!atCentre)openPhone(marketRequest,{withHistory:true});
      }else{
        chapter.passed.push(index);
        const trained=dhcpTrained();
        if(trained&&!chapter.libraryPreviouslyUnlocked)chapter.briefingPending=true;
        save();
        if(trained)closeBuilding();
        renderShell();
        if(trained)scheduleDhcpBriefing();
        else renderDhcp();
      }
    };
    refresh();
  }
  function renderStp(){
    const chapter=state.vlan;
    if(chapter.passed.length<vlanLessons.length)return;
    const {title,concepts,tasks,createLab,step,markup,bind}=RZStp;
    let done=Boolean(chapter.stpComplete);
    const lab=chapter.stpLab??=createLab(done);
    $('building-content').innerHTML=schoolLayout({
      chapter:3,title,score:`${vlanPassed()} / ${vlanSchoolCount}`,
      status:done?'SUPERATA ✓':`PROVA ${vlanSchoolCount} / ${vlanSchoolCount}`,
      question:done?schoolReviewInstruction:tasks[0],
      practiceContent:markup()+`
        <footer class="practice-footer">
          <div id="stp-progress" class="feedback" role="status"></div>
          <div class="practice-actions routing-actions">
            <button type="button" id="stp-tools" class="secondary">Strumenti</button>
            <button type="button" id="stp-finish" class="primary action-triangle">${done?'Vai alla mappa':'Verifica'}</button>
          </div>
        </footer>`
    });
    addVlanLessonNavigation(vlanLessons.length);
    const example=document.querySelector('.worked-example');
    example.innerHTML='<div><span class="eyebrow">ESEMPIO / SPANNING TREE</span><strong>Switch di esempio</strong></div><div class="example-result"><span>Comando<strong>show spanning-tree vlan 120</strong></span><span>Porta alternativa<strong>Gi0/8 · Altn BLK</strong></span></div>';
    document.querySelector('.elena-tip').innerHTML='<strong>Elena</strong> Confronta i ruoli delle porte prima e dopo aver disabilitato la porta attiva.';
    bindSchoolConcepts(concepts);
    bindSchoolViews();
    bindSchoolSheet();
    $('stp-tools').addEventListener('click',()=>openCalculator());
    const finish=$('stp-finish');
    finish.addEventListener('click',()=>{
      if(done){
        closeBuilding();
        if(!chapter.complete)scheduleSchoolDispatch(vlanMissionMessage,()=>state.vlan===chapter&&!chapter.complete);
        return;
      }
      if(!lab.verified)return;
      chapter.stpComplete=true;
      done=true;
      refresh();
      renderShell();
      document.querySelector('.course-button[aria-current="step"]').firstChild.textContent='✓';
      document.querySelector('.school-seal strong').textContent=`${vlanPassed()} / ${vlanSchoolCount}`;
      document.querySelector('.practice-status').textContent='SUPERATA ✓';
      finish.textContent='Vai alla mappa';
      openPhone(vlanSchoolComplete,{throughFocused:true});
    });
    function refresh(){
      save();
      if(done){
        $('practice-question').textContent=schoolReviewInstruction;
        $('stp-progress').textContent=schoolPassedMessage;
        return;
      }
      const position=step(lab);
      let question=tasks[position];
      if(position===0&&!lab.links.every(Boolean))question='Su SW-2 riabilita entrambi i trunk. Poi controlla lo spanning tree della VLAN 30.';
      if(position===1&&!lab.links[1])question='Su SW-2 riabilita la porta alternativa.';
      else if(position===1&&!lab.links[0])question='Su SW-2 controlla di nuovo lo spanning tree. Verifica che la porta alternativa sia diventata la porta radice.';
      $('practice-question').textContent=question;
      $('stp-progress').textContent=lab.verified?'Obiettivo raggiunto':`Passaggio ${position+1} di ${tasks.length}`;
      finish.disabled=!lab.verified;
    }
    bind(lab,refresh,setupCommandHistory($('stp-command'),[]),runPcPing,()=>done);
  }
  function renderVlan(field,index){
    const {lessons:course,prepareCourse,labPanel,labTopology,labConsole,bindLab,fieldReference,fieldHostNames}=RZVlanUI;
    const chapter=state.vlan??={passed:[]};
    prepareCourse(chapter);
    const firstPending=course.findIndex((_,i)=>!chapter.passed.includes(i));
    index??=field?course.length-1:firstPending<0?course.length:firstPending;
    if(!field&&index===course.length){renderStp();return;}
    const lesson=course[index];
    const done=field?Boolean(chapter.complete):chapter.passed.includes(index);
    const net=field?(chapter.field??=RZVlan.freshPalace()):(chapter.lab??=RZVlan.fresh());
    const practiceStep=()=>lesson.step?.(net)??0;
    const action='<button id="vlan-finish" type="button" class="primary"></button>';
    if(field){
      $('building-content').innerHTML=missionLayout({
        header:{eyebrow:'GIORNO 04 · VALLE NORD',title:'Palazzo dei servizi',story:vlanMissionMessage[1],reference:'CAPITOLO 03 · VLAN',done},
        extraClass:'routing-intervention vlan-intervention',
        hint:net.palaceScenario>=2
          ?'<p>Usa <code>show vlan brief</code> sui primi due piani. Al piano 1 confronta le VLAN presenti con la scheda tecnica. Al piano 2 usa <code>interface range</code> sulle porte consecutive del banco. Con <code>show interfaces trunk</code> confronta le VLAN ammesse e la VLAN nativa ai due estremi.</p>'
          :'<p>Controlla le porte access e confronta i due estremi dei trunk. Verifica i gateway prima dei ping tra VLAN.</p>',
        sheet:fieldReference(net),
        ticket:`<div class="routing-school-practice vlan-field-topology">${labTopology(true)}</div>
          <ul class="mission-steps" id="vlan-checks" aria-label="Passaggi dell’intervento"></ul>`,
        terminalTitle:'Terminale',
        fields:'<div id="vlan-device-details" class="fields"></div>',
        terminal:labConsole(true),
        footer:'<div id="vlan-field-feedback" class="feedback" role="status"></div>',
        actions:'<button type="button" id="vlan-tools" class="secondary">Strumenti</button>'+action
      });
      setupMissionHint();
      $('mission-phone').addEventListener('click',()=>openPhone(vlanMissionMessage, {withHistory:true}));
      $('vlan-tools').addEventListener('click',()=>openCalculator());
    }else{
      $('building-content').innerHTML=schoolLayout({
        chapter:3,title:lesson.title,score:`${vlanPassed()} / ${vlanSchoolCount}`,
        status:done?'SUPERATA ✓':`PROVA ${index+1} / ${vlanSchoolCount}`,
        question:done?schoolReviewInstruction:lesson.steps?.[practiceStep()]??lesson.task,practiceContent:labPanel()+`
          <footer class="practice-footer">
            <div id="vlan-progress" class="feedback" role="status"></div>
            <div class="practice-actions routing-actions"><button type="button" id="vlan-tools" class="secondary">Strumenti</button>${action}</div>
          </footer>`
      });
      addVlanLessonNavigation(index);
      bindSchoolSheet();
      $('vlan-tools').addEventListener('click',()=>openCalculator());
      const workedExample=document.querySelector('.worked-example');
      const examples=[
        ['CREAZIONE VLAN','Switch di esempio','vlan 120','Risultato','VLAN 120 creata sullo switch'],
        ['PORTE ACCESS','Switch(config)#','interface range Fa0/5 - 8','Porte selezionate','Da Fa0/5 a Fa0/8'],
        ['TRUNK','Switch(config-if)#','switchport trunk allowed vlan 120,130,200','VLAN ammesse','120, 130 e 200'],
        ['SOTTOINTERFACCIA','Router · Gi0/0.120','encapsulation dot1Q 120','VLAN associata','120']
      ];
      const [topic,device,example,label,result]=examples[index];
      workedExample.innerHTML=`<div><span class="eyebrow">ESEMPIO / ${topic}</span><strong>${device}</strong></div><div class="example-result"><span>Comando<strong>${example}</strong></span><span>${label}<strong>${result}</strong></span></div>`;
      document.querySelector('.elena-tip').innerHTML=index===0
        ?'<strong>Elena</strong> Dopo aver dato il nome alla VLAN, usa <code>exit</code> per tornare alla configurazione globale.'
        :'<strong>Elena</strong> Usa la scheda tecnica per individuare porte, VLAN e indirizzi. Dal prompt puoi cambiare piano con <code>sw &lt;numero&gt;</code> o scegliere una postazione con <code>pc &lt;numero&gt;</code>.';
      bindSchoolConcepts(lesson.concepts);
      bindSchoolViews();
    }
    const finish=$('vlan-finish');
    const ready=field?RZVlan.ready:lesson.ready;
    function refresh(){
      save();
      finish.disabled=!done&&!ready(net);
      if(!field){
        if(!done&&lesson.steps){
          const step=practiceStep();
          $('practice-question').textContent=lesson.steps[step];
          $('vlan-progress').textContent=finish.disabled?`Passaggio ${step+1} di ${lesson.steps.length}`:'Obiettivo raggiunto';
        }else $('vlan-progress').textContent=done?schoolPassedMessage:finish.disabled?'Passaggio '+(index+1)+' di '+course.length:'Obiettivo raggiunto';
      }
      if(field){
        $('vlan-field-feedback').textContent=done?'Intervento completato. Puoi consultare la configurazione.':finish.disabled?'Completa la configurazione e verifica i collegamenti indicati.':'Collegamenti verificati. Conferma il collaudo.';
        const checks=[
          [RZVlan.accessReady(net),net.palaceScenario>=2?'Ripristina VLAN e porte access dei piani 1 e 2':'Assegna le porte access ai reparti'],
          [RZVlan.trunksReady(net),'Ripristina i trunk dei quattro piani'],
          [RZVlan.routingReady(net),'Attiva i quattro gateway'],
          ...RZVlan.checksFor(net).map(([from,to],i)=>[net.verified.includes(i),`Ping da ${fieldHostNames[from]} a ${fieldHostNames[to]}`])
        ];
        $('vlan-checks').replaceChildren(...checks.map(([ok,label])=>{
          const item=document.createElement('li');
          const marker=document.createElement('span');
          marker.className='mission-step-status';
          marker.setAttribute('role','img');
          marker.setAttribute('aria-label',ok?'Completato':'Da completare');
          marker.textContent=ok?'✓':'';
          item.append(marker,Object.assign(document.createElement('span'),{textContent:label}));
          item.classList.toggle('is-complete',ok);
          return item;
        }));
      }
    }
    finish.textContent=field?(done?'Torna in città':'Conferma il collaudo'):'Lezione successiva';
    finish.addEventListener('click',()=>{
      if(!done&&!ready(net))return;
      if(field){
        if(chapter.complete){closeBuilding();return;}
        chapter.complete=true;
        chapter.medalPending=true;
        save();
        closeBuilding();
        renderShell();
        showVlanCompletion();
      }else{
        if(!done)chapter.passed.push(index);
        save();
        renderShell();
        renderVlan(false,index+1);
      }
    });
    finish.classList.add('action-triangle');
    bindLab(net,refresh,field?null:index,setupCommandHistory($('vlan-command'),[]),done,runPcPing,portStatusLabel);
    refresh();
  }
  const routingLessons=[
    {
      title:'Collegare due reti',
      concepts:[
        ['Dai un nome al router',[
          ['hostname <nome>','Assegna un nome al router. Per esempio, dopo hostname Galilei il prompt diventa Galilei(config)#.']
        ],'Quando lavori su due router, il nome nel prompt ti aiuta a capire quale stai configurando. Sul Router A, parti da Configurazione globale · Router(config)#.'],
        ['Configura le rotte',[
          ['ip route <rete> <maschera> <prossimo router>','Per raggiungere la rete del PC dall’altro lato, indica l’indirizzo di rete e la sua maschera. Inoltra i pacchetti all’IP dell’interfaccia del router vicino sul collegamento tra i due router.']
        ],'Il Router A deve sapere dove inoltrare i pacchetti per la rete del PC B. Anche il Router B ha bisogno di una rotta verso la rete del PC A, così la risposta può tornare. Imposta la rotta di ciascun router in Configurazione globale · Router(config)#.'],
        ['Verifica il collegamento',[
          ['ping <IP>','Dal prompt del PC A, usa l’indirizzo del PC B.']
        ],'Il PC A invia una richiesta al PC B. Se riceve una risposta, i pacchetti hanno percorso sia la strada di andata sia quella di ritorno.']
      ],
      examples:[
        ['NOME DEL ROUTER','Router A','hostname Galilei','Nuovo prompt','Galilei(config)#'],
        ['ROTTA STATICA','192.168.80.0/24','ip route 192.168.80.0 255.255.255.0 10.0.0.2','Prossimo router','10.0.0.2'],
        ['VERIFICA CON PING','Dal PC A','ping 192.168.60.10','Risposta attesa','Reply from 192.168.60.10']
      ],
      tip:'Apri la scheda tecnica per trovare le reti e gli indirizzi.'
    },
    {
      title:'Trovare il guasto',
      concepts:[
        ['Individua l’interruzione',[
          ['tracert <IP>','Dal prompt del PC A, usa l’indirizzo del PC B.']
        ],'Una traccia mostra i salti attraverso i router. Se la risposta non torna, il percorso della simulazione evidenzia il punto in cui si interrompe.'],
        ['Leggi la tabella',[
          ['show ip route','Mostra le reti direttamente connesse (C) e le rotte statiche (S).']
        ],'Confronta la tabella del router indicato con la rete che vuoi raggiungere. Per leggerla, parti dal prompt della modalità privilegiata (Router#).'],
        ['Correggi e riprova',[
          ['no ip route <rete> <maschera> <prossimo router>','Rimuove la rotta corrispondente ai valori che hai letto nella tabella.']
        ],'In Configurazione globale · Router(config)#, rimuovi la rotta errata e aggiungi quella corretta come nella prima lezione. Poi ripeti la traccia dal PC A per verificare che la risposta torni.']
      ],
      examples:[
        ['TRACCIA DEL PERCORSO','Dal prompt del PC','tracert 192.168.80.10','Destinazione','192.168.80.10'],
        ['TABELLA DI INSTRADAMENTO','Router#','show ip route','Esempio di rotta statica','S 192.168.80.0/24 via 10.0.0.2'],
        ['RIMOZIONE DI UNA ROTTA','192.168.80.0/24','no ip route 192.168.80.0 255.255.255.0 10.0.0.2','Prossimo router','10.0.0.2']
      ],
      tip:'Prima di intervenire, osserva la traccia e confronta le rotte con la scheda tecnica.'
    },
    {
      title:'Routing dinamico con RIP',
      concepts:[
        ['Attiva RIP',[
          ['router rip','In configurazione globale apre la modalità RIP (config-router)#.'],
          ['version 2','Seleziona RIPv2, che include le maschere negli aggiornamenti.'],
          ['no auto-summary','Disattiva il riepilogo automatico delle reti.']
        ],'In questo laboratorio tre router collegano due LAN. Con RIP ciascun router apprende le reti remote dagli altri router.'],
        ['Indica le reti collegate',[
          ['network <rete>','Abilita RIP sulle interfacce della rete indicata. Digita solo l’indirizzo della rete principale. Per il collegamento 10.30.0.0/30, usa network 10.0.0.0.']
        ],'La maschera si imposta sull’interfaccia. In questa prova gli indirizzi e le maschere delle interfacce sono già configurati.'],
        ['Controlla le rotte apprese',[
          ['show ip route','In modalità privilegiata cerca le righe R. In [120/2], 120 è la distanza amministrativa e 2 è il numero di salti RIP.'],
          ['ping <IP>','Dal PC A verifica che il PC B risponda.']
        ],'Le rotte appaiono quando i router lungo il percorso partecipano a RIP.']
      ],
      examples:[
        ['ATTIVAZIONE RIPv2','Router A','RouterA(config)# router rip<br>RouterA(config-router)# version 2<br>RouterA(config-router)# no auto-summary','Risultato','RIPv2 senza riepilogo automatico'],
        ['RETE DIRETTAMENTE COLLEGATA','RIPv2','network 10.0.0.0','Sottorete dell’interfaccia','10.30.0.0/30'],
        ['ROTTA APPRESA CON RIP','Router A','RouterA# show ip route','Rotta verso la rete del PC B','R 192.168.60.0/24 [120/2] via 10.30.0.2']
      ],
      tip:'Apri la scheda tecnica del router selezionato per trovare le reti da dichiarare con network.'
    }
  ];
  function routingLessonResults(chapter={}){
    return [chapter.labConfigured||chapter.trained,chapter.diagnosisComplete||chapter.trained,chapter.ripComplete];
  }
  function setupRoutingLesson(lessonIndex,chapter){
    const nav=document.querySelector('.course-nav');
    addSchoolChapterNavigation(nav,2);
    const complete=routingLessonResults(chapter);
    routingLessons.forEach(({title},index)=>{
      const button=makeButton('',()=>{
        if(index===lessonIndex)return;
        renderRouting(true,0,index);
        document.querySelector('.course-button[aria-current]').focus();
      },'course-button'+(index===lessonIndex?' active':''));
      const marker=document.createElement('span');
      marker.textContent=complete[index]?'✓':String(index+1).padStart(2,'0');
      button.append(marker,title);
      button.disabled=index>0&&!complete[index-1];
      if(button.disabled)button.classList.add('locked');
      if(index===lessonIndex)button.setAttribute('aria-current','step');
      nav.append(button);
    });
    const {concepts,examples,tip}=routingLessons[lessonIndex];
    document.querySelector('.elena-tip').innerHTML='<strong>Elena</strong> '+tip;
    bindSchoolViews();
    bindSchoolConcepts(concepts,examples);
  }
  function renderRouting(isLab,initialRouter,requestedLesson,municipal=false){
    const {lab,ripLab,district,municipalDistrict,interfaces,makeRouters,trace,changeRoute,routeTable,majorNetwork,ripRoutes}=RZRouting;
    const chapter=state.routing??={};
    const lessonIndex=requestedLesson??(chapter.diagnosisComplete||chapter.trained?2:chapter.labConfigured?1:0);
    const rip=municipal||(isLab&&lessonIndex===2);
    const fieldTopology=municipal?municipalDistrict:district;
    const topology=isLab?(rip?ripLab:lab):{...fieldTopology,hosts:fieldTopology.hosts.map((host,index)=>{
      if(index!==0&&index!==2)return host;
      const mission=index===0?0:1;
      const draft=state.drafts[mission];
      if(!draft?.ip||!ReteZero.verify(mission,draft).ok)return host;
      return ReteZero.address(ReteZero.ipv4(draft.ip));
    })};
    const diagnosis=isLab&&lessonIndex===1;
    const routerKey=isLab?(rip?'ripRouters':diagnosis?'diagnosisRouters':'labRouters'):municipal?'municipalRouters':'districtRouters';
    const wrongNetwork='192.168.50.128';
    if(diagnosis&&!chapter.diagnosisRouters){
      const diagnosticRouters=makeRouters(topology);
      diagnosticRouters[0].routes.push({network:lab.lans[1],prefix:24,next:lab.links[0][1]});
      diagnosticRouters[1].routes.push({network:wrongNetwork,prefix:25,next:lab.links[0][0]});
      chapter.diagnosisRouters=diagnosticRouters;
    }
    const routers=chapter[routerKey]??=makeRouters(topology);
    const done=()=>Boolean(isLab?routingLessonResults(chapter)[lessonIndex]:municipal?chapter.municipalComplete:chapter.complete);
    const renamed=()=>routers[0].name.toLowerCase()!==topology.names[0].toLowerCase();
    const hasWrongRoute=()=>diagnosis&&routers[1].routes.some(route=>route.network===wrongNetwork&&route.prefix===25);
    const diagnosisProgress=chapter.diagnosisProgress??{};
    const ripNetworks=index=>[...new Set(interfaces(topology,index).map(port=>majorNetwork(port.ip)))];
    const ripConfigured=index=>{
      const config=routers[index].rip;
      return config?.version===2&&config.noSummary&&ripNetworks(index).every(network=>config.networks.includes(network));
    };
    const last=routers.length-1;
    const staticField=!isLab&&!municipal;
    const centralField=staticField&&initialRouter===1;
    const fieldChecks=staticField?(chapter.districtChecks??={}):null;
    const localTargets=initialRouter===1?[0,last]:[initialRouter===0?last:0];
    const localRouteReady=target=>{
      const next=interfaces(topology,initialRouter).find(port=>port.neighbor===(initialRouter===1?target:1))?.next;
      return routers[initialRouter].routes.some(route=>route.network===topology.lans[target]
        &&route.prefix===topology.prefixes[target]&&route.next===next);
    };
    const fieldReady=()=>[0,last].every(from=>fieldChecks[from]
      &&trace(topology,routers,from,topology.hosts[from===0?last:0],true).ok);
    const municipalPCs=municipal?[
      {label:'PC Sindaco',index:last,pc:true,host:topology.hosts[last],lanSlot:0,target:0},
      {label:'PC Vicesindaco',index:last,pc:true,host:topology.additionalLans[0].host,lanSlot:1,target:2}
    ]:[];
    const verifiedMunicipalTargets=new Set();
    const fieldSteps=municipal?[
      ['Configura RIPv2 sul router del Municipio.',()=>ripConfigured(last)],
      ...municipalPCs.map(({label,target})=>[`Da ${label}, esegui ping verso ${topology.labels[target]}.`,()=>verifiedMunicipalTargets.has(target)])
    ]:staticField?[
      ...localTargets.map(target=>[`Sul router di questa sede, configura la rotta verso la rete ${topology.labels[target]}.`,()=>localRouteReady(target)]),
      ...(initialRouter===1?[]:[[`Dal PC di questa sede, esegui tracert verso ${topology.labels[localTargets[0]]}.`,()=>fieldChecks[initialRouter]]])
    ]:[];
    if(municipal){
      routers.slice(0,last).forEach((router,index)=>{
        router.rip??={version:2,noSummary:true,networks:ripNetworks(index)};
      });
    }
    let ripInspected=false;
    const ready=()=>!isLab||(rip?routers.every((_,index)=>ripConfigured(index))&&ripInspected
      :diagnosis?diagnosisProgress.inspected&&!hasWrongRoute():renamed());
    const pcs=topology.hosts.flatMap((host,index)=>host?[index]:[]);
    const choices=[
      ...(municipal?municipalPCs:pcs.map(index=>({label:isLab?(index?'PC B':'PC A'):'PC '+topology.labels[index],index,pc:true}))),
      ...topology.labels.map((name,index)=>({label:isLab?name:'Router '+name,index,pc:false}))
    ].filter(choice=>isLab||choice.index===initialRouter);
    let selected=choices.find(choice=>choice.index===initialRouter&&choice.pc)??choices.find(choice=>choice.index===initialRouter);
    const modes=routers.map(()=> 'user');
    const activePorts=routers.map(()=>null);
    const pcDns=index=>!isLab&&index===2?'192.168.20.126':'0.0.0.0';
    const histories=new Map();
    const title=isLab?routingLessons[lessonIndex].title:municipal?municipalTitle:'Richiesta di assistenza';
    const routingPath=`<div class="routing-path${municipal?' municipal-lan-path':''}">
            ${isLab?'':'<h3>Architettura di rete</h3>'}
            <ol id="routing-nodes"></ol>
            ${isLab?'<p id="routing-status" class="visually-hidden" role="status"></p>':''}
          </div>`;
    const routingConsole=`${isLab?'<div class="routing-console training-terminal">':'<div class="field-console"><div id="routing-local-devices" class="field-console-devices" role="group" aria-label="Dispositivi della sede"></div><div class="mission-cli">'}
            <div id="routing-output" class="${isLab?'terminal-screen':'mission-terminal-output'}" aria-live="polite" tabindex="0"></div>
            <form id="routing-form"${isLab?'':' class="mission-terminal-form"'}>
              <label${isLab?' class="terminal-prompt"':''}><span id="routing-prompt" aria-hidden="true"></span><input aria-label="Comando" autocomplete="off" spellcheck="false" placeholder="Digita un comando"></label>
              ${isLab?'':'<button type="submit">Esegui</button>'}
            </form>
          ${isLab?'</div>':'</div></div>'}`;
    const routingButtons=`
            <button id="routing-tools" type="button" class="secondary">Strumenti</button>
            <button id="routing-finish" type="button" class="primary" disabled>${isLab?'Verifica':'Conferma il ripristino'} <span aria-hidden="true">▸</span></button>
          `;
    const routingHint=staticField
      ? `<p>Configura solo il router di questa sede. Usa gli indirizzi della scheda tecnica e controlla la tabella con <code>show ip route</code>.</p><p>Per intervenire in un’altra sede, torna in città e aprila dalla mappa.</p>`
      : `
            ${municipal?`<p>Gli altri router hanno già RIPv2. Attivalo sul router del Municipio e dichiara le reti indicate nella scheda. La Centrale apprende entrambe le sottoreti locali e il Municipio apprende le rotte verso le sedi remote.</p><p>Controlla le righe <code>R</code> con <code>show ip route</code>, poi verifica i due collegamenti dai PC indicati.</p>`:`<p>Dal PC prova <code>tracert &lt;IP&gt;</code>. Sui router, <code>show ip route</code> mostra la tabella delle rotte.</p>
            <p>Usa <code>enable</code> e <code>configure terminal</code>, poi <code>ip route &lt;rete&gt; &lt;maschera&gt; &lt;IP del prossimo router&gt;</code>. Configura anche il ritorno.</p>
            <p>Puoi rinominare un router con <code>hostname &lt;nome&gt;</code> in configurazione globale.</p>`}
          `;
    if(isLab){
      $('building-content').innerHTML=schoolLayout({
        chapter:2,
        title,
        score:`${routingLessonResults(chapter).filter(Boolean).length} / ${routingLessons.length}`,
        scoreLabel:'AGGIORNAMENTO',
        status:done()?'SUPERATA ✓':`PROVA ${lessonIndex+1} / 3`,
        question:'',
        practiceContent:`<div class="routing-school-practice">
          <div class="routing-sheet-anchor">
            <button type="button" id="open-routing-sheet" class="text-button" aria-expanded="false" aria-controls="routing-sheet">Scheda tecnica</button>
            <div id="routing-sheet" role="region" aria-labelledby="open-routing-sheet" hidden>
              <div id="routing-addresses"></div>
            </div>
          </div>
          <div class="routing-school-network">${routingPath}</div>
          ${routingConsole}
        </div>
        <footer class="practice-footer">
          <div id="routing-progress" class="feedback" role="status"></div>
          <div class="practice-actions routing-actions">${routingButtons}</div>
        </footer>`
      });
      setupRoutingLesson(lessonIndex,chapter);
      bindSchoolSheet();
    }else{
      $('building-content').innerHTML=missionLayout({
        header:{
          eyebrow:`${(municipal?municipalRequest:routingRequest)[2].toUpperCase()} · VALLE NORD`,
          title,
          story:municipal?'Configura RIPv2 per collegare le due sottoreti del Municipio alle sedi remote. Verifica con un ping dal PC del Sindaco verso l’Ospedale e dal PC del Vicesindaco verso la Protezione civile.'
            :initialRouter===1?'Configura le due rotte statiche della Centrale, una per ogni sede.'
            :`Configura la rotta di questa sede verso ${topology.labels[localTargets[0]]} e verifica il percorso dal PC locale.`,
          reference:municipal?'CAPITOLO 02 · RIPv2':'CAPITOLO 02 · ROUTING STATICO',
          done:done()
        },
        extraClass:'routing-intervention',
        hint:routingHint,
        sheet:'<div id="routing-addresses"></div>',
        ticket:`${routingPath}
          <ul class="mission-steps" id="routing-checklist" role="list" aria-label="Passaggi di questa sede">${fieldSteps.map(([label])=>`<li><span class="mission-step-status" role="img"></span><span>${label}</span></li>`).join('')}</ul>`,
        terminalTitle:'Terminale',
        fields:'<div id="routing-device-addresses" class="fields"></div>',
        terminal:routingConsole,
        footer:'<div id="routing-status" role="status" class="feedback">Avvia una traccia per vedere quali router attraversa il pacchetto.</div>',
        actions:routingButtons
      });
      setupMissionHint();
      $('mission-phone').addEventListener('click',()=>openPhone());
    }
    const input=$('routing-form').querySelector('input');
    const output=$('routing-output'),path=$('routing-nodes'),status=$('routing-status'),finish=$('routing-finish');
    const question=isLab?$('practice-question'):null;
    const progress=$('routing-progress');
    let connectionChecked=false;
    function updateFieldChecklist(){
      if(isLab)return;
      Array.from($('routing-checklist').children).forEach((item,index)=>{
        const complete=done()||Boolean(fieldSteps[index][1]());
        item.classList.toggle('is-complete',complete);
        item.firstElementChild.textContent=complete?'✓':'';
        item.firstElementChild.setAttribute('aria-label',complete?'Completato':'Da completare');
      });
      finish.disabled=!done()&&!(municipal?verifiedMunicipalTargets.size===municipalPCs.length:fieldReady());
    }
    question?.setAttribute('aria-live','polite');
    function updateRoutingInstruction(){
      if(!question)return;
      if(done()){
        progress.textContent=schoolPassedMessage;
        question.textContent=schoolReviewInstruction;
        return;
      }
      const reaches=(from,to)=>trace(topology,routers,from,topology.hosts[to],true).forward.ok;
      const steps=rip?[
        ...routers.map((_,index)=>[ripConfigured(index),`Configura RIPv2 su ${topology.labels[index]} con le reti della scheda tecnica.`]),
        [ripInspected,'Sul Router A, consulta la tabella di instradamento e cerca la rotta RIP verso il PC B.'],
        [false,'Dal PC A, verifica il collegamento con un ping verso il PC B.']
      ]:diagnosis?[
        [diagnosisProgress.traced,'Dal PC A, traccia il percorso verso il PC B e individua l’interruzione.'],
        [diagnosisProgress.inspected,'Consulta la tabella di instradamento del Router B.'],
        [!hasWrongRoute(),'Il PC A appartiene alla rete 192.168.50.0/24. Sul Router B, rimuovi in configurazione globale la rotta statica 192.168.50.128/25: il suo intervallo esclude il PC A.'],
        [reaches(last,0),'Aggiungi la rotta di ritorno verso la rete del PC A.'],
        [false,'Dal PC A, ripeti la traccia verso il PC B per verificare il ripristino.']
      ]:[
        [renamed(),'Seleziona il Router A e assegnagli il nome Galilei in configurazione globale.'],
        [reaches(0,last),'Configura sul Router A la rotta verso la rete del PC B.'],
        [reaches(last,0),'Configura sul Router B la rotta di ritorno verso la rete del PC A.'],
        [false,'Dal PC A, verifica il collegamento con un ping verso il PC B.']
      ];
      if(connectionChecked){
        question.textContent='Collegamento riuscito. Premi «Verifica» per completare la prova.';
        progress.textContent='Collegamento riuscito';
        return;
      }
      const current=steps.findIndex(([complete])=>!complete);
      question.textContent=steps[current][1];
      progress.textContent=`Passaggio ${current+1} di ${steps.length}`;
    }
    const prompt=()=>selected.pc?'C:\\>':routers[selected.index].name+{user:'>',privileged:'#',global:'(config)#',rip:'(config-router)#',port:'(config-if)#',range:'(config-if-range)#'}[modes[selected.index]];
    const logs=new Map();
    const entries=()=>logs.get(selected)??[];
    function renderOutput(){
      output.replaceChildren(...entries().map(({line,isCommand})=>{
        const row=document.createElement('p');
        if(isCommand)row.className='terminal-command';
        row.textContent=line;
        return row;
      }));
      output.scrollTop=output.scrollHeight;
    }
    function print(line,isCommand=false,device=selected){
      logs.set(device,[...(logs.get(device)??[]),{line,isCommand}].slice(-70));
      if(device===selected)renderOutput();
    }
    const labNodes=new Map();
    const localNodes=new Map();
    const localSelectors=new Map();
    const localLabel=choice=>choice.pc?(municipal?choice.label:'PC'):routers[choice.index].name;
    const pcPort=choice=>interfaces(topology,choice.index)[choice.lanSlot??0];
    const pcHost=choice=>choice.host??topology.hosts[choice.index];
    const municipalUplinkSlot=municipal?interfaces(topology,last).findIndex(port=>port.neighbor===1):-1;
    function routerDiagram(button,icon,choice,portId){
      const diagram=document.createElement('span');
      diagram.className='routing-router-diagram';
      const ports=document.createElement('span');
      ports.className='routing-router-ports';
      ports.id=portId;
      const {index}=choice;
      const routerPorts=interfaces(topology,index).map((port,slot)=>({port,slot}));
      if(isLab){
        const position=port=>port.neighbor??(index===0?-1:routers.length);
        routerPorts.sort((a,b)=>position(a.port)-position(b.port));
      }
      for(const {port,slot} of routerPorts){
        const badge=document.createElement('span');
        badge.textContent=`Gi0/${slot}`;
        const municipalPC=municipalPCs.find(pc=>pc.lanSlot===slot);
        badge.title=port.next?`Verso ${topology.labels[port.neighbor]}`
          :municipalPC?`Verso ${municipalPC.label}`
            :isLab?(index===0?'Verso PC A':'Verso PC B'):'Verso il PC locale';
        ports.append(badge);
      }
      diagram.append(icon,ports);
      button.setAttribute('aria-describedby',portId);
      return diagram;
    }
    function openLocalTerminal(choice){
      selectDevice(choice);
      input.focus({preventScroll:true});
    }
    const deviceLabel=choice=>{
      if(choice.pc||!isLab)return choice.label;
      const name=routers[choice.index].name;
      return name===topology.names[choice.index]?choice.label:name;
    };
    if(isLab){
      const [pcA,pcB,...routerChoices]=choices;
      for(const choice of [pcA,...routerChoices,pcB]){
        const node=document.createElement('li');
        const button=makeButton('',()=>{
          selectDevice(choice);
          input.focus({preventScroll:true});
        },'routing-device-node');
        const icon=document.createElement('img');
        icon.src=choice.pc?'assets/icons/pc.png':'assets/icons/router.png';
        icon.alt='';
        icon.width=44;
        icon.height=44;
        const label=document.createElement('span');
        button.append(choice.pc?icon:routerDiagram(button,icon,choice,`routing-lab-ports-${choice.index}`),label);
        node.append(button);
        path.append(node);
        labNodes.set(choice,{node,button,label});
      }
    }
    function renderPath(result,destination){
      const visited=result?.forward.hops.map(hop=>hop.index)??[];
      const interrupted=result?.forward.stop??result?.reply?.stop;
      if(isLab){
        for(const [choice,{node}] of labNodes){
          const reached=choice.pc
            ?(selected.pc&&choice===selected)||(result?.forward.ok&&topology.hosts[choice.index]===destination)
            :choice.index===selected.index||visited.includes(choice.index);
          node.classList.toggle('visited',Boolean(result&&reached));
          node.classList.toggle('interrupted',!choice.pc&&choice.index===interrupted);
        }
        return;
      }
      if(!localNodes.size){
        const nodes=centralField
          ?[0,...choices,last]
          :[...choices,interfaces(topology,initialRouter).find(port=>port.next).neighbor];
        for(const entry of nodes){
          const remote=typeof entry==='number'?entry:null;
          const choice=remote===null?entry:null;
          const node=document.createElement('li');
          const item=choice?makeButton('',()=>openLocalTerminal(choice),'routing-node')
            :document.createElement('span');
          item.classList.add('routing-node','routing-local-node');
          const icon=new Image(72,72);
          icon.src='assets/icons/'+(choice?(choice.pc?'pc.png':'router.png'):'cloud.svg');
          icon.alt='';
          const label=document.createElement('span');
          label.textContent=choice?localLabel(choice):topology.labels[remote];
          item.append(choice&&!choice.pc?routerDiagram(item,icon,choice,'routing-local-ports'):icon,label);
          if(municipal&&choice?.pc){
            const subnet=document.createElement('small');
            const port=pcPort(choice);
            subnet.textContent=`${port.network}/${port.prefix}`;
            item.append(subnet);
          }
          node.append(item);
          path.append(node);
          localNodes.set(entry,{node,item,label});
        }
      }
      for(const [entry,{node}] of localNodes){
        const remote=typeof entry==='number';
        const choice=remote?null:entry;
        const reached=remote?visited.includes(entry):!choice.pc||choice===selected;
        node.classList.toggle('visited',Boolean(result&&reached));
        node.classList.toggle('interrupted',remote?interrupted===entry:Boolean(choice&&!choice.pc&&interrupted===initialRouter));
      }
    }
    function renderDevice(){
      const {index,pc}=selected;
      for(const [choice,{button,label}] of labNodes){
        label.textContent=deviceLabel(choice);
        button.setAttribute('aria-label',label.textContent);
        button.setAttribute('aria-pressed',String(choice===selected));
      }
      $('routing-prompt').textContent=prompt();
      renderOutput();
      const ports=interfaces(topology,index);
      const sections=[];
      let deviceData=[];
      if(!isLab){
        const slot=activePorts[index]??0;
        const port=pc?pcPort(selected):ports[slot];
        const mask=port?ReteZero.calculate(port.ip,port.prefix).mask:'—';
        deviceData=[
          [pc?'IP del PC':'Indirizzo IP',pc?pcHost(selected):port?.ip??'—',!pc&&port?`Porta Gi0/${slot}`:null],
          ['Subnet mask',mask],
          ['Gateway predefinito',pc?port.ip:'—'],
          ['Server DNS',pc?pcDns(index):'0.0.0.0']
        ];
      }else if(pc){
        deviceData=[['IP del PC',topology.hosts[index]],['Gateway predefinito',ports[0].ip]];
      }else{
        for(const port of ports){
          if(!port.next){
            deviceData.push(['IP LAN · gateway del PC',port.ip+'/'+port.prefix]);
            continue;
          }
          const neighbor=topology.labels[port.neighbor];
          sections.push(['Collegamento con '+neighbor,[
            ['IP di '+deviceLabel(selected),port.ip+'/'+port.prefix],
            ['IP di '+neighbor+' · prossimo salto',port.next]
          ]]);
        }
      }
      if(municipal){
        sections.push(['RIPv2',[
          ['Comandi RIP sul router del Municipio',ripNetworks(index).map(network=>`network ${network}`).join(' · ')]
        ]]);
        for(const choice of municipalPCs){
          const port=pcPort(choice);
          sections.push([choice.label,[
            ['Interfaccia',`Gi0/${choice.lanSlot}`],
            ['Indirizzo IP',pcHost(choice)],
            ['Sottorete',`${port.network}/${port.prefix}`],
            ['Gateway',port.ip]
          ]]);
        }
      }
      if(!isLab){
        for(const port of ports){
          if(!port.next)continue;
          const neighbor=topology.labels[port.neighbor];
          const linkRows=[['IP di '+neighbor+' · prossimo salto',port.next]];
          if(municipal){
            const {network}=ReteZero.calculate(port.ip,port.prefix);
            linkRows.push(
              [`IP del Municipio · Gi0/${municipalUplinkSlot}`,`${port.ip}/${port.prefix}`],
              ['Sottorete',`${network}/${port.prefix}`]
            );
          }
          sections.push(['Collegamento con '+neighbor,linkRows]);
        }
      }
      for(const edge of pcs){
        if(municipal&&edge===index)continue;
        const label=topology.labels[edge];
        if(municipal){
          sections.push(['Rete '+label,[['PC di destinazione',topology.hosts[edge]]]]);
          continue;
        }
        const {network,mask}=ReteZero.calculate(topology.lans[edge],topology.prefixes?.[edge]??24);
        const rows=[['Sottorete',network],['Maschera',mask]];
        if(edge!==index)rows.push([isLab?'Host remoto':'PC '+label,topology.hosts[edge]]);
        sections.push(['Rete '+label,rows]);
      }
      if(isLab&&rip&&!pc)sections.push(['RIPv2',[['Reti da dichiarare',ripNetworks(index).join(' · ')]]]);
      if(isLab&&deviceData.length)sections.unshift([deviceLabel(selected),deviceData]);
      if(!isLab){
        $('mission-terminal-title').textContent='Terminale / '+localLabel(selected);
        const deviceAddresses=$('routing-device-addresses');
        deviceAddresses.replaceChildren(...deviceData.map(([label,value,portName])=>{
          const field=document.createElement('label');
          const address=document.createElement('input');
          field.className='routing-readonly-field';
          address.tabIndex=-1;
          field.append(portName?portStatusLabel(label,portName):label);
          address.value=value;
          address.readOnly=true;
          if(label==='Server DNS')address.name='dns';
          field.append(address);
          return field;
        }));
      }
      if(!isLab){
        for(const choice of choices){
          const name=localLabel(choice);
          const active=String(choice===selected);
          const {item,label}=localNodes.get(choice);
          label.textContent=name;
          item.setAttribute('aria-label',name);
          item.setAttribute('aria-pressed',active);
          const selector=localSelectors.get(choice);
          selector.textContent=name;
          if(selector.tagName==='BUTTON')selector.setAttribute('aria-pressed',active);
        }
      }
      $('routing-addresses').replaceChildren(...sections.map(([heading,rows])=>technicalSheetSection(heading,rows)));
    }
    if(!isLab){
      const picker=$('routing-local-devices');
      for(const choice of choices){
        const selector=choices.length===1?document.createElement('span')
          :makeButton('',()=>openLocalTerminal(choice),'routing-device-link');
        localSelectors.set(choice,selector);
        picker.append(selector);
      }
    }
    const activeHistory=[];
    const remember=setupCommandHistory(input,activeHistory);
    function selectDevice(choice){
      if(choice===selected)return;
      selected=choice;
      activeHistory.splice(0,activeHistory.length,...(histories.get(selected)??[]));
      input.value='';
      renderDevice();
    }
    async function runTrace(destination, ping=false){
      const source=selected;
      const {index,pc}=source;
      if(!topology.hosts.includes(destination)&&!municipalPCs.some(choice=>choice.host===destination)){
        print('% Indica l’indirizzo di uno dei PC riportati nella scheda tecnica.');
        return;
      }
      const result=trace(topology,routers,index,destination,pc,pcHost(selected));
      if(ping){
        const ttl=result.ok?128-result.reply.hops.length-Number(pcHost(selected)!==destination):null;
        status.textContent='Ping in corso…';
        await runPcPing(destination,ttl,input,line=>print(line,false,source));
        if(!input.isConnected||!$('building-dialog').open)return;
      }else if(pc){
        const lines=['',`Tracing route to ${destination} over a maximum of 30 hops:`,''];
        const hops=[...result.hops];
        if(result.ok)hops.push({ip:destination});
        else if(hops.at(-1)?.responds!==false)hops.push({responds:false});
        hops.forEach((hop,i)=>{
          const number=String(i+1).padStart(3);
          lines.push(hop.responds===false
            ?`${number}    *       *       *       Request timed out.`
            :`${number}    1 ms    0 ms    0 ms    ${hop.ip}`);
        });
        if(result.ok)lines.push('','Trace complete.');
        print(lines.join('\n'));
      }else{
        print('Traccia verso '+destination);
        result.hops.forEach((hop,i)=>print(` ${i+1}  ${hop.responds===false?'* * *':hop.ip}`));
        print(result.ok?` ${result.hops.length+1}  ${destination}\nTraccia completata.`:' * * *  Nessuna risposta dalla destinazione.');
      }
      renderPath(result,destination);
      const stop=result.forward.stop;
      const returnStop=result.reply?.stop;
        status.textContent=result.ok?'Richiesta arrivata e risposta ricevuta.':stop!==undefined
        ?`${result.forward.loop?'Ciclo di instradamento':'Andata interrotta'} · ${topology.labels[stop]}.`
        :returnStop!==undefined?`Andata riuscita. Ritorno interrotto · ${topology.labels[returnStop]}.`:'La destinazione non ha risposto.';
      if(municipal){
        if(!pc||!ping||topology.hosts[source.target]!==destination)return;
        if(result.ok&&ripConfigured(last))verifiedMunicipalTargets.add(source.target);
        else verifiedMunicipalTargets.delete(source.target);
        updateFieldChecklist();
        if(!done()&&result.ok)status.textContent=`Collegamenti verificati: ${verifiedMunicipalTargets.size} di ${municipalPCs.length}.`;
        return;
      }
      if(staticField){
        if(pc&&destination===topology.hosts[localTargets[0]]){
          fieldChecks[index]=result.ok;
          save();
          updateFieldChecklist();
          if(result.ok&&!done()&&!fieldReady())status.textContent+=' Verifica il percorso anche dal PC dell’altra sede.';
        }
        return;
      }
      if(!pc||index!==0||destination!==topology.hosts[last])return;
      if(!done()&&diagnosis&&!ping&&!result.ok&&returnStop===1&&hasWrongRoute()){
        diagnosisProgress.traced=true;
        chapter.diagnosisProgress=diagnosisProgress;
        save();
      }
      if(!isLab||ping!==diagnosis){
        connectionChecked=result.ok&&ready();
        if(result.ok&&!done()&&!ready()){
          status.textContent=rip?'Verifica la configurazione RIP e consulta la tabella del Router A, poi ripeti il ping.':diagnosis
            ?'Controlla la tabella dopo la traccia del guasto e rimuovi la rotta errata.'
            :'Collegamento verificato. Rinomina il Router A, poi ripeti il ping.';
        }
      }
    }
    $('routing-form').addEventListener('submit',async event=>{
      event.preventDefault();
      if(input.readOnly)return;
      const raw=input.value.trim();
      if(!raw)return;
      remember(raw);
      histories.set(selected,[...activeHistory]);
      print(prompt()+(isLab?'':' ')+raw,true);
      input.value='';
      const {index,pc}=selected;
      const configMode=!['user','privileged'].includes(modes[index]);
      const typed=pc?raw:ReteZeroCli.normalize(raw,configMode);
      let [command,...parts]=typed.toLowerCase().split(/\s+/);
      let mode=modes[index];
      // do show … / do ping … dalle modalità di configurazione
      if(!pc&&configMode&&command==='do'&&['show','ping','traceroute'].includes(parts[0])){[command,...parts]=parts;mode='privileged';}
      const args=parts.join(' ');
      const portMatch=!isLab&&!pc&&/^interface gi0\/(\d+)$/.exec([command,...parts].join(' '));
      const range=!isLab&&!pc&&['global','port','range'].includes(mode)
        ?ReteZeroCli.portRange([command,...parts].join(' '),interfaces(topology,index).map((_,slot)=>slot)):null;
      const exec=mode==='user'||mode==='privileged';
      const readOnly=isLab&&done();
      const lockedMessage='% Prova già superata. Puoi consultare la configurazione ed eseguire le verifiche.';
      let changed=false;
      if(pc){
        if((command==='tracert'||((isLab||municipal)&&command==='ping'))&&parts.length===1)await runTrace(args,command==='ping');
        else if(command==='ipconfig'&&(!args||args==='/all')){
          const port=pcPort(selected);
          print(`IPv4 Address   ${pcHost(selected)}\nSubnet Mask    ${ReteZero.calculate(port.ip,port.prefix).mask}\nDefault Gateway ${port.ip}`);
          if(args==='/all')print('DNS Servers    '+pcDns(index));
        }else print(isLab||municipal?'% Usa ipconfig, ping <IP> o tracert <IP>.'
          :`% Per verificare il percorso, usa tracert ${topology.hosts[localTargets[0]]}.\nPer vedere la configurazione del PC, usa ipconfig oppure ipconfig /all.`);
      }else if(command==='traceroute'&&exec&&parts.length===1)runTrace(args);
      else if(command==='enable'&&!args&&mode==='user')modes[index]='privileged';
      else if(command==='disable'&&!args&&mode==='privileged')modes[index]='user';
      else if(mode==='privileged'&&command==='configure'&&args==='terminal')modes[index]='global';
      else if((command==='exit'||command==='end')&&!args&&mode==='global')modes[index]='privileged';
      else if(range){
        if(range.length){
          activePorts[index]=range[0];
          modes[index]='range';
          renderDevice();
        }else print(ReteZeroCli.invalidRange);
      }
      else if(portMatch&&['global','port','range'].includes(mode)){
        const slot=Number(portMatch[1]);
        if(interfaces(topology,index)[slot]){
          activePorts[index]=slot;
          modes[index]='port';
          renderDevice();
        }else print('% Interfaccia inesistente su questo router.');
      }
      else if((mode==='port'||mode==='range')&&!args&&(command==='exit'||command==='end')){
        modes[index]=command==='exit'?'global':'privileged';
        activePorts[index]=null;
        renderDevice();
      }
      else if(command==='show'&&args==='running-config'&&mode==='privileged'){
        const router=routers[index];
        print(['Building configuration...','!','hostname '+router.name,'!',
          ...interfaces(topology,index).flatMap(({ip,prefix},slot)=>[`interface GigabitEthernet0/${slot}`,` ip address ${ip} ${ReteZero.calculate(ip,prefix).mask}`,'!']),
          ...(router.rip?['router rip',...(router.rip.version===2?[' version 2']:[]),...router.rip.networks.map(network=>' network '+network),...(router.rip.noSummary?[' no auto-summary']:[]),'!']:[]),
          ...router.routes.map(route=>`ip route ${route.network} ${ReteZero.calculate(route.network,route.prefix).mask} ${route.next}`),
          'end'].join('\n'));
      }
      else if(command==='show'&&args==='ip interface brief'&&mode==='privileged'){
        const rows=interfaces(topology,index).map(({ip},slot)=>
          `GigabitEthernet0/${slot}`.padEnd(22)+ip.padEnd(17)+'up'.padEnd(23)+'up');
        print(['Interface             IP-Address       Status                 Protocol',...rows].join('\n'));
      }
      else if(rip&&mode==='global'&&command==='router'&&args==='rip'){
        if(readOnly)print(lockedMessage);
        else{
          routers[index].rip??={networks:[]};
          modes[index]='rip';
        }
      }
      else if(mode==='rip'){
        const config=routers[index].rip;
        if(command==='end'&&!args)modes[index]='privileged';
        else if(command==='exit'&&!args)modes[index]='global';
        else if(readOnly)print(lockedMessage);
        else if(command==='version'&&args==='2'){config.version=2;changed=true;}
        else if(command==='no'&&args==='auto-summary'){config.noSummary=true;changed=true;}
        else if(command==='network'&&parts.length===1&&ripNetworks(index).includes(args)){
          if(!config.networks.includes(args)){config.networks.push(args);changed=true;}
        }else if(municipal&&command==='network'){
          print('% Consulta la voce «Comandi RIP sul router del Municipio» nella scheda tecnica.');
        }else print('% Usa version 2, no auto-summary o network con una rete della scheda tecnica.');
        if(changed){ripInspected=false;verifiedMunicipalTargets.clear();}
      }
      else if(command==='show'&&args==='ip route'&&mode==='privileged'){
        print(routeTable(topology,routers,index));
        if(!readOnly&&rip&&index===0&&routers.every((_,routerIndex)=>ripConfigured(routerIndex))
          &&ripRoutes(topology,routers,index).some(route=>route.network===topology.lans[last]))ripInspected=true;
        if(!readOnly&&diagnosis&&index===1&&diagnosisProgress.traced&&hasWrongRoute()){
          diagnosisProgress.inspected=true;
          save();
        }
      }
      else if(command==='hostname'&&mode==='global'&&/^[a-z][a-z0-9-]{0,31}$/i.test(args)){
        if(readOnly)print(lockedMessage);
        else{
          routers[index].name=typed.split(' ')[1];
          renderDevice();
          if(isLab&&!diagnosis&&index===0)connectionChecked=false;
          save();
        }
      }else if(!rip&&mode==='global'&&((command==='ip'&&parts[0]==='route')||(command==='no'&&parts[0]==='ip'&&parts[1]==='route'))){
        const error=readOnly?lockedMessage:diagnosis&&!done()&&!diagnosisProgress.inspected
          ?'% Prima traccia il guasto dal PC A e consulta la tabella del router indicato.'
          :changeRoute(topology,routers,index,parts.slice(command==='ip'?1:2),command==='no');
        if(error)print(error);
        else changed=true;
      }else print('% Comando non valido in questa modalità.');
      if(changed){
        if(staticField){delete fieldChecks[0];delete fieldChecks[last];}
        save();
        connectionChecked=false;
        updateFieldChecklist();
        renderPath();
        status.textContent=municipal
          ?'Configurazione RIP aggiornata. Verifica con un ping dal PC del Sindaco e uno dal PC del Vicesindaco.'
          :isLab&&!diagnosis?'Tabella modificata. Ripeti il ping dal PC A.':'Tabella modificata. Esegui una nuova traccia dal PC di partenza.';
      }
      if(!input.isConnected||!$('building-dialog').open)return;
      updateRoutingInstruction();
      $('routing-prompt').textContent=prompt();
      input.focus({preventScroll:true});
    });
    $('routing-tools').addEventListener('click',()=>openCalculator());
    finish.addEventListener('click',()=>{
      if(isLab&&!done()){
        if(input.readOnly)return;
        if(!connectionChecked||!ready()||!trace(topology,routers,0,topology.hosts[last],true).ok){
          progress.textContent=diagnosis
            ?'Completa i passaggi e verifica il percorso dal PC A con tracert.'
            :'Completa i passaggi ed esegui un ping riuscito dal PC A verso il PC B.';
          return;
        }
        if(rip){chapter.ripComplete=true;chapter.trained=true;}
        else chapter[diagnosis?'diagnosisComplete':'labConfigured']=true;
        save();
        renderShell();
        const currentLesson=document.querySelector('.course-button[aria-current="step"]');
        currentLesson.firstChild.textContent='✓';
        const nextLesson=currentLesson.nextElementSibling;
        if(nextLesson?.classList.contains('course-button')){
          nextLesson.disabled=false;
          nextLesson.classList.remove('locked');
        }
        document.querySelector('.school-seal strong').textContent=`${routingLessonResults(chapter).filter(Boolean).length} / ${routingLessons.length}`;
        document.querySelector('.practice-status').textContent='SUPERATA ✓';
        finish.firstChild.nodeValue=rip?'Vai alla mappa ':'Continua ';
        updateRoutingInstruction();
        if(rip)scheduleSchoolMessage(chapter,0);
        return;
      }
      if(isLab&&!rip){
        renderRouting(true,0,lessonIndex+1);
        document.querySelector('.course-button[aria-current]').focus();
        return;
      }
      if(done()){
        closeBuilding();
        if(isLab&&rip&&!chapter.complete){
          scheduleSchoolDispatch(routingRequest,()=>state.routing===chapter&&!chapter.complete);
        }
        return;
      }
      if(municipal){
        if(!ripConfigured(last)||!municipalPCs.every(({host,target})=>verifiedMunicipalTargets.has(target)
          &&trace(topology,routers,last,topology.hosts[target],true,host).ok))return;
        chapter.municipalComplete=true;
        chapter.municipalMedalPending=true;
        state.vlanMorningPending=true;
      }else if(staticField){
        if(!fieldReady())return;
        chapter.complete=true;
        chapter.municipalDispatchPending=true;
      }
      save();
      renderShell();
      closeBuilding();
      if(municipal)showMunicipalCompletion();
      else showRoutingCompletion(chapter);
    });
    finish.disabled=!isLab&&!done();
    if(done())finish.firstChild.nodeValue=isLab&&!rip?'Continua ':'Vai alla mappa ';
    renderPath();
    renderDevice();
    updateRoutingInstruction();
    updateFieldChecklist();
  }
  function showCalculatorReference(show){
    $('calc-panel').inert=show;
    $('calc-cli-reference').inert=!show;
    $('calc-title').textContent=show?'Comandi CLI':'Banco di calcolo';
    $('calc-description').textContent=show
      ?'Sintassi e modalità dei prompt di Rete Zero.'
      :calculatorGuided()
        ?'Converte un indirizzo IPv4 in binario e separa i bit di rete da quelli di host.'
        :'Calcola la sottorete a partire da un indirizzo IPv4 e dal suo prefisso.';
    const toggle=$('toggle-cli-reference');
    toggle.setAttribute('aria-expanded',String(show));
    toggle.firstChild.textContent=show?'Banco di calcolo ':'Comandi CLI ';
    $('calculator-dialog').scrollTop=0;
  }
  const cliReferenceAvailability={
    'data-routing-command':nextDayStarted,
    'data-dhcp-command':dhcpAvailable,
    'data-app-command':appSchoolAvailable,
    'data-transfer-command':transferSchoolAvailable,
    'data-acl-command':aclAvailable,
    'data-nat-command':natAvailable,
    'data-security-command':securityAvailable,
    'data-wifi-command':wifiChapter.available,
    'data-ipv6-command':ipv6Chapter.available,
    'data-vpn-command':vpnChapter.available
  };
  function cliReferenceUnlocked(entry){
    return Object.entries(cliReferenceAvailability).every(([attribute,available])=>!entry.hasAttribute(attribute)||available());
  }
  // Finché le prove e gli interventi sul subnetting del capitolo 1 non sono chiusi,
  // il banco mostra solo i bit: rete, maschera, broadcast e host li calcola lo studente.
  const calculatorGuided=()=>!districtRestored();
  function openCalculator(example){
    for(const [id,available] of [['cli-acl-tab',aclAvailable],['cli-nat-tab',natAvailable],['cli-security-tab',securityAvailable],['cli-wifi-tab',wifiChapter.available],['cli-ipv6-tab',ipv6Chapter.available],['cli-vpn-tab',vpnChapter.available]]){
      const tab=$(id);
      tab.hidden=!available();
      if(tab.hidden&&tab.getAttribute('aria-selected')==='true')$('cli-pc-tab').click();
    }
    const reference=$('calc-cli-reference');
    const chapterEntries=Object.keys(cliReferenceAvailability).map(attribute=>'['+attribute+']').join(',');
    for(const entry of reference.querySelectorAll(chapterEntries))entry.hidden=!cliReferenceUnlocked(entry);
    for(const picker of reference.querySelectorAll('.cli-mode-picker')){
      const current=picker.querySelector('[aria-pressed="true"]');
      (current.hidden?picker.querySelector('button'):current).click();
    }
    if(example&&!calculatorGuided()){$('calc-ip').value=example.ip;$('calc-prefix').value=String(example.prefix);}
    $('calculator-form').querySelector('[type="submit"]').firstChild.textContent=calculatorGuided()?'Mostra i bit ':'Calcola la sottorete ';
    showCalculatorReference(false);
    calculate();
    if(!$('calculator-dialog').open)$('calculator-dialog').showModal();
  }
  $('close-calculator').addEventListener('click',()=>$('calculator-dialog').close());
  $('toggle-cli-reference').addEventListener('click',()=>showCalculatorReference($('calc-cli-reference').inert));
  const cliTabs=[...$('calc-cli-reference').querySelectorAll('[role="tab"]')];
  function selectCliTab(selected){
    for(const tab of cliTabs){
      const active=tab===selected;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      $(tab.getAttribute('aria-controls')).inert=!active;
    }
  }
  cliTabs.forEach(tab=>{
    tab.addEventListener('click',()=>selectCliTab(tab));
    tab.addEventListener('keydown',event=>{
      const visible=cliTabs.filter(tab=>!tab.hidden);
      const index=visible.indexOf(tab);
      const destinations={
        ArrowLeft:(index+visible.length-1)%visible.length,
        ArrowRight:(index+1)%visible.length,
        Home:0,
        End:visible.length-1
      };
      if(!Object.hasOwn(destinations,event.key))return;
      event.preventDefault();
      const next=visible[destinations[event.key]];
      selectCliTab(next);
      next.focus();
    });
  });
  for(const panel of $('calc-cli-reference').querySelectorAll('.cli-device-panel')){
    const list=panel.querySelector('.cli-command-list');
    const filters=panel.querySelectorAll('.cli-mode-picker button');
    for(const filter of filters){
      filter.addEventListener('click',()=>{
        const targets=filter.getAttribute('aria-controls').split(/\s+/);
        for(const section of list.children){
          section.hidden=!cliReferenceUnlocked(section)||(!targets.includes(list.id)&&!targets.includes(section.id));
        }
        for(const button of filters){
          button.setAttribute('aria-pressed',String(button===filter));
        }
      });
    }
  }
  for(const id of ['cli-acl-open-pc','cli-nat-open-pc','cli-security-open-pc','cli-wifi-open-pc','cli-ipv6-open-pc','cli-vpn-open-pc'])$(id)?.addEventListener('click',()=>{
    selectCliTab($('cli-pc-tab'));
    const list=$('cli-pc-commands');
    $('cli-pc-panel').querySelector('[aria-controls="cli-pc-commands"]').click();
    list.focus({preventScroll:true});
    list.scrollTop+=$('cli-pc-verify').getBoundingClientRect().top-list.getBoundingClientRect().top;
  });
  $('calculator-form').addEventListener('submit',event=>{event.preventDefault();calculate();});
  $('calc-prefix').addEventListener('change',calculate);
  function calculate(){
    const input=$('calc-ip');
    const prefixInput=$('calc-prefix');
    const prefixValid=prefixInput.validity.valid;
    const result=prefixValid ? ReteZero.calculate(input.value,prefixInput.valueAsNumber) : null;
    const target=$('calculator-results');
    prefixInput.setAttribute('aria-invalid',String(!prefixValid));
    input.setAttribute('aria-invalid',String(prefixValid&&!result));
    if(!result){
      const message=prefixValid
        ?'Indirizzo non valido. Inserisci quattro numeri tra 0 e 255, separati da punti.'
        :'Inserisci un prefisso intero da /0 a /32.';
      target.innerHTML=`<p class="feedback error">${message}</p>`;
      return;
    }
    if(calculatorGuided()){
      target.innerHTML=`${binaryView(result)}
        <p class="gateway-note">Durante le prove sul subnetting il banco non mostra rete, maschera, broadcast e host: ricavali tu dai bit. Il calcolo completo si sblocca quando hai ripristinato il distretto.</p>`;
      return;
    }
    const entries=[
      ['Indirizzo di rete',result.network],['Maschera di sottorete',result.mask],
      ['Broadcast',result.broadcast??'Non previsto'],['Primo host',result.first],
      ['Ultimo host',result.last],['Host utilizzabili',result.hosts.toLocaleString('it-IT')]
    ];
    target.innerHTML=`
      <dl class="calc-result-grid">
        ${entries.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}
      </dl>
      ${binaryView(result,true)}
      <p class="gateway-note">Per il gateway predefinito, usa l’indirizzo dell’interfaccia del router collegata alla sottorete.</p>`;
  }
  function binaryView(result,withNote=false){
    const octets=result.binary.match(/.{8}/g).map((octet,index)=>{
      const digits=[...octet].map((bit,offset)=>{
        const type=index*8+offset<result.prefix?'network':'host';
        return `<span class="${type}-bit">${bit}</span>`;
      }).join('');
      return `<span class="binary-octet">${digits}</span>`;
    }).join('');
    return `
      <section class="binary-view" aria-labelledby="calc-binary-title">
        <div class="binary-heading">
          <h3 id="calc-binary-title" class="eyebrow">INDIRIZZO IN BINARIO</h3>
          <ul class="binary-legend" aria-label="Legenda">
            <li class="network-bit">Rete · ${result.prefix} bit</li>
            <li class="host-bit">Host · ${32-result.prefix} bit</li>
          </ul>
        </div>
        <div class="binary-digits" role="img" aria-label="${result.binary.match(/.{8}/g).join(' ')}">${octets}</div>
        ${withNote?`<p>${result.note}</p>`:''}
      </section>`;
  }
  const requestsDialog=$('requests-dialog');
  const requestDate=new Intl.DateTimeFormat('it-IT',{weekday:'long',day:'numeric',month:'long'});
  function renderRequests(){
    const done=requestsDone(),upcoming=Array.from({length:requests.total},(_,index)=>index).find(index=>!requestOpen(index));
    const arrival=index=>requestReleaseDate(index)>new Date()?requestDate.format(requestReleaseDate(index)):'presto';
    $('requests-summary').textContent=`Risolte: ${done} su ${requests.total}. `+(upcoming===undefined?'Sono tutte aperte.':requestsPreview?'Prova in locale: le date non contano.':`La prossima arriva ${arrival(upcoming)}.`);
    $('requests-list').replaceChildren(...Array.from({length:requests.total},(_,index)=>{
      const mission=requests.missions[index],open=requestOpen(index),complete=requestDone(index);
      const item=document.createElement('li'),card=document.createElement(open?'button':'div');
      card.className='request-card'+(complete?' is-done':open?'':' is-closed');
      const copy=document.createElement('span');
      copy.append(Object.assign(document.createElement('strong'),{textContent:open?mission.title:'In arrivo'}),
        Object.assign(document.createElement('small'),{textContent:open?mission.info+' · '+mission.level:arrival(index)}));
      card.append(Object.assign(document.createElement('span'),{className:'request-number',textContent:complete?'✓':open?String(index+1).padStart(2,'0'):'◇'}),copy);
      if(open){
        card.type='button';
        card.append(Object.assign(document.createElement('span'),{className:'request-state',textContent:complete?'Risolta':state.richieste?.field[index]?.started?'In corso':'Aperta'}));
        card.onclick=()=>chooseRequest(index);
      }
      item.append(card);
      return item;
    }));
  }
  function chooseRequest(index){
    const {notice}=requests.missions[index];
    (state.richieste??={passed:[],labs:[],field:[]}).active=index;
    save();
    requestsDialog.close();
    renderShell();
    openPhone(notice,{withHistory:true,throughFocused:true});
  }
  $('city-requests').addEventListener('click',()=>{
    renderRequests();
    requestsDialog.showModal();
    if((state.requestsSeen??0)>=openRequests())return;
    state.requestsSeen=openRequests();
    save();
    renderShell();
  });
  $('close-requests').addEventListener('click',()=>requestsDialog.close());
  const restartDialog=$('restart-dialog'),restartForm=$('restart-form');
  const confirmRestart=$('confirm-restart');
  const canRestartChapter=chapter=>['1','2','3','4','5','6','7','8','9','10','11','12','13'].includes(chapter)&&Number(chapter)<=highestChapter();
  function renderRestartEffect(){
    const chapter=Number(restartForm.elements.chapter.value);
    $('restart-effect').textContent=!chapter?'Il capitolo scelto e quelli successivi si azzerano.'
      :chapter===1?'Si azzerano tutti i progressi di gioco.'
      :chapter===13?(requestsAvailable()?'Si azzerano il finale e le richieste della città.':'Si azzera il finale.')+' I capitoli precedenti restano completati.'
      :`Si azzerano il capitolo ${chapter} e i successivi. Quelli precedenti risultano completati.`;
  }
  $('reset-progress').addEventListener('click',()=>{
    restartForm.reset();
    confirmRestart.disabled=true;
    for(const option of restartForm.elements.chapter){
      option.disabled=!canRestartChapter(option.value);
      option.closest('label').hidden=option.disabled;
    }
    renderRestartEffect();
    restartDialog.showModal();
  });
  restartForm.addEventListener('change',()=>{
    confirmRestart.disabled=!restartForm.elements.chapter.value;
    renderRestartEffect();
  });
  $('cancel-restart').addEventListener('click',()=>restartDialog.close());
  restartForm.addEventListener('submit',event=>{
    event.preventDefault();
    const chapter=new FormData(restartForm).get('chapter');
    if(!canRestartChapter(chapter))return;
    state.highestChapter=highestChapter();
    rememberChapterPrerequisites();
    for(const timer of [dispatchTimer,fieldTimer,nextDayTimer,vlanMorningTimer,dhcpBriefingTimer,appBriefingTimer])window.clearTimeout(timer);
    dispatchTimer=fieldTimer=nextDayTimer=vlanMorningTimer=dhcpBriefingTimer=appBriefingTimer=undefined;
    phoneHasFinalReport=phoneHasGraduation=false;
    deliveredMessages.clear();
    if(chapter!=='1')restoreChapterPrerequisites(Number(chapter));
    delete state.richieste;
    delete state.coordinatorMedal;
    for(const {key,number,rules} of latestChapters){
      delete state[key];
      if(chapter!==String(number))continue;
      resetPhoneRead(rules.intro);
      save();
      restartDialog.close();
      renderShell();
      openPhone(rules.intro,{withHistory:true});
      return;
    }
    delete state.security;
    if(chapter==='9'){
      resetPhoneRead(security.intro);
      save();
      restartDialog.close();
      renderShell();
      openPhone(security.intro,{withHistory:true});
      return;
    }
    delete state.nat;
    if(chapter==='8'){
      resetPhoneRead(nat.intro);
      save();
      restartDialog.close();
      renderShell();
      openPhone(nat.intro,{withHistory:true});
      return;
    }
    delete state.acl;
    if(chapter==='7'){
      resetPhoneRead(acl.intro);
      save();
      restartDialog.close();
      renderShell();
      openPhone(acl.intro,{withHistory:true});
      return;
    }
    delete state.transferSchool;
    delete state.transferField;
    if(chapter==='6'){
      resetPhoneRead(transferSchoolMessage);
      save();
      restartDialog.close();
      renderShell();
      openPhone(transferSchoolMessage,{withHistory:true});
      return;
    }
    delete state.appSchool;
    delete state.appField;
    if(chapter==='5'){
      resetPhoneRead(appSchoolMessage);
      save();
      restartDialog.close();
      renderShell();
      openPhone(appSchoolMessage,{withHistory:true});
      return;
    }
    if(chapter==='4'){
      delete state.dhcp;
      resetPhoneRead(dhcpSchoolMessage);
      save();
      restartDialog.close();
      renderShell();
      openPhone(dhcpSchoolMessage,{withHistory:true});
      return;
    }
    delete state.dhcp;
    if(chapter==='3'){
      delete state.vlan;
      state.vlanMorningPending=true;
      deliveredMessages.delete(messageKey(vlanSchoolMessage));
      resetPhoneRead();
      save();
      restartDialog.close();
      renderShell();
      scheduleVlanMorning();
      return;
    }
    delete state.graduationPending;
    if(chapter==='2'){
      delete state.routing;
      delete state.vlan;
      delete state.vlanMorningPending;
      state.nextDayStage=1;
    }else{
      const {avatar,badgeName,badgeAge,highestChapter,restartCheckpoint}=state;
      state={curriculum:curriculumVersion,completed:0,studied:[],drafts:{},lessonDrafts:{},nextDayStage:0,avatar,badgeName,badgeAge,highestChapter,restartCheckpoint};
    }
    resetPhoneRead(chapter==='1'?welcomeMessage:undefined);
    save();
    restartDialog.close();
    renderShell();
    if(chapter==='2')scheduleNextDay();
    else scheduleWelcomeMessage();
  });
  $('toggle-instructions').addEventListener('click',()=>{
    const panel=$('instructions-panel'),button=$('toggle-instructions'),collapsed=panel.classList.toggle('collapsed');
    button.textContent=collapsed?'+':'−';button.setAttribute('aria-expanded',String(!collapsed));button.setAttribute('aria-label',collapsed?'Espandi istruzioni':'Riduci istruzioni');
  });
  if(dhcpAvailable()&&dhcpTrained()&&!state.dhcp.libraryPreviouslyUnlocked&&!state.dhcp.complete&&!state.dhcp.field&&state.dhcp.briefingPending===undefined){
    state.dhcp.briefingPending=true;
    save();
  }
  if(!state.phoneRead){
    // A saved campaign without read receipts already knows its history.
    const pendingMessages=new Set([
      !state.welcomeRead&&welcomeMessage,
      state.graduationPending&&graduationMessage,
      awaitingFinalReport()&&phoneMessages().at(-1),
      municipalDispatchPending()&&routingComplete,
      municipalMedalPending()&&municipalReport,
      vlanMedalPending()&&vlanDoneMessage,
      restoreChapterFour&&!startChapterFour&&!appPreview&&dhcpSchoolMessage,
      appSchoolAvailable()&&appSchoolMessage,
      appFieldAvailable()&&!state.appField?.sportsComplete&&(state.appField?.published?sportsRequest:marketWebRequest),
      appMedalPending()&&appFieldDoneMessage,
      transferSchoolAvailable()&&!transferSchoolTrained()&&transferSchoolMessage,
      transferSchoolTrained()&&transferNextMessage(),
      aclAvailable()&&!aclTrained()&&acl.intro,
      natAvailable()&&!natTrained()&&nat.intro,
      securityAvailable()&&!securityTrained()&&security.intro,
      ...latestChapters.map(({available,trained,rules})=>available()&&!trained()&&rules.intro),
      state.dhcp?.complete&&!state.dhcp?.marketPoolFixed&&marketRequest,
      resumeDayThree&&!resumeAfterSchool&&schoolUpdate
    ]);
    for(const message of phoneMessages())if(!pendingMessages.has(message))readMessages.add(messageKey(message));
    storeReadMessages();
    save();
  }
  renderShell();
  if(aclAvailable()&&aclFieldOpen()&&!aclDone(0)&&!state.acl.westLocated)highlightFirstAclMission();
  // La prova del capitolo parte dalla città con il messaggio di Elena, come nel gioco.
  const latestPreview=requestsPreview?null:finalePreview?finaleChapter:vpnPreview?vpnChapter:ipv6Preview?ipv6Chapter:wifiPreview?wifiChapter:null;
  if(latestPreview?.available()&&!latestPreview.passed()&&!latestPreview.rules.missions.some((_,index)=>latestPreview.done(index))){
    resetPhoneRead(latestPreview.rules.intro);
    save();
    openPhone(latestPreview.rules.intro,{withHistory:true});
  }else if(securityPreview&&securityAvailable()&&!securityPassed()){
    resetPhoneRead(security.intro);
    save();
    openPhone(security.intro,{withHistory:true});
  }else if(natPreview&&natAvailable()&&!natPassed()){
    resetPhoneRead(nat.intro);
    save();
    openPhone(nat.intro,{withHistory:true});
  }else if(startChapterFive||startChapterSix||(aclPreview&&!hasSavedCampaign)){
    save();
    openBuilding('school');
  }else if(startChapterFour){
    save();
    if(!dhcpBriefingPending())openBuilding('school');
  }else if(restoreChapterFour&&!appPreview){
    save();
    openPhone(dhcpSchoolMessage,{withHistory:true});
  }else if(startChapterThree){
    openBuilding('school');
  }else if(previewSchoolEnding){
    openBuilding('school');
    activeLesson=lessons.length-1;
    renderSchool();
    celebrateSchoolCompletion();
  }else if(previewRoutingEnding){
    openBuilding('hospital');
  }else if(previewVlsmEnding){
    openBuilding('rescue',false,3);
  }else scheduleDispatch();
  scheduleFieldDispatch();
  scheduleNextDay();
  if(appMedalPending())showAppFieldCompletion();
  const medalChapter=latestChapters.find(({complete,medalField})=>complete()&&medalField());
  if(medalChapter)showChapterCompletion(medalChapter);
  else if(state.security?.field.at(-1)?.medalPending&&securityComplete())showSecurityCompletion();
  else if(natDone(0)&&state.nat.field[0].medalPending)showNatCompletion();
  else if(aclDone(1)&&state.acl.field[1].medalPending)showAclCompletion();
  else if(transferSchoolTrained()&&state.transferField?.[1]?.medalPending)showTransferFieldCompletion();
  else if(dhcpMedalPending())showMarketCompletion();
  else if(vlanMedalPending())showVlanCompletion();
  else if(municipalMedalPending())showMunicipalCompletion();
  else if(municipalDispatchPending())showRoutingCompletion(state.routing);
  else if(resumeDayThree&&!resumeAfterSchool)openPhone();
  else celebrateCoordinator();
  scheduleWelcomeMessage();
  scheduleVlanMorning();
  scheduleDhcpBriefing();
  scheduleAppBriefing();
  if(replayMunicipio&&nextDayStarted()&&state.routing?.ripComplete&&state.routing.complete)openBuilding('townhall');
  if(location.hash==='#fine-aggiornamento'){
    history.replaceState(null,'',location.href.split('#')[0]);
    if(nextDayStarted()&&state.routing?.ripComplete){
      openBuilding('school');
      scheduleSchoolMessage(state.routing);
    }
  }
  if(location.protocol==='file:'){document.querySelector('[data-games-home]').href=new URL('../../index.html',location.href).href;}else{
    const hub=new URL('../../index.html',location.href);fetch(hub,{cache:'no-store'}).then(response=>response.ok?response.text():'').then(html=>{if(html.includes('<meta name="games-hub" content="informatica-in-gioco">'))document.querySelector('[data-games-home]').href=hub.href;}).catch(()=>{});
  }
})();
