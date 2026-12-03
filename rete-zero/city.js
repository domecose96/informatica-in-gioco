/* Città WebGL locale. Nessuna risorsa di rete richiesta durante il gioco. */
(function(root){
'use strict';
root.RZCity = function(host, markers, onEnter, onLocate){
  const buildings=RZData.buildings;
  const isEastSite=id=>['library','network-centre','market','sports-centre'].includes(id);
  const eastSiteComplete=(id,dhcp,appField)=>Boolean(id==='library'?dhcp?.complete:id==='network-centre'?dhcp?.marketPoolFixed
    :id==='sports-centre'?appField?.sportsComplete:appField?appField.published:dhcp?.marketComplete);
  const markerNumbers={school:'01',hospital:'02',rescue:'03',townhall:'04',services:'05',library:'06','network-centre':'07',market:'08','sports-centre':'09',hq:'HQ'};
  const placesToggle=document.getElementById('map-places-toggle');
  const placesPanel=document.getElementById('map-places');
  const placesList=document.getElementById('map-places-list');
  const places=new Map();
  let engine=null,located=null,pendingFocus=null;
  const buttons=new Map(),discovered=new Set(['school']);
  function setPlacesOpen(open){
    placesPanel.hidden=!open;
    placesToggle.setAttribute('aria-expanded',String(open));
  }
  function closePlaces(){
    setPlacesOpen(false);
    placesToggle.focus();
  }
  function selectPlace(id){
    if(located){
      buttons.get(located).classList.remove('located');
      places.get(located).button.removeAttribute('aria-current');
    }
    located=id;
    if(id){
      buttons.get(id).classList.add('located');
      places.get(id).button.setAttribute('aria-current','location');
    }
  }
  function locatePlace(id){
    setPlacesOpen(false);
    selectPlace(id);
    onLocate?.();
    if(engine&&!host.hidden){
      host.focus({preventScroll:true});
      pendingFocus=id;
      engine.locate(id);
    }else buttons.get(id).focus();
  }
  placesToggle.addEventListener('click',()=>setPlacesOpen(placesPanel.hidden));
  document.getElementById('map-places-close').addEventListener('click',closePlaces);
  document.addEventListener('pointerdown',event=>{
    if(!placesPanel.hidden&&!placesPanel.contains(event.target)&&!placesToggle.contains(event.target))setPlacesOpen(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!placesPanel.hidden&&!document.querySelector('dialog[open]')){
      event.preventDefault();
      closePlaces();
    }
  });
  for(const [id,number] of Object.entries(markerNumbers)){
    const site=buildings.find(site=>site.id===id);
    const item=document.createElement('li');
    item.hidden=id!=='school';
    const button=document.createElement('button');
    button.type='button';
    button.dataset.place=id;
    button.innerHTML='<span class="map-place-number"></span><span class="map-place-copy"><strong></strong><small></small></span><i class="legend-ring" aria-hidden="true"></i>';
    button.firstElementChild.textContent=number;
    button.querySelector('strong').textContent=site.name;
    const detail=button.querySelector('small');
    const ring=button.lastElementChild;
    button.addEventListener('click',()=>locatePlace(id));
    item.append(button);
    placesList.append(item);
    places.set(id,{item,button,detail,ring});
  }
  buildings.forEach(site=>{
    const button=document.createElement('button');
    button.type='button';button.className='city-marker '+site.kind;button.dataset.building=site.id;
    button.innerHTML='<span class="marker-symbol" aria-hidden="true"></span><span class="marker-copy"><strong></strong><small></small></span><span class="marker-arrow" aria-hidden="true">↗</span>';
    button.querySelector('strong').textContent=site.name;
    button.querySelector('.marker-symbol').textContent=markerNumbers[site.id];
    button.hidden=site.id!=='school';button.addEventListener('click',()=>{if(!discovered.has(site.id))return;engine?.travel(site.id);onEnter(site.id);});
    markers.append(button);buttons.set(site.id,button);
  });
  function fallback(){
    host.hidden=true;markers.classList.add('flat');document.getElementById('map-fallback').hidden=false;
    document.querySelector('.navigation-tools').hidden=true;document.getElementById('compass-reset').hidden=true;document.querySelector('.map-instructions').hidden=true;
  }
  try {
    if(!root.THREE)throw new Error('Motore 3D non disponibile');
    const T=THREE, scene=new T.Scene();
    scene.background=new T.Color();
    scene.fog=new T.FogExp2(scene.background,.0038);
    const {cameraLimits,createLayout}=RZSpatial,layout=createLayout(),treeCandidates=[];
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(root.devicePixelRatio||1,1.7));
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
    host.append(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
    const camera=new T.PerspectiveCamera(43,1,.1,750);
    const hemi=new T.HemisphereLight(0xdaf3f5,0x668a79,1.9);scene.add(hemi);
    const sun=new T.DirectionalLight(0xffe4be,2.8);sun.position.set(-48,90,40);sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,far:200});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;scene.add(sun);
    const fill=new T.DirectionalLight(0xb5d4f3,1.2);fill.position.set(20,10,-15);scene.add(fill);
    const city=new T.Group();scene.add(city);
    const cache=new Map();
    function mat(color,extra={}){const key=color+JSON.stringify(extra);if(!cache.has(key))cache.set(key,new T.MeshStandardMaterial({color,roughness:.82,...extra}));return cache.get(key);}
    function box(parent,x,y,z,w,h,d,color,options={}){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color,options));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
    function cylinder(parent,x,y,z,r,h,color,segments=16,top=r){const mesh=new T.Mesh(new T.CylinderGeometry(top,r,h,segments),mat(color));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
    function tree(x,z,size=1){treeCandidates.push({x,z,size});}
    function renderTree(x,z,size=1,parent=city){const trunk=cylinder(parent,x,.55,z,.10,.9,'#88765a',6);trunk.castShadow=false;const crown=new T.Mesh(new T.IcosahedronGeometry(.75*size,1),mat('#789b7c'));crown.position.set(x,1.4*size,z);crown.scale.y=1.3;parent.add(crown);crown.castShadow=true;}
    // I due quartieri condividono le strade est-ovest.
    const roadsX=[-36,-15,15,36],roadsZ=[-29,-8,14,32];
    const districtWidth=92,districtDepth=78,eastWidth=40;
    const eastCenter=(districtWidth+eastWidth)/2;
    const eastRoadsX=[roadsX.at(-1),58,80];
    const asphalt='#6d8380';
    const roundabout={x:80,z:14,radius:4.15};
    const eastEdge=eastCenter+eastWidth/2;
    const eastLandmarks=[
      {id:'market',x:69,z:3,width:12,depth:10},
      {id:'sports-centre',x:47,z:23,width:14,depth:12}
    ];
    const playground={x:25,z:3,width:14,depth:14};
    const nearEastDistrict=(x,z)=>x>=districtWidth/2&&x<=eastEdge+6&&Math.abs(z)<=districtDepth/2+5;
    let eastOpen=false;
    const riverX=z=>Math.sin(z*.09)*1.35;
    const fountainZ=8.2,fountainX=riverX(fountainZ)+5.7;
    const [hqX,hqZ]=buildings.find(site=>site.id==='hq').position;
    const hqParking=[hqX,hqZ+3];
    const hqAccess=[roadsX[2],hqParking[1]];
    // L'area operativa è immersa in un tessuto urbano neutro, senza bordo del plastico.
    const contextRoadsX=[...roadsX,...eastRoadsX.slice(1)],contextRoadsZ=[...roadsZ];
    for(let x=-57;x>-210;x-=21)contextRoadsX.push(x);
    for(let x=eastRoadsX.at(-1)+21;x<210;x+=21)contextRoadsX.push(x);
    for(let v=50;v<180;v+=18)contextRoadsZ.push(-v,v);
    const contextCanvas=document.createElement('canvas');contextCanvas.width=2048;contextCanvas.height=1770;const gc=contextCanvas.getContext('2d');
    const gx=x=>(x+215)/430*2048,gz=z=>(z+186)/372*1770;
    gc.fillStyle='#c6ccca';gc.fillRect(0,0,2048,1770);
    gc.fillStyle='#b2bab7';for(const x of contextRoadsX)gc.fillRect(gx(x-1.8),0,3.6/430*2048,1770);for(const z of contextRoadsZ)gc.fillRect(0,gz(z-1.8),2048,3.6/372*1770);
    const contextTexture=new T.CanvasTexture(contextCanvas);contextTexture.colorSpace=T.SRGBColorSpace;contextTexture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);
    const contextFloor=new T.Mesh(new T.PlaneGeometry(430,372),new T.MeshStandardMaterial({map:contextTexture,roughness:1}));contextFloor.rotation.x=-Math.PI/2;contextFloor.position.y=-.2;contextFloor.receiveShadow=true;city.add(contextFloor);
    function addDistrictGround(parent,centerX,width,districtRoads,labels=[]){
      const east=centerX>0;
      const sidewalkHalfWidth=2.2;
      const groundCanvas=document.createElement('canvas');groundCanvas.width=Math.round(2048*width/districtWidth);groundCanvas.height=1736;
      const ctx=groundCanvas.getContext('2d'),sx=groundCanvas.width/width,sz=1736/districtDepth;
      const px=x=>(x-centerX+width/2)*sx,pz=z=>(z+districtDepth/2)*sz;
      ctx.fillStyle='#bdcbb4';ctx.fillRect(0,0,groundCanvas.width,1736);
      // Piazze e lotti: un fondale cartografico ad alta risoluzione, con ombre reali.
      for(let x=east?43:-45;x<centerX+width/2-2;x+=11)for(let z=-38;z<38;z+=11){ctx.fillStyle=(Math.round(x+z)%3===0)?'#b3c5a9':'#c5cdb6';ctx.fillRect(px(x),pz(z),10*sx,10*sz);}
      ctx.fillStyle='#d5d9c9';
      for(const x of districtRoads)ctx.fillRect(px(x-sidewalkHalfWidth),0,2*sidewalkHalfWidth*sx,1736);
      for(const z of roadsZ)ctx.fillRect(0,pz(z-sidewalkHalfWidth),groundCanvas.width,2*sidewalkHalfWidth*sz);
      ctx.fillStyle=asphalt;
      for(const x of districtRoads)ctx.fillRect(px(x-1.5),0,3*sx,1736);
      for(const z of roadsZ)ctx.fillRect(0,pz(z-1.5),groundCanvas.width,3*sz);
      ctx.strokeStyle='#d2d8bc';ctx.lineWidth=1.2;ctx.setLineDash([14,18]);for(const x of districtRoads){ctx.beginPath();ctx.moveTo(px(x),0);ctx.lineTo(px(x),1736);ctx.stroke();}for(const z of roadsZ){ctx.beginPath();ctx.moveTo(0,pz(z));ctx.lineTo(groundCanvas.width,pz(z));ctx.stroke();}ctx.setLineDash([]);
      ctx.fillStyle='#e5e4ce';for(const x of districtRoads)for(const z of roadsZ){
        if(east&&x===roundabout.x&&z===roundabout.z)continue;
        for(let i=0;i<5;i++){ctx.fillRect(px(x-1.15+i*.47),pz(z-2.5),.23*sx,.65*sz);ctx.fillRect(px(x-1.15+i*.47),pz(z+1.85),.23*sx,.65*sz);
        if(east){
          ctx.fillRect(px(x-2.5),pz(z-1.15+i*.47),.65*sx,.23*sz);
          ctx.fillRect(px(x+1.85),pz(z-1.15+i*.47),.65*sx,.23*sz);
        }
      }}
      if(east){
        const {x,z,radius}=roundabout;
        for(const [size,color] of [[radius+.5,'#d5d9c9'],[radius,asphalt]]){
          ctx.fillStyle=color;
          ctx.beginPath();ctx.ellipse(px(x),pz(z),size*sx,size*sz,0,0,Math.PI*2);ctx.fill();
        }
        // Restore the four links over the central kerb where they meet the roundabout.
        ctx.fillStyle=asphalt;
        for(const side of [-1,1]){
          ctx.fillRect(px(x+side*radius-.5),pz(z-1.5),1*sx,3*sz);
          ctx.fillRect(px(x-1.5),pz(z+side*radius-.5),3*sx,1*sz);
        }
      }
      ctx.fillStyle='#869e8d';ctx.font='500 17px monospace';for(const [label,x,z] of labels)ctx.fillText(label,px(x),pz(z));
      const groundTexture=new T.CanvasTexture(groundCanvas);groundTexture.colorSpace=T.SRGBColorSpace;groundTexture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);
      const ground=new T.Mesh(new T.PlaneGeometry(width,districtDepth),new T.MeshStandardMaterial({map:groundTexture,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(centerX,-.13,0);ground.receiveShadow=true;parent.add(ground);
    }
    addDistrictGround(city,0,districtWidth,roadsX,[
      ['QUARTIERE GALILEI',-34,-33],['BORGO SAN LUCA',17,-33],
      ['CENTRO STORICO',-34,36],['DISTRETTO EST',17,36]
    ]);
    const riverShape=new T.Shape();for(let z=-39;z<=39;z+=1){const x=riverX(z)-2.5;if(z===-39)riverShape.moveTo(x,z);else riverShape.lineTo(x,z);}for(let z=39;z>=-39;z-=1)riverShape.lineTo(riverX(z)+2.5,z);riverShape.closePath();
    const river=new T.Mesh(new T.ShapeGeometry(riverShape),mat('#739fa3',{metalness:.15,roughness:.35}));river.rotation.x=Math.PI/2;river.position.y=-.08;river.material.side=T.DoubleSide;city.add(river);
    const groundY=-.13,deckY=.94,bridgeSpan=3.15,bridgeEnd=6.3;
    function bridgeHeight(offset){
      const ramp=T.MathUtils.clamp((bridgeEnd-Math.abs(offset))/(bridgeEnd-bridgeSpan),0,1);
      return T.MathUtils.lerp(groundY,deckY,ramp);
    }
    function bridgeOffset(x,z){
      const crossing=roadsZ.find(road=>Math.abs(z-road)<=1.55);
      if(crossing===undefined)return 0;
      return bridgeHeight(x-riverX(crossing))-groundY;
    }
    const bridgeWidth=4.4,bridgeThickness=.24;
    const bridgeConcrete='#c6bfa9';
    const bridgeCanvas=document.createElement('canvas');
    bridgeCanvas.width=512;bridgeCanvas.height=128;
    const bridgePaint=bridgeCanvas.getContext('2d');
    const bridgeScaleX=bridgeCanvas.width/(2*bridgeEnd),bridgeScaleZ=bridgeCanvas.height/bridgeWidth;
    bridgePaint.fillStyle=bridgeConcrete;
    bridgePaint.fillRect(0,0,bridgeCanvas.width,bridgeCanvas.height);
    bridgePaint.fillStyle=asphalt;
    bridgePaint.fillRect(0,(bridgeWidth/2-1.5)*bridgeScaleZ,bridgeCanvas.width,3*bridgeScaleZ);
    bridgePaint.fillStyle='#e0dec5';
    for(const x of [-5.2,-3.85,-2.5,-1.25,0,1.25,2.5,3.85,5.2]){
      bridgePaint.fillRect((bridgeEnd+x-.26)*bridgeScaleX,(bridgeWidth/2-.0275)*bridgeScaleZ,.52*bridgeScaleX,.055*bridgeScaleZ);
    }
    // Paint the road on the deck itself so the surfaces cannot compete in the depth buffer.
    const bridgeTexture=new T.CanvasTexture(bridgeCanvas);
    bridgeTexture.colorSpace=T.SRGBColorSpace;
    bridgeTexture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);
    const deckGeometry=new T.BoxGeometry(2*bridgeEnd,bridgeThickness,bridgeWidth,4,1,1);
    const deckVertices=deckGeometry.getAttribute('position');
    for(let i=0;i<deckVertices.count;i++){
      deckVertices.setY(i,deckVertices.getY(i)+bridgeHeight(deckVertices.getX(i))-bridgeThickness/2);
    }
    deckGeometry.computeVertexNormals();
    const bridgeSides=mat(bridgeConcrete);
    const bridgeTop=new T.MeshStandardMaterial({map:bridgeTexture,roughness:.82,flatShading:true});
    const deckMaterials=[bridgeSides,bridgeSides,bridgeTop,bridgeSides,bridgeSides,bridgeSides];
    function addRail(parent,curve,radius,color){
      const rail=new T.Mesh(new T.TubeGeometry(curve,16,radius,6,false),mat(color));
      rail.castShadow=true;parent.add(rail);
    }
    for(const z of roadsZ){
      const bridge=new T.Group();
      bridge.name='Ponte sul fiume';
      bridge.position.set(riverX(z),0,z);city.add(bridge);
      const deck=new T.Mesh(deckGeometry,deckMaterials);
      deck.name='Impalcato del ponte';
      deck.castShadow=deck.receiveShadow=true;
      bridge.add(deck);
      for(const x of [-3.2,3.2]){
        box(bridge,x,.31,0,.62,.88,4.12,'#a7a28b');
        box(bridge,x,.66,0,.76,.15,4.22,'#beb7a0');
      }
      const railColor='#486d70';
      for(const side of [-1,1]){
        const railZ=side*2.06;
        for(const x of [-5.85,-4.5,-bridgeSpan,bridgeSpan,4.5,5.85]){
          const height=bridgeHeight(x);
          box(bridge,x,height+.24,railZ,.1,.48,.1,railColor);
          box(bridge,x,height+.09,railZ,.17,.16,.17,'#b3ac95');
        }
        for(const direction of [-1,1]){
          addRail(bridge,new T.LineCurve3(
            new T.Vector3(direction*5.85,bridgeHeight(5.85)+.45,railZ),
            new T.Vector3(direction*bridgeSpan,deckY+.45,railZ)
          ),.044,railColor);
        }
        addRail(bridge,new T.QuadraticBezierCurve3(
          new T.Vector3(-bridgeSpan,deckY+.45,railZ),
          new T.Vector3(0,deckY+1.6,railZ),
          new T.Vector3(bridgeSpan,deckY+.45,railZ)
        ),.055,railColor);
        addRail(bridge,new T.LineCurve3(
          new T.Vector3(-bridgeSpan,deckY+.23,railZ),
          new T.Vector3(bridgeSpan,deckY+.23,railZ)
        ),.031,railColor);
        for(const x of [-2.1,-1.05,0,1.05,2.1]){
          const archHeight=1.025-.575*(x/bridgeSpan)**2;
          box(bridge,x,deckY+archHeight/2,railZ,.05,archHeight,.052,railColor);
        }
      }
    }
    const boat=new T.Group();
    boat.name='Barchetta sul fiume';
    city.add(boat);
    const hullOutline=new T.Shape();
    hullOutline.moveTo(0,-.89);hullOutline.lineTo(-.33,-.49);hullOutline.lineTo(-.36,.65);
    hullOutline.lineTo(.36,.65);hullOutline.lineTo(.33,-.49);hullOutline.closePath();
    const hull=new T.Mesh(new T.ExtrudeGeometry(hullOutline,{
      depth:.16,bevelEnabled:true,bevelThickness:.035,bevelSize:.042,bevelSegments:1
    }),mat('#88654c'));
    hull.rotation.x=-Math.PI/2;hull.castShadow=true;boat.add(hull);
    const boatDeck=new T.Mesh(new T.ShapeGeometry(hullOutline),mat('#d5b382'));
    boatDeck.rotation.x=-Math.PI/2;boatDeck.position.y=.196;boatDeck.scale.set(.86,.91,1);boat.add(boatDeck);
    box(boat,0,.26,.06,.48,.14,.55,'#e7d2a9');
    box(boat,0,.34,.24,.44,.14,.055,'#4c777f');
    box(boat,0,.24,-.38,.49,.086,.16,'#a77157');
    const wake=new T.Group();boat.add(wake);
    for(const side of [-1,1])for(let i=0;i<2;i++){
      const streak=box(wake,side*(.32+i*.15),.005,-.92-i*.44,.024,.005,.42,
        '#d0ebe1',{transparent:true,opacity:i===0?.67:.36,depthWrite:false});
      streak.rotation.y=-side*.32;streak.castShadow=false;
    }
    function moveBoat(elapsed,animated){
      const phase=Math.PI+.08+(animated?elapsed*.118:0);
      const z=36.5*Math.sin(phase);
      const alongRiver=36.5*Math.cos(phase);
      const sideways=-.58*Math.sin(phase)+1.35*.09*Math.cos(z*.09)*alongRiver;
      boat.position.set(riverX(z)+.58*Math.cos(phase),-.08+(animated?Math.sin(elapsed*3)*.014:0),z);
      boat.rotation.y=Math.atan2(sideways,alongRiver);
      wake.visible=animated;
      wake.position.y=-.08-boat.position.y;
    }
    function nearRoad(x,z,margin=3.6){return roadsX.some(v=>Math.abs(x-v)<margin)||roadsZ.some(v=>Math.abs(z-v)<margin);}
    function nearSite(x,z,margin=7){return buildings.some(b=>Math.abs(x-b.position[0])<margin&&Math.abs(z-b.position[1])<margin);}
    function roadRoute(start,end){
      const closest=(arr,value)=>arr.reduce((best,v)=>Math.abs(v-value)<Math.abs(best-value)?v:best,arr[0]);
      const startRoad=closest(roadsZ,start[1]),endRoad=closest(roadsZ,end[1]),crossRoad=closest(end[0]>=districtWidth/2?eastRoadsX:roadsX,end[0]);
      return [[start[0],start[1]],[start[0],startRoad],[crossRoad,startRoad],[crossRoad,endRoad],[end[0],endRoad],[end[0],end[1]]];
    }
    const groups=new Map(),rings=new Map(),beacons=new Map(),windows=new Map(),cables=new Map();
    function windowGrid(g,width,height,depth,rows,cols){const lit=[];for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const x=(col-(cols-1)/2)*(width/(cols+.5)), y=.85+row*.85;
      lit.push(box(g,x,y,depth/2+.025,.42,.47,.045,'#66898e',{emissive:'#25424a',emissiveIntensity:.2}));
      lit.push(box(g,x,y,-depth/2-.025,.42,.47,.045,'#66898e',{emissive:'#25424a',emissiveIntensity:.2}));
    }return lit;}
    function roof(g,y,w,d,color){box(g,0,y,0,w,.22,d,color);box(g,0,y+.2,0,w-.35,.18,d-.35,color);}
    function addHospitalHelipad(hospital){
      const padPaint='#f2eed6',rescueRed='#a95143',ivory='#f0dfbc',glass='#375c67';
      const padX=1.1;
      cylinder(hospital,padX,3.92,0,1.65,.09,'#68857e',40);
      const outline=new T.Mesh(new T.RingGeometry(1.42,1.49,40),mat(padPaint));
      outline.rotation.x=-Math.PI/2;outline.position.set(padX,3.973,0);hospital.add(outline);
      for(const offset of [-.47,.47])box(hospital,padX+offset,3.975,0,.16,.018,1.38,padPaint);
      box(hospital,padX,3.975,0,.78,.018,.16,padPaint);

      const helicopter=new T.Group();
      helicopter.position.set(padX,3.97,0);hospital.add(helicopter);
      const cabin=new T.Mesh(new T.IcosahedronGeometry(.5,1),mat(ivory));
      cabin.position.set(0,.43,.02);cabin.scale.set(.79,.61,1.28);cabin.castShadow=true;
      helicopter.add(cabin);
      const cockpit=new T.Mesh(new T.IcosahedronGeometry(.5,1),mat(glass));
      cockpit.position.set(0,.49,.29);cockpit.scale.set(.72,.48,.68);cockpit.castShadow=true;
      helicopter.add(cockpit);
      for(const side of [-1,1]){
        box(helicopter,side*.358,.40,-.06,.045,.13,.64,rescueRed);
        box(helicopter,side*.29,.045,0,.065,.075,.91,glass);
        for(const z of [-.27,.25])box(helicopter,side*.24,.16,z,.07,.24,.065,glass);
      }
      const boom=cylinder(helicopter,0,.42,-.81,.07,.94,ivory,8,.13);
      boom.rotation.x=Math.PI/2-.12;
      box(helicopter,0,.63,-1.23,.09,.38,.18,rescueRed).rotation.x=-.3;
      box(helicopter,.08,.58,-1.24,.04,.34,.049,glass).rotation.x=.55;
      cylinder(helicopter,0,.8,0,.038,.24,glass,8);
      const rotor=new T.Group();rotor.position.y=.92;rotor.rotation.y=.28;helicopter.add(rotor);
      box(rotor,0,0,0,2.16,.035,.085,glass);
      for(const x of [-.98,.98])box(rotor,x,.004,0,.19,.037,.087,rescueRed);
    }
    let servicesConstruction;
    function constructionSite(x,z){
      const site=new T.Group();
      site.name='Cantiere del Palazzo dei servizi';
      site.position.set(x,0,z);
      city.add(site);

      const concrete='#a8afa7', steel='#9a6840', yellow='#d6a34b';
      box(site,0,.01,0,8.1,.14,7,'#ad9777');
      box(site,.5,.2,0,5.8,.28,4,concrete);
      for(const column of [-1.9,.5,2.9]){
        for(const depth of [-1.65,1.65])box(site,column,1.5,depth,.28,2.5,.28,concrete);
      }
      box(site,.5,2.8,0,5.8,.24,3.9,concrete);
      for(const column of [-1.9,2.9]){
        box(site,column,3.3,-1.65,.28,.9,.28,concrete);
      }
      for(const side of [-1,1]){
        for(let i=-3;i<=3;i++)box(site,i,.45,side*3.25,.08,.83,.08,steel);
        box(site,0,.57,side*3.25,6.5,.12,.08,yellow);
      }

      const mastX=-3.05,mastZ=-2.45;
      box(site,mastX,.28,mastZ,1.35,.42,1.3,concrete);
      for(const dx of [-.25,.25]){
        for(const dz of [-.25,.25])box(site,mastX+dx,3.55,mastZ+dz,.085,6.35,.085,yellow);
      }
      for(let y=.8;y<6.6;y+=.65){
        for(const dz of [-.25,.25]){
          box(site,mastX,y,mastZ+dz,.58,.07,.07,yellow);
          box(site,mastX,y+.3,mastZ+dz,.075,.78,.075,yellow).rotation.z=.66;
        }
        for(const dx of [-.25,.25])box(site,mastX+dx,y,mastZ,.07,.07,.58,yellow);
      }
      box(site,mastX,6.76,mastZ,.85,.3,.85,steel);
      box(site,-.5,7.03,mastZ,7.3,.16,.34,yellow);
      box(site,-.5,7.39,mastZ,7.3,.09,.24,yellow);
      for(let i=-3;i<=2;i+=.55)box(site,i,7.2,mastZ,.07,.52,.09,yellow).rotation.z=.68;
      box(site,-3.94,6.84,mastZ,.45,.48,.52,concrete);
      box(site,1.75,6.95,mastZ,.28,.23,.34,steel);
      box(site,1.75,5.54,mastZ,.035,2.65,.035,'#414743');
      box(site,1.75,4.18,mastZ,.16,.14,.07,steel);
      return site;
    }
    const eastDistrict=new T.Group();
    eastDistrict.visible=false;
    city.add(eastDistrict);
    addDistrictGround(eastDistrict,eastCenter,eastWidth,eastRoadsX.slice(1));
    cylinder(eastDistrict,roundabout.x,.015,roundabout.z,2.05,.22,'#cccdbb',32);
    cylinder(eastDistrict,roundabout.x,.135,roundabout.z,1.78,.12,'#99b392',32);
    const statue=new T.Group();
    statue.position.set(roundabout.x,0,roundabout.z);
    eastDistrict.add(statue);
    const bronze='#536e64';
    cylinder(statue,0,.26,0,.98,.16,'#c1bba5',8);
    box(statue,0,.59,0,1.18,.53,1.03,'#a7aaa0');
    box(statue,0,.89,0,1.32,.14,1.16,'#c5c0ac');
    box(statue,0,.64,.523,.4,.19,.028,'#8c764e');
    for(const x of [-.14,.14]){
      box(statue,x,1.02,.06,.22,.14,.35,bronze);
      box(statue,x,1.32,0,.17,.55,.2,bronze);
    }
    cylinder(statue,0,1.8,0,.28,.56,bronze,8,.34).scale.z=.66;
    box(statue,-.34,1.77,0,.14,.52,.16,bronze).rotation.z=-.13;
    box(statue,.31,1.84,0,.14,.45,.16,bronze).rotation.z=.3;
    box(statue,.43,1.86,.19,.14,.15,.36,bronze).rotation.x=-.38;
    cylinder(statue,0,2.1,0,.09,.15,bronze,8);
    const statueHead=new T.Mesh(new T.IcosahedronGeometry(.19,1),mat(bronze));
    statueHead.position.y=2.29;statueHead.scale.y=1.14;statueHead.castShadow=true;statue.add(statueHead);
    host.dataset.eastRoundabout='true';
    function addWalk(parent,x,fromZ,toZ){
      box(parent,x,-.075,(fromZ+toZ)/2,1.55,.11,Math.abs(toZ-fromZ),'#dcd9c6');
    }
    const markerAnchors={
      'network-centre':[0,3.55,0],market:[0,3.25,-.7],library:[0,3.35,0],
      'sports-centre':[0,4.2,0],services:[0,5.95,0],school:[0,3.35,0],
      hq:[0,3.05,0],hospital:[0,4.2,0],rescue:[0,2.8,0],townhall:[0,4.7,0]
    };
    for(const landmark of eastLandmarks){
      const {id,x,z,width,depth}=landmark;
      const site=new T.Group();
      site.position.set(x,0,z);
      eastDistrict.add(site);
      layout.reserve(x,z,width,depth);
      box(site,0,.02,0,width,.18,depth,'#dddcc8');
      const street=roadsZ.find(road=>road>z);
      addWalk(eastDistrict,x,z+depth/2,street-1.5);
      groups.set(id,site);
      if(id==='market'){
        box(site,0,1.36,-.7,9,2.55,5.4,'#d8b88c');
        for(const x of [-3,0,3]){
          const canopy=box(site,x,3.04,-.7,2.94,.17,5.8,'#aa725d');
          canopy.rotation.z=-.18;
          box(site,x,1.25,2.05,1.9,1.9,.08,'#725d50');
          for(let i=-2;i<=2;i++)box(site,x+i*.48,2.26,2.47,.48,.13,1,i%2?'#e7dcc0':'#a65f53');
        }
      }else{
        box(site,-2.5,1.9,-.9,6.2,3.6,6.6,'#c7baa3');
        roof(site,3.78,6.6,7,'#687b6d');
        for(let i=-2;i<=2;i++)box(site,-2.5+i*.93,2.5,2.44,.68,.82,.09,'#4f7775');
        box(site,3.2,.16,0,4.9,.14,7.6,'#a67360');
        for(const side of [-1,1])box(site,3.2+side*2.31,.24,0,.06,.02,7.25,'#eee5ca');
        for(const z of [-3.6,0,3.6])box(site,3.2,.24,z,4.62,.02,.06,'#eee5ca');
      }
    }
    const playArea=new T.Group();
    playArea.position.set(playground.x,0,playground.z);
    city.add(playArea);
    layout.reserve(playground.x,playground.z,playground.width,playground.depth);
    host.dataset.playgroundX=String(playground.x);
    box(playArea,0,.005,0,14,.15,14,'#9eb994');
    box(playArea,0,.09,0,10,.12,9,'#d6b48b');
    for(const x of [-2.1,2.1])for(const z of [-2.1,-.65]){
      cylinder(playArea,x,1.05,z,.075,2,'#56787d',8);
    }
    box(playArea,0,2.06,-1.37,4.45,.14,.12,'#56787d');
    for(const x of [-.9,.9]){
      for(const side of [-1,1])cylinder(playArea,x+side*.24,1.42,-1.37,.02,1.17,'#857469',6);
      box(playArea,x,.81,-1.37,.62,.10,.37,'#cf8b55');
    }
    for(const x of [-3.15,-2.15])for(const z of [.95,1.75])cylinder(playArea,x,.9,z,.065,1.7,'#808866',8);
    box(playArea,-2.65,1.76,1.35,1.25,.12,1.15,'#587f85');
    const slide=box(playArea,-2.65,.92,2.52,.8,.12,2.2,'#ba6e50');
    slide.rotation.x=.73;
    for(const x of [2,3.45])cylinder(playArea,x,.5,2.4,.39,.72,'#759ea1',12);
    box(playArea,2.75,1.05,2.4,2.2,.12,.28,'#c88956');
    for(const x of [-5.6,5.6])for(const z of [-5.5,5.5])renderTree(x,z,1.2,playArea);
    addWalk(city,playground.x,playground.z+playground.depth/2,14-1.5);
    host.dataset.eastBlocks=String((eastRoadsX.length-1)*(roadsZ.length-1));
    host.dataset.eastLandmarks=String(eastLandmarks.length);
    buildings.forEach(site=>{
      const [x,z]=site.position,g=groups.get(site.id)??new T.Group();
      g.position.set(x,0,z);
      g.userData.siteId=site.id;
      (isEastSite(site.id)?eastDistrict:city).add(g);
      groups.set(site.id,g);
      if(!['hq','market','sports-centre'].includes(site.id)){
        box(g,0,.04,0,8.1,.2,7.0,'#ced5c7');box(g,0,.17,2.9,8.3,.1,1.1,'#e4dfcc');
        const nearest=roadsZ.reduce((a,v)=>Math.abs(v-z)<Math.abs(a-z)?v:a,roadsZ[0]);
        if(isEastSite(site.id))addWalk(eastDistrict,x,z+3.4,roadsZ.find(road=>road>z)-1.5);
        else if(site.id!=='services')box(city,x,-.03,(z+nearest)/2,1.3,.08,Math.abs(z-nearest),'#d4d8c4');
      }
      let labelHeight=5;
      if(site.id==='market'||site.id==='sports-centre'){
        labelHeight=site.id==='market'?3.5:4.2;
      }else if(site.id==='school'){
        box(g,-.8,1.45,0,5.4,2.55,3.5,'#e7cba1');box(g,2.5,.95,-.5,1.6,1.6,4.4,'#c79678');roof(g,2.84,5.8,3.9,'#668e8e');
        box(g,-.8,.85,1.81,1.05,1.4,.08,'#527b7c');box(g,-.8,2,1.9,1.4,.4,.09,'#edf0d6');
        windows.set(site.id,windowGrid(g,4.7,2.5,3.5,2,4));
        const clock=cylinder(g,-.8,2.75,2.04,.32,.08,'#f3eacb',24);clock.rotation.x=Math.PI/2;box(g,-.8,2.79,2.09,.035,.22,.03,'#44656b');
        box(g,1.9,.25,2.8,2.3,.12,1.2,'#a8bba3');cylinder(g,-3.2,1.6,2.5,.035,2.8,'#7b8984',6);box(g,-2.84,2.65,2.5,.7,.43,.05,'#89c4c0');labelHeight=4.6;
      }else if(site.id==='hospital'){
        box(g,0,1.8,0,6.5,3.3,3.6,'#e8dfc9');roof(g,3.58,6.9,4,'#d9a18b');
        windows.set(site.id,windowGrid(g,5.7,3.3,3.6,3,6));
        box(g,0,1.1,2.18,2.55,1.82,1.18,'#d7c3ad');
        box(g,0,1.05,2.79,1.44,1.53,.09,'#4d7983');
        box(g,0,1.05,2.85,.045,1.53,.025,'#abbcb0');
        box(g,0,2.03,2.58,2.84,.17,1.32,'#8ba7a3');
        box(g,0,3.07,1.88,1.1,.7,.1,'#e7e5d4');box(g,0,3.07,1.96,.5,.15,.08,'#ae665a');box(g,0,3.07,1.96,.15,.5,.09,'#ae665a');
        addHospitalHelipad(g);
        labelHeight=6;
      }else if(site.id==='rescue'){
        box(g,0,1.15,0,6.3,2,4.1,'#d8b66d');roof(g,2.28,6.6,4.5,'#a47d57');
        for(let i=-1;i<=1;i++){box(g,i*1.8,1,2.1,1.3,1.5,.08,'#466a70');for(let j=0;j<4;j++)box(g,i*1.8,.5+j*.3,2.16,1.28,.025,.02,'#91aaa5');}
        box(g,2,2.85,-.5,1.6,1.3,2,'#d9c8a3');windows.set(site.id,windowGrid(g,5.6,2,4.1,1,5));
        cylinder(g,-2.3,3.7,-1,.04,3,'#69827d',6);for(let i=0;i<3;i++){const ring=new T.Mesh(new T.TorusGeometry(.5+i*.2,.025,5,20),mat('#758d83'));ring.position.set(-2.3,4.45+i*.13,-1);ring.rotation.x=Math.PI/2;g.add(ring);}labelHeight=5.6;
      }else if(site.id==='services'){
        servicesConstruction=constructionSite(x,z);
        // L'ingresso si raccorda al marciapiede della strada laterale.
        const paving='#9e9a86',joint='#858572',walkWidth=2.2;
        const turnZ=z+6,turnStart=turnZ-walkWidth/2,entrance=z+3.4;
        const west=x-walkWidth/2,sidewalk=roadsX.find(road=>road>x)-2.2;
        const steps=[
          {x,z:(turnStart+entrance)/2,width:walkWidth,depth:turnStart-entrance},
          {x:(west+sidewalk)/2,z:turnZ,width:sidewalk-west,depth:walkWidth}
        ];
        for(const step of steps){
          layout.reserve(step.x,step.z,step.width,step.depth);
          box(city,step.x,-.052,step.z,step.width,.12,step.depth,paving);
        }
        for(let seam=x+1.1;seam<sidewalk-.25;seam+=1.2){
          box(city,seam,.009,turnZ,.035,.01,walkWidth-.14,joint);
        }
        g.name=site.name;
        g.visible=false;
        box(g,0,2.7,0,5.8,5.2,4,'#cbd7cc');
        roof(g,5.45,6.2,4.4,'#65898b');
        windows.set(site.id,windowGrid(g,5.2,5.2,4,4,5));
        box(g,0,.7,2.05,1.1,1.25,.12,'#466a70');
        labelHeight=6;
      }else if(isEastSite(site.id)){
        const library=site.id==='library';
        box(g,0,1.45,0,6.2,2.55,4.4,library?'#e6cfab':'#c3d6ce');
        roof(g,2.86,6.6,4.8,library?'#708ea1':'#50797a');
        windows.set(site.id,windowGrid(g,5.5,2.55,4.4,2,6));
        box(g,0,.82,2.26,1.25,1.55,.09,'#456873');
        box(g,0,2.1,2.29,2.7,.45,.1,library?'#b29363':'#7fa99e');
        for(let i=-1;i<=1;i++)box(g,i*.37,2.1,2.36,.15,.22,.05,'#e9ecd6');
        if(!library){
          for(const x of [-1.55,1.55])box(g,x,3.2,-.7,1.1,.44,.88,'#849c98');
        }
        labelHeight=4.75;
      }else if(site.id==='townhall'){
        box(g,0,1.75,0,5.5,3,3.7,'#e2d8c2');roof(g,3.36,6.1,4.3,'#9b9ba3');box(g,0,.35,2.8,5.8,.3,1.8,'#c6c4b1');box(g,0,.55,2.55,5.5,.18,1.5,'#e4dfcd');
        for(let i=0;i<5;i++)cylinder(g,-2+i,1.7,2.2,.13,2.1,'#e9dfc8',12);
        box(g,0,2.88,2.2,5.6,.28,.7,'#e2d7bd');box(g,0,.95,1.91,1.2,1.5,.1,'#59747c');windows.set(site.id,windowGrid(g,4.7,3,3.7,3,5));
        const roofGeo=new T.ConeGeometry(3.6,1,4);const roofMesh=new T.Mesh(roofGeo,mat('#90939c'));roofMesh.rotation.y=Math.PI/4;roofMesh.scale.z=.78;roofMesh.position.y=4.04;g.add(roofMesh);roofMesh.castShadow=true;labelHeight=5.5;
      }else{
        cylinder(g,0,.37,0,1.65,.4,'#d8ddc9',32);box(g,0,1.45,0,2.7,2,2.5,'#517b7e');roof(g,2.56,3.05,2.85,'#c2d6c4');
        windows.set(site.id,windowGrid(g,2.3,2,2.5,2,3));cylinder(g,.65,3.5,-.5,.055,1.8,'#819e92',6);const dish=new T.Mesh(new T.SphereGeometry(.48,16,8,0,Math.PI),mat('#d0dfd7'));dish.position.set(.65,4.2,-.5);dish.rotation.z=-.4;g.add(dish);labelHeight=5.3;
      }
      const ring=new T.Mesh(new T.RingGeometry(site.id==='hq'?2.3:4.1,site.id==='hq'?2.38:4.19,64),new T.MeshBasicMaterial({color:site.color,side:T.DoubleSide,transparent:true,opacity:.65}));ring.rotation.x=-Math.PI/2;ring.position.y=.2;g.add(ring);rings.set(site.id,ring);
      const beacon=cylinder(g,0,labelHeight-.4,0,.09,.35,site.color,10);beacons.set(site.id,beacon);
      const footprint=new T.Box3().setFromObject(g);layout.reserve((footprint.min.x+footprint.max.x)/2,(footprint.min.z+footprint.max.z)/2,footprint.max.x-footprint.min.x,footprint.max.z-footprint.min.z);
      g.traverse(mesh=>{if(mesh.isMesh)mesh.userData.siteId=site.id;});
      // I collegamenti di servizio seguono la rete stradale.
      if(Number.isInteger(site.mission)){
        const route=roadRoute(buildings.find(b=>b.id==='hq').position,[x,z]);
        const points=[new T.Vector3(route[0][0],.24,route[0][1])];
        for(let i=1;i<route.length;i++){
          const [fromX,fromZ]=route[i-1],[toX,toZ]=route[i];
          const steps=Math.ceil(Math.hypot(toX-fromX,toZ-fromZ)/.4);
          for(let step=1;step<=steps;step++){
            const rx=T.MathUtils.lerp(fromX,toX,step/steps),rz=T.MathUtils.lerp(fromZ,toZ,step/steps);
            points.push(new T.Vector3(rx,.24+bridgeOffset(rx,rz),rz));
          }
        }
        const line=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineDashedMaterial({color:0xb58c60,dashSize:.3,gapSize:.22}));line.computeLineDistances();scene.add(line);cables.set(site.id,line);
      }
    });
    // Facciate locali generate una sola volta: molti edifici, pochi draw call.
    function facade(color,rows,neutral=false){
      const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256;const c=canvas.getContext('2d');c.fillStyle=color;c.fillRect(0,0,128,256);
      for(let r=0;r<rows;r++)for(let col=0;col<4;col++){c.fillStyle=(r+col)%5===0?(neutral?'#c4c9c3':'#d6d3a9'):(neutral?'#a0aaa6':'#718b8a');c.fillRect(10+col*29,12+r*(232/rows),15,Math.min(23,146/rows));c.fillStyle=neutral?'#b2bab5':'#a4b1a2';c.fillRect(9+col*29,12+r*(232/rows)+Math.min(23,146/rows),17,2);}
      const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:texture,roughness:.95});
    }
    const tones=['#cfceb9','#c1b9a5','#d6c6ad','#b7c3b6','#cbb69e'];const facades=tones.map((color,i)=>facade(color,i%2?6:4));
    
    const dummy=new T.Object3D();
    const rng=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v);};
    let count=0;
    const apartmentGroups=facades.map(material=>{
      const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,130);
      mesh.castShadow=true;mesh.receiveShadow=true;city.add(mesh);
      return {mesh,count:0};
    });
    const roofMesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat('#9ca99d'),240);
    roofMesh.castShadow=true;city.add(roofMesh);
    function addApartment(parent,x,z,w,h,d,material,roofDetail){
      const building=new T.Mesh(new T.BoxGeometry(w,h,d),material);
      building.position.set(x,h/2-.05,z);
      building.castShadow=true;building.receiveShadow=true;parent.add(building);
      box(parent,x,h+.06,z,w+.2,.22,d+.2,'#9ca99d');
      if(roofDetail)box(parent,x+.4,h+.45,z,.9,.65,.9,'#a8b3a5');
    }
    const adjacentLots=[...eastLandmarks,
      ...buildings.filter(site=>isEastSite(site.id)).map(site=>({x:site.position[0],z:site.position[1]}))];
    for(let x=-42;x<=43;x+=4.8)for(let z=-35;z<=36;z+=4.8){
      // Lascia uno spazio aperto attorno alla fontana della Centrale.
      if(Math.hypot(x-fountainX,z-fountainZ)<5.2)continue;
      if(nearRoad(x,z,3.2)||Math.abs(x-riverX(z))<4.8||nearSite(x,z,6.4))continue;
      if((x<-17&&z>0&&z<12)||(x>17&&z>-3&&z<10)){tree(x,z,1.2);tree(x+1.3,z+1,1);continue;}
      if(x>eastRoadsX[0]&&adjacentLots.some(lot=>Math.abs(x-lot.x)<9&&Math.abs(z-lot.z)<6.5))continue;
      const r=rng(x,z),h=(z<-20?5:2.6)+r*(z<-20?7:4),w=2.7+r*.65,d=2.6+rng(z,x)*.65;
      layout.reserve(x,z,w+.2,d+.2);
      const facadeIndex=Math.floor(r*facades.length);
      const group=apartmentGroups[facadeIndex];
      dummy.position.set(x,h/2-.05,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,0);dummy.updateMatrix();
      group.mesh.setMatrixAt(group.count++,dummy.matrix);
      dummy.position.y=h+.06;dummy.scale.set(w+.2,.22,d+.2);dummy.updateMatrix();roofMesh.setMatrixAt(count++,dummy.matrix);
      if(r>.6)box(city,x+.4,h+.45,z,.9,.65,.9,'#a8b3a5');
    }
    apartmentGroups.forEach(({mesh,count})=>{mesh.count=count;mesh.instanceMatrix.needsUpdate=true;});
    roofMesh.count=count;roofMesh.instanceMatrix.needsUpdate=true;
    host.dataset.decorativeBuildings=String(count);
    const eastApartments=[
      [45,-34,3.4,8.1,3.3],[51,-34,3,5.4,3],
      [64,-34,3.25,6.9,3.1],[69,-34.5,3.5,8.6,3.2],[74,-34,3,5.6,3],
      // Isolato residenziale tra il parco e il mercato, con un cortile al centro.
      [41.8,-3,3.2,5.8,3.2],[47,-3.1,3.4,7.2,3.4],[52.2,-2.7,3,4.9,3.2],
      [41.5,2.7,3.1,4.8,3.2],[52.5,2.6,3.4,6.4,3.3],
      [42.1,8,3.3,4.1,3.1],[52.2,8.2,3,4.7,3.2],
      // Secondo isolato a est dell'ospedale.
      [63.6,-23.7,3.2,6.4,3.3],[69,-23.9,3.5,7.6,3.2],[74.5,-23.7,3.15,5.2,3.15],
      [63.8,-18.7,3.1,5.2,3],[74.3,-17.8,3.2,6,3.4],
      [63.7,-13.8,3,4.6,3.1],[74.2,-13.6,3.1,4.8,3.25],
      [65,36,3.1,5,3],[71,36.4,3.45,6.4,3],[76,36,2.8,4.2,2.7]
    ];
    const courtyardDepth=7;
    for(const [x,z,sidewalk] of [[47,4.5,11.8],[69,-16.7,-10.2]]){
      box(eastDistrict,x,-.08,z,5.8,.12,courtyardDepth,'#b3c5a9');
      // Il vialetto parte dal bordo del prato: le due superfici non si sovrappongono.
      addWalk(eastDistrict,x,z+courtyardDepth/2,sidewalk);
    }
    eastApartments.forEach(([x,z,w,h,d],index)=>{
      layout.reserve(x,z,w+.2,d+.2);
      addApartment(eastDistrict,x,z,w,h,d,facades[index%facades.length],index%3===1);
    });
    host.dataset.eastApartments=String(eastApartments.length);
    const eastBackdrop=new T.Group();city.add(eastBackdrop);
    const contextMaterials=['#b9c0bc','#c4c9c4','#aeb8b2'].map((color,i)=>facade(color,4+i,true));
    const contextGroups=contextMaterials.map(material=>{const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,1200);mesh.castShadow=false;mesh.receiveShadow=true;city.add(mesh);return {mesh,count:0};});
    const contextRoofs=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat('#b2bcb5'),3600);contextRoofs.receiveShadow=true;city.add(contextRoofs);let contextCount=0;
    for(let x=-197;x<=198;x+=8.5)for(let z=-170;z<=171;z+=8.5){
      if(Math.abs(x)<49&&Math.abs(z)<42)continue;
      if(contextRoadsX.some(road=>Math.abs(x-road)<4.8)||contextRoadsZ.some(road=>Math.abs(z-road)<4.8))continue;
      const random=rng(x,z),w=4+random*1.5,d=4+rng(z,x)*1.5,h=3+random*8;
      if(nearEastDistrict(x,z)){
        const facade=contextMaterials[Math.floor(random*contextMaterials.length)];
        const silhouette=new T.Mesh(new T.BoxGeometry(w,h,d),facade);
        silhouette.position.set(x,h/2-.15,z);
        eastBackdrop.add(silhouette);
        continue;
      }
      layout.reserve(x,z,w+.2,d+.2);const group=contextGroups[Math.floor(random*contextGroups.length)];dummy.position.set(x,h/2-.15,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,0);dummy.updateMatrix();group.mesh.setMatrixAt(group.count++,dummy.matrix);
      dummy.position.y=h;dummy.scale.set(w+.15,.2,d+.15);dummy.updateMatrix();contextRoofs.setMatrixAt(contextCount++,dummy.matrix);
    }
    contextGroups.forEach(({mesh,count})=>{mesh.count=count;mesh.instanceMatrix.needsUpdate=true;});contextRoofs.count=contextCount;contextRoofs.instanceMatrix.needsUpdate=true;host.dataset.contextBuildings=String(contextCount);
    const flowerColors=['#d8a4a6','#ecce85','#c4a9cc','#e7dfbc'];
    const flowerShape=new T.IcosahedronGeometry(.23,0);
    const drivewayWidth=hqAccess[0]-hqParking[0]+.7;
    const drivewayX=hqAccess[0]-drivewayWidth/2;
    layout.reserve(drivewayX,hqParking[1],drivewayWidth,1.8);
    box(city,drivewayX,-.12,hqParking[1],drivewayWidth,.02,1.8,asphalt);
    layout.reserve(fountainX,fountainZ,5.2,5.2);
    const fountain=new T.Group();
    fountain.position.set(fountainX,0,fountainZ);
    city.add(fountain);
    cylinder(fountain,0,-.05,0,2.6,.18,'#c4baa2',40);
    cylinder(fountain,0,.025,0,2.45,.09,'#73966d',40);
    for(let i=0;i<20;i++){
      const angle=i*Math.PI/10;
      const radius=i%2===0?2.17:1.98;
      const flower=new T.Mesh(flowerShape,mat(flowerColors[Math.floor(i/2)%flowerColors.length]));
      flower.position.set(Math.cos(angle)*radius,.24,Math.sin(angle)*radius);
      flower.scale.y=.72;
      fountain.add(flower);
    }
    cylinder(fountain,0,-.015,0,1.64,.15,'#d9d2b9',32);
    cylinder(fountain,0,.14,0,1.4,.27,'#bbbba9',32);
    const water='#5497a6';
    cylinder(fountain,0,.28,0,1.25,.035,water,32);
    const basinRim=new T.Mesh(new T.TorusGeometry(1.31,.083,8,32),mat('#d3cdb8'));
    basinRim.rotation.x=-Math.PI/2;basinRim.position.y=.31;basinRim.castShadow=true;fountain.add(basinRim);
    cylinder(fountain,0,.55,0,.19,.55,'#babaa7',12,.13);
    cylinder(fountain,0,.85,0,.42,.14,'#c8c5ad',20,.51);
    cylinder(fountain,0,.93,0,.42,.035,water,24);
    for(let i=0;i<4;i++){
      const angle=i*Math.PI/2+Math.PI/4,dx=Math.cos(angle),dz=Math.sin(angle);
      const arc=new T.QuadraticBezierCurve3(
        new T.Vector3(dx*.16,.94,dz*.16),
        new T.Vector3(dx*.7,1.63,dz*.7),
        new T.Vector3(dx*1.05,.30,dz*1.05)
      );
      fountain.add(new T.Mesh(new T.TubeGeometry(arc,10,.032,6,false),mat('#84bdc9')));
    }
    // Lungofiume e parchi: alberi senza invadere strade o piazzali operativi.
    for(let z=-35;z<37;z+=4.8)for(const side of [-1,1]){const x=riverX(z)+side*5.7;if(!nearRoad(x,z,2.4)&&!nearSite(x,z,5))tree(x,z,1.15);}
    for(let x=-43;x<45;x+=7.6)for(const z of [-36.5,36.5])if(!nearRoad(x,z,2.6)&&!nearSite(x,z,5))tree(x,z,1.1);
    for(const [x,z] of [[-25,4],[-29,5],[-23,8],[24,3],[28,4],[24,7],[-40,22],[41,-16]])tree(x,z,1.35);
    // Campetto della scuola, parcheggi e aiuole civiche.
    const school=buildings.find(b=>b.id==='school').position;layout.reserve(school[0]-6,school[1],3.4,6.2);box(city,school[0]-6,.01,school[1],3.2,.13,6,'#88aa9b');box(city,school[0]-6,.1,school[1],.06,.02,5.7,'#e7e6cd');
    for(const site of buildings.filter(b=>b.id!=='hq')){
      const [x,z]=site.position;
      const parent=isEastSite(site.id)?eastDistrict:city;
      for(let i=0;i<4;i++)box(parent,x+5.2,-.02,z-1.5+i*.85,1.8,.04,.045,'#e7e5ca');
      if(parent===city)tree(x-5.3,z+2,1.05);
      else if(layout.plant(x-5.3,z+2,.79))renderTree(x-5.3,z+2,1.05,parent);
    }
    function flowerBed(parent,x,z){
      box(parent,x,-.013,z,2.2,.23,.82,'#9c9273');
      box(parent,x,.116,z,1.96,.035,.59,'#648566');
      for(let i=0;i<5;i++){
        const flower=new T.Mesh(flowerShape,mat(flowerColors[i%flowerColors.length]));
        flower.position.set(x-.75+i*.375,.32,z+(i%2?.12:-.12));
        flower.scale.y=.82;
        parent.add(flower);
      }
    }
    const [hospitalX,hospitalZ]=buildings.find(site=>site.id==='hospital').position;
    const frontWalkStart=hospitalZ+3.4;
    const hospitalSidewalk=roadsZ.find(road=>road>hospitalZ)-2.2;
    const frontWalkDepth=hospitalSidewalk-frontWalkStart;
    layout.reserve(hospitalX,frontWalkStart+frontWalkDepth/2,1.6,frontWalkDepth);
    box(city,hospitalX,-.051,frontWalkStart+frontWalkDepth/2,1.6,.12,frontWalkDepth,'#c8c5b3');

    const bayX=hospitalX+6.1,bayZ=hospitalZ+6.25;
    const bayStart=bayZ-1.75,bayDepth=hospitalSidewalk-bayStart;
    layout.reserve(bayX,bayStart+bayDepth/2,2.15,bayDepth);
    box(city,bayX,-.055,bayStart+bayDepth/2,2.15,.11,bayDepth,'#aab4aa');
    const ambulance=new T.Group();
    ambulance.position.set(bayX,0,bayZ);city.add(ambulance);
    const body='#ece9d4',stripe='#aa5046',tire='#374e52';
    box(ambulance,0,.61,-.32,1.02,.82,1.39,body);
    box(ambulance,0,.48,.68,.93,.54,.67,body);
    box(ambulance,0,.76,.52,.88,.43,.49,body);
    box(ambulance,0,.81,.77,.77,.27,.026,'#527680');
    box(ambulance,0,.53,1.022,.76,.13,.045,tire);
    box(ambulance,0,.99,.49,.63,.085,.16,'#477ca3');
    for(const side of [-1,1]){
      box(ambulance,side*.519,.56,-.3,.028,.16,1.35,stripe);
      box(ambulance,side*.448,.79,.59,.031,.23,.28,'#527680');
      box(ambulance,side*.34,.52,1.05,.15,.1,.032,'#f2dda2');
      box(ambulance,side*.38,.62,-1.025,.1,.17,.03,stripe);
      for(const z of [-.66,.65]){
        const wheel=cylinder(ambulance,side*.47,.198,z,.19,.15,tire,12);
        wheel.rotation.z=Math.PI/2;
      }
    }

    const benchX=hospitalX-3,benchZ=hospitalZ+4.1;
    const wood='#8d633e',metal='#506764';
    layout.reserve(benchX,benchZ,1.8,.7);
    for(const offset of [-.65,.65]){
      box(city,benchX+offset,.13,benchZ,.1,.46,.49,metal);
      box(city,benchX+offset,.42,benchZ-.22,.08,.6,.08,metal);
    }
    for(const offset of [-.16,0,.16])box(city,benchX,.39,benchZ+offset,1.72,.09,.14,wood);
    for(const height of [.59,.75])box(city,benchX,height,benchZ-.24,1.72,.115,.07,wood);
    for(const [dx,dz] of [[-3,5.45],[2.8,4.8]]){
      layout.reserve(hospitalX+dx,hospitalZ+dz,2.2,.82);
      flowerBed(city,hospitalX+dx,hospitalZ+dz);
    }
    const [rescueX,rescueZ]=buildings.find(site=>site.id==='rescue').position;
    tree(rescueX-5.5,rescueZ-4.6,1.2);
    tree(rescueX-6.3,rescueZ+5.6,1.35);
    tree(rescueX+5.6,rescueZ+4.7,1.2);
    // Si piantano gli alberi solo dopo aver registrato tutti i volumi degli edifici.
    for(const candidate of treeCandidates){const {x,z,size}=candidate,radius=.75*size;
      if(nearRoad(x,z,radius+1.6)||Math.abs(x-riverX(z))<2.65+radius)continue;
      if(layout.plant(x,z,radius))renderTree(x,z,size);
    }
    for(const [x,z,size] of [
      [41,-23,1.35],[53,-22,1.1],[67,-18.3,1],[71,-15.4,1.15],
      [45,2.6,1],[49,5.8,1.1],[63,-3,1.35],[76,5,1.15],
      [41,17.8,1.05],[55,21,1.05],[63,19,1.2],[76,25,1.35]
    ]){
      if(layout.plant(x,z,.75*size))renderTree(x,z,size,eastDistrict);
    }
    for(const [x,z] of [[42,-14],[52,-14],[63,10],[74,10],[40,29],[54,29],[65,29],[73,29]]){
      flowerBed(eastDistrict,x,z);
    }
    host.dataset.treeCount=String(layout.treeCount);host.dataset.treeCollisions=String(layout.treeOverlaps());
    function car(color){const g=new T.Group();box(g,0,.32,0,.72,.38,1.25,color);box(g,0,.6,-.12,.62,.32,.65,color);box(g,0,.63,.22,.54,.2,.02,'#466f79');for(const x of [-.36,.36])for(const z of [-.38,.38]){const wheel=cylinder(g,x,.21,z,.14,.09,'#33484a',8);wheel.rotation.z=Math.PI/2;}return g;}
    function trafficRoute(left,right,top,bottom,direction){
      const lane=direction*.7;
      const radius=2-lane;
      const corners=[
        new T.Vector3(left+lane,.13,top+lane),
        new T.Vector3(right-lane,.13,top+lane),
        new T.Vector3(right-lane,.13,bottom-lane),
        new T.Vector3(left+lane,.13,bottom-lane)
      ];
      if(direction<0)corners.reverse();

      const offsetCorner=(corner,neighbor)=>corner.clone().lerp(neighbor,radius/corner.distanceTo(neighbor));
      const entries=corners.map((corner,i)=>offsetCorner(corner,corners[(i+3)%4]));
      const exits=corners.map((corner,i)=>offsetCorner(corner,corners[(i+1)%4]));
      const path=new T.CurvePath();
      corners.forEach((corner,i)=>{
        path.add(new T.QuadraticBezierCurve3(entries[i],corner,exits[i]));
        path.add(new T.LineCurve3(exits[i],entries[(i+1)%4]));
      });
      return path;
    }
    const traffic=[];
    const carColors=['#b77e60','#dae0cb','#7e98a1'];
    const blocks=[
      [roadsX[1],roadsX[2],roadsZ[0],roadsZ[1]],
      [roadsX[0],roadsX[1],roadsZ[2],roadsZ[3]],
      [roadsX[2],roadsX[3],roadsZ[2],roadsZ[3]],
      [eastRoadsX[0],eastRoadsX[1],roadsZ[0],roadsZ[1]],
      [eastRoadsX[1],eastRoadsX[2],roadsZ[0],roadsZ[1]]
    ];
    blocks.forEach((bounds,index)=>{
      for(const direction of [1,-1]){
        const path=trafficRoute(...bounds,direction);
        const length=path.getLength();
        const speed=1.25+(index%3)*.35+(direction<0?.2:0);
        const phase=index*.19+(direction<0?.37:0);
        const offsets=direction===1?[phase,phase+.5]:[phase];
        for(const offset of offsets){
          const vehicle=car(carColors[traffic.length%carColors.length]);
          (index>=3?eastDistrict:city).add(vehicle);
          traffic.push({vehicle,path,offset,length,speed});
        }
      }
    });
    function followRoad(vehicle,dx,dz){
      const {x,z}=vehicle.position;
      const rise=bridgeOffset(x,z);
      vehicle.position.y=.13+rise*(deckY-.11)/(deckY-groundY);
      vehicle.rotation.order='YXZ';
      vehicle.rotation.y=Math.atan2(dx,dz);
      const length=Math.hypot(dx,dz);
      const stepX=dx/length*.32,stepZ=dz/length*.32;
      vehicle.rotation.x=-Math.atan2(bridgeOffset(x+stepX,z+stepZ)-bridgeOffset(x-stepX,z-stepZ),.64);
    }
    function placeTraffic(elapsed){
      for(const {vehicle,path,offset,length,speed} of traffic){
        const progress=(offset+elapsed*speed/length)%1;
        vehicle.position.copy(path.getPoint(progress));
        const heading=path.getTangent(progress);
        followRoad(vehicle,heading.x,heading.z);
      }
    }
    placeTraffic(0);
    const van=car('#dfad5f');box(van,0,.93,-.15,.7,.2,.7,'#dce6d8');
    van.position.set(hqParking[0],.13,hqParking[1]);
    van.rotation.y=Math.PI/2;
    city.add(van);
    const defaultAngle=.43,defaultElevation=.85;
    const valleNordView={x:0,z:0,zoom:1.4};
    // Reference framing for the expanded city, including the Galilei and both Borgo Est sites.
    const expandedCityView={x:27.2,z:-10.3,zoom:.972};
    let cameraInitialized=false;
    let vanRoute=[],selected=null,angle=defaultAngle,elevation=defaultElevation,desiredAngle=angle,desiredElevation=elevation,zoom=valleNordView.zoom,desiredZoom=zoom,last=0,disposed=false,fitRadius=125;
    const reducedMotion=root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    moveBoat(0,!reducedMotion);
    const target=new T.Vector3(0,0,0),desiredTarget=target.clone();
    const minZoom=()=>eastOpen ? .72 : cameraLimits.minZoom;
    const defaultView=()=>eastOpen?expandedCityView:valleNordView;
    const panHome=document.getElementById('pan-home');
    function centerDefaultView(){
      const {x,z}=defaultView();
      desiredTarget.set(x,0,z);
    }
    function resetCamera(){
      centerDefaultView();
      selectPlace(null);
      pendingFocus=null;
      desiredAngle=defaultAngle;
      desiredElevation=defaultElevation;
      desiredZoom=defaultView().zoom;
    }
    const pointer=new T.Vector2(),ray=new T.Raycaster();let pressed=null,dragging=false,hovered=null;
    function resize(){const {width,height}=host.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height,false);camera.aspect=width/height;fitRadius=125*Math.max(1,1.15/camera.aspect);const offset=width>800?145:0;camera.setViewOffset(width,height,-offset,0,width,height);camera.updateProjectionMatrix();}
    const observer=new ResizeObserver(resize);observer.observe(host);const canvas=renderer.domElement;
    function pan(dx,dy){const scale=(fitRadius/zoom)*.00095;desiredTarget.x-=Math.cos(angle)*dx*scale;desiredTarget.z+=Math.sin(angle)*dx*scale;desiredTarget.x-=Math.sin(angle)*dy*scale;desiredTarget.z-=Math.cos(angle)*dy*scale;desiredTarget.x=T.MathUtils.clamp(desiredTarget.x,-cameraLimits.maxPanX,eastOpen?eastEdge-12:cameraLimits.maxPanX);desiredTarget.z=T.MathUtils.clamp(desiredTarget.z,-cameraLimits.maxPanZ,cameraLimits.maxPanZ);}
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('pointerdown',e=>{if(e.button!==0&&e.button!==2)return;pressed={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,id:e.pointerId,rotate:e.shiftKey||e.button===2};dragging=false;canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener('pointermove',e=>{if(!pressed){const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);hovered=ray.intersectObjects(city.children.filter(object=>object.visible),true)[0]?.object.userData.siteId||null;if(!discovered.has(hovered))hovered=null;canvas.style.cursor=hovered?'pointer':'grab';return;}if(e.pointerId!==pressed.id)return;if(Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)>5)dragging=true;if(dragging){const dx=e.clientX-pressed.lastX,dy=e.clientY-pressed.lastY;if(!pressed.rotate)pan(dx,dy);else{desiredAngle-=dx*.005;desiredElevation=T.MathUtils.clamp(desiredElevation+dy*.004,cameraLimits.minElevation,cameraLimits.maxElevation);}}pressed.lastX=e.clientX;pressed.lastY=e.clientY;});
    canvas.addEventListener('pointerup',e=>{if(!pressed||e.pointerId!==pressed.id)return;const dragged=dragging,rotateMode=pressed.rotate;pressed=null;dragging=false;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(dragged||rotateMode)return;const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(city.children.filter(object=>object.visible),true)[0];if(hit?.object.userData.siteId&&discovered.has(hit.object.userData.siteId)){travel(hit.object.userData.siteId);onEnter(hit.object.userData.siteId);}});
    canvas.addEventListener('pointercancel',()=>{pressed=null;dragging=false;});canvas.addEventListener('pointerleave',()=>{hovered=null;});
    canvas.addEventListener('wheel',e=>{e.preventDefault();desiredZoom=T.MathUtils.clamp(desiredZoom*Math.exp(-e.deltaY*.001),minZoom(),cameraLimits.maxZoom);},{passive:false});
    function travel(id){
      selected=id;
      const dest=buildings.find(site=>site.id===id);
      if(!dest)return;
      const {x,z}=van.position;
      const onDriveway=z===hqParking[1]&&x>=hqParking[0]&&x<=hqAccess[0];
      const returning=id==='hq';
      const route=onDriveway&&returning
        ?[hqParking]
        :roadRoute(onDriveway?hqAccess:[x,z],returning?hqAccess:[dest.position[0],dest.position[1]+3]);
      if(returning&&!onDriveway)route.push(hqParking);
      vanRoute=route.map(([x,z])=>new T.Vector3(x,.13,z));
    }
    function locateBorgoEst(){
      if(!eastOpen)return;
      desiredTarget.set(eastCenter-6,0,2);
      desiredAngle=defaultAngle;
      desiredElevation=defaultElevation;
      desiredZoom=camera.aspect<1?1.15:1.4;
    }
    function focusSite(id){const dest=buildings.find(b=>b.id===id);if(!dest)return;desiredTarget.set(dest.position[0],0,dest.position[1]);desiredZoom=1.9;selected=id;}
    document.getElementById('zoom-in').addEventListener('click',()=>desiredZoom=Math.min(cameraLimits.maxZoom,desiredZoom*1.2));document.getElementById('zoom-out').addEventListener('click',()=>desiredZoom=Math.max(minZoom(),desiredZoom/1.2));
    document.getElementById('rotate-left').addEventListener('click',()=>desiredAngle+=Math.PI/8);document.getElementById('rotate-right').addEventListener('click',()=>desiredAngle-=Math.PI/8);
    document.getElementById('reset-camera').addEventListener('click',resetCamera);
    const moves={'pan-up':[0,85],'pan-down':[0,-85],'pan-left':[85,0],'pan-right':[-85,0]};
    Object.entries(moves).forEach(([id,delta])=>document.getElementById(id).addEventListener('click',()=>pan(...delta)));
    panHome.addEventListener('click',centerDefaultView);
    document.getElementById('compass-reset').addEventListener('click',()=>{desiredAngle=angle+Math.atan2(-Math.sin(angle),Math.cos(angle));});
    host.addEventListener('keydown',event=>{const keys={ArrowUp:[0,85],ArrowDown:[0,-85],ArrowLeft:[85,0],ArrowRight:[-85,0]};if(keys[event.key]){event.preventDefault();pan(...keys[event.key]);}else if(event.key==='+'||event.key==='='){event.preventDefault();desiredZoom=Math.min(cameraLimits.maxZoom,desiredZoom*1.2);}else if(event.key==='-'){event.preventDefault();desiredZoom=Math.max(minZoom(),desiredZoom/1.2);}});
    for(const button of buttons.values())button.addEventListener('dblclick',()=>focusSite(button.dataset.building));
    const anchor=new T.Vector3();let elapsed=0;
    function frame(time){if(disposed)return;requestAnimationFrame(frame);if(document.hidden||time-last<33)return;const dt=Math.min((time-last)/1000,.08);last=time;elapsed+=dt;
      const smooth=reducedMotion?1:.15;angle+=(desiredAngle-angle)*smooth;elevation+=(desiredElevation-elevation)*smooth;zoom+=(desiredZoom-zoom)*smooth;target.lerp(desiredTarget,smooth);
      document.getElementById('zoom-in').disabled=desiredZoom>=cameraLimits.maxZoom-.001;document.getElementById('zoom-out').disabled=desiredZoom<=minZoom()+.001;
      host.dataset.panX=target.x.toFixed(2);host.dataset.panZ=target.z.toFixed(2);host.dataset.bearing=angle.toFixed(3);document.getElementById('compass-needle').setAttribute('transform',`rotate(${-angle*180/Math.PI} 36 36)`);host.dataset.zoom=zoom.toFixed(3);host.dataset.elevation=elevation.toFixed(3);
      const radius=fitRadius/zoom;camera.position.set(target.x+Math.sin(angle)*Math.cos(elevation)*radius,Math.sin(elevation)*radius,target.z+Math.cos(angle)*Math.cos(elevation)*radius);camera.lookAt(target);camera.updateMatrixWorld();
      if(vanRoute.length){
        const waypoint=vanRoute[0];
        const dx=waypoint.x-van.position.x,dz=waypoint.z-van.position.z;
        const distance=Math.hypot(dx,dz);
        const step=reducedMotion?.5:dt*6;
        if(distance<=step){
          van.position.x=waypoint.x;
          van.position.z=waypoint.z;
          vanRoute.shift();
        }else{
          van.position.x+=dx*step/distance;
          van.position.z+=dz*step/distance;
        }
        if(distance>0)followRoad(van,dx,dz);
      }
      if(!reducedMotion){
        placeTraffic(elapsed);
        moveBoat(elapsed,true);
      }
      const width=host.clientWidth,height=host.clientHeight;
      // The marker follows the camera zoom with a smaller range than the buildings.
      const pinUnit=T.MathUtils.clamp(1+(zoom-1.15)*.27,.85,1.25);
      markers.style.setProperty('--pin-unit',pinUnit.toFixed(3)+'px');
      for(const {id} of buildings){
        const ring=rings.get(id);
        ring.visible=discovered.has(id);
        if(!ring.visible)continue;
        groups.get(id).localToWorld(anchor.fromArray(markerAnchors[id])).project(camera);
        const x=(anchor.x+1)*width/2,y=(1-anchor.y)*height/2;
        const button=buttons.get(id);
        const offscreen=anchor.z<-1||anchor.z>1||x<0||x>width||y<0||y>height;
        button.classList.toggle('offscreen',offscreen);
        button.style.left=x+'px';
        button.style.top=y+'px';
        button.classList.toggle('selected',selected===id);
        ring.material.opacity=selected===id||hovered===id?.95:.6;
      }
      if(pendingFocus&&target.distanceToSquared(desiredTarget)<.25){
        const button=buttons.get(pendingFocus);
        if(document.activeElement===host&&!button.hidden&&!button.classList.contains('offscreen'))button.focus({preventScroll:true});
        pendingFocus=null;
      }
      renderer.render(scene,camera);
    }
    resize();requestAnimationFrame(frame);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disposed=true;observer.disconnect();fallback();});
    function setLighting(mode){
      const night = mode === 'night';
      const cloudy = mode === 'cloudy';
      scene.background.set(night ? '#263c4d' : cloudy ? '#bcc9d2' : '#d7e9ef');
      scene.fog.color.copy(scene.background);
      sun.intensity = cloudy ? 1.15 : 2.8;
      renderer.toneMappingExposure = night ? .42 : cloudy ? 1.05 : 1.15;
    }
    setLighting('day');
    engine={travel,locate:focusSite,locateBorgoEst,setLighting,update(completed,dayThreeMarkers,chapterComplete,municipalComplete,servicesComplete,servicesBuilt,eastUnlocked,dhcp,appField){
      const wasEastOpen=eastOpen;
      eastOpen=eastUnlocked;
      panHome.setAttribute('aria-label',eastOpen?'Centra Valle Nord e Borgo Est':'Centra Valle Nord');
      if(!cameraInitialized){
        resetCamera();
        target.copy(desiredTarget);
        zoom=desiredZoom;
        cameraInitialized=true;
      }else if(wasEastOpen&&!eastOpen)resetCamera();
      eastDistrict.visible=eastOpen;
      eastBackdrop.visible=!eastOpen;
      const shadow=sun.shadow.camera;
      shadow.right=eastOpen?110:70;
      shadow.far=eastOpen?270:200;
      shadow.updateProjectionMatrix();
      if(!eastOpen){
        desiredTarget.x=Math.min(desiredTarget.x,cameraLimits.maxPanX);
        desiredZoom=Math.max(desiredZoom,minZoom());
      }
      servicesConstruction.visible=!servicesBuilt;
      groups.get('services').visible=servicesBuilt;
      buildings.forEach(site=>{
      const mission=Number.isInteger(site.mission);
      const done=mission&&site.mission<completed&&!(site.id==='rescue'&&completed===3);
      const siteComplete=isEastSite(site.id)?eastSiteComplete(site.id,dhcp,appField):site.id==='services'?servicesComplete:site.id==='townhall'?municipalComplete:chapterComplete;
      const currentColor=dayThreeMarkers?(site.id==='school'?'#b3dbe9':siteComplete?'#72bb9a':'#e2ac76'):null;
      rings.get(site.id).material.color.set(currentColor??(mission?(done?'#72bb9a':'#e2ac76'):site.color));
      if(!mission)return;beacons.get(site.id).visible=discovered.has(site.id);cables.get(site.id).visible=discovered.has(site.id);const color=currentColor??(done?'#72bb9a':'#e2ac76');beacons.get(site.id).material=mat(color,{emissive:color,emissiveIntensity:.4});cables.get(site.id).material.color.set(color);cables.get(site.id).material.dashSize=(dayThreeMarkers?site.id!=='school'&&siteComplete:done)?100:.3;for(const pane of windows.get(site.id)||[])pane.material=mat(done?'#bfdfc6':'#66898e',{emissive:done?'#83946a':'#25424a',emissiveIntensity:done?.5:.1});});}};
  }catch(error){console.warn('Rete Zero: vista alternativa attiva.',error.message);fallback();}
  return {setLighting(mode){engine?.setLighting(mode);},focus(id){engine?.travel(id);},locate(id){engine?.locate(id);},locateBorgoEst(){
    if(engine)engine.locateBorgoEst();
    else if(discovered.has('library'))buttons.get('library').focus();
  },update(state,awaitingDispatch=false,dayThreeMarkers=null,schoolProgress=null,eastUnlocked=false,activityProgress=null){
    host.dataset.eastOpen=String(eastUnlocked);
    const graduated=state.studied.length===RZData.lessons.length;
    const routingLessonsCompleted=state.routing?.ripComplete?3:state.routing?.diagnosisComplete||state.routing?.trained?2:state.routing?.labConfigured?1:0;
    const chapterComplete=Boolean(state.routing?.complete);
    const municipalComplete=Boolean(state.routing?.municipalComplete);
    const completedActivities=dayThreeMarkers
      ?routingLessonsCompleted+Number(chapterComplete)+Number(municipalComplete)
      :state.studied.length+state.completed;
    const totalActivities=dayThreeMarkers?5:RZData.lessons.length+RZData.missions.length;
    const overall=Math.round(completedActivities/totalActivities*100);
    const appField=state.appSchool?.passed.length===4?(state.appField??{}):null;
    discovered.clear();
    for(const site of buildings){
      const visible=dayThreeMarkers
        ?dayThreeMarkers.has(site.id)
        :(!awaitingDispatch||!Number.isInteger(site.mission))&&RZData.isBuildingDiscovered(site.id,state.completed,state.studied);
      if(visible)discovered.add(site.id);
    }
    if(located&&!discovered.has(located))selectPlace(null);
    for(const site of buildings){const button=buttons.get(site.id);button.hidden=!discovered.has(site.id);const done=Number.isInteger(site.mission)&&site.mission<state.completed&&!(site.id==='rescue'&&state.completed===3);
      let progress=site.id==='school'?Math.round(state.studied.length/RZData.lessons.length*100):site.id==='hq'?overall:done?100:0;
      let status=site.id==='school'?`${state.studied.length}/${RZData.lessons.length} prove · ${progress}%`:site.id==='hq'?`Avanzamento capitolo · ${progress}%`:done?'Online ✓ · 100%':!graduated?'Richiede tesserino':site.mission>state.completed?'In attesa':site.id==='rescue'&&state.completed===3?'Due squadre, una rete':'Intervento · 0%';
      const fieldProgress=activityProgress?.get(site.id);
      const siteComplete=fieldProgress!==undefined?fieldProgress===100
        :isEastSite(site.id)?eastSiteComplete(site.id,state.dhcp,appField):site.id==='services'?Boolean(state.vlan?.complete):site.id==='townhall'?municipalComplete:chapterComplete;
      if(fieldProgress!==undefined){
        progress=fieldProgress;
        status=dayThreeMarkers.get(site.id);
      }else if(site.id!=='hq'&&dayThreeMarkers?.has(site.id)){
        progress=site.id==='school'?(schoolProgress??Math.round(routingLessonsCompleted/3*100)):siteComplete?100:0;
        status=siteComplete&&site.id!=='school'
          ?(appField&&['market','sports-centre'].includes(site.id)?dayThreeMarkers.get(site.id):site.id==='network-centre'?'Pool DHCP corretto ✓':'Collegamento ripristinato ✓')
          :dayThreeMarkers.get(site.id);
      }
      button.classList.toggle('chapter-intervention',Boolean(dayThreeMarkers?.has(site.id)&&site.id!=='school'&&!siteComplete));
      button.style.setProperty('--progress',progress+'%');button.dataset.progress=String(progress);button.querySelector('small').textContent=status;button.setAttribute('aria-label',site.name+' — '+status);button.classList.toggle('progress-complete',progress===100&&(!dayThreeMarkers||site.id!=='school'));button.classList.toggle('repaired',dayThreeMarkers?site.id!=='school'&&siteComplete:done);button.classList.toggle('locked',Number.isInteger(site.mission)&&!RZData.canEnterMission(site.mission,state.completed,state.studied));
      const place=places.get(site.id);
      place.item.hidden=button.hidden;
      const progressLabel=progress===100?'Completato':progress>0?'In corso':button.classList.contains('locked')&&!dayThreeMarkers?'In attesa':'Da iniziare';
      const activity=status.replace(/\s*✓\s*$/,'');
      place.detail.textContent=progressLabel+' · '+activity;
      place.ring.style.setProperty('--progress',progress+'%');
    }engine?.update(state.completed,dayThreeMarkers,chapterComplete,municipalComplete,Boolean(state.vlan?.complete),municipalComplete&&!state.vlanMorningPending,eastUnlocked,state.dhcp,appField);
  }};
};
})(typeof globalThis!=='undefined'?globalThis:this);
