// Passaggio di consegne: il tesserino entra in 3D e il distintivo del coordinatore ci si applica sopra.
(function(root){
  'use strict';
  const layers=(count,html)=>Array.from({length:count},(_,index)=>html(index)).join('');
  // Una medaglia con il suo spessore e il riflesso che la attraversa.
  const solid=medal=>`<div class="cg-shield">
    ${layers(6,index=>`<img src="${medal}" alt="" style="--z:${index}px"${index<5?' class="cg-core"':''}>`)}
    <div class="cg-glint" style="--medal:url('${medal}')"></div>
  </div>`;
  // La scheda è quella vera del tesserino: stesse classi e stessi dati.
  function markup({portrait,age,role,scope,stats,medal}){
    return `<canvas class="cg-sparks" aria-hidden="true"></canvas>
      <div class="cg-rays" aria-hidden="true"></div>
      <div class="cg-scene" aria-hidden="true"><div class="cg-tilt"><div class="cg-enter"><div class="cg-card">
        <div class="cg-back"><span>RETE ZERO</span><small>SERVIZI DI RETE · VALLE NORD</small></div>
        ${layers(5,index=>`<i class="cg-edge" style="--z:${index-5}px"></i>`)}
        <div class="badge-layout cg-layout"><section class="technician-card credential cg-front">
          <div class="card-top"><span>SERVIZI DI RETE · VALLE NORD</span><span>VN–041</span></div>
          <div class="card-person">
            <div class="credential-portrait"><div class="credential-photo">${portrait}</div></div>
            <div class="badge-identity"><small>TITOLARE</small><h3></h3><p class="cg-age">${age}</p>
              <p class="cg-swap cg-role"><span class="cg-before">${role[0]}</span><span class="cg-after">${role[1]}</span><i></i></p>
              <p class="cg-swap"><span class="cg-before">${scope[0]}</span><span class="cg-after">${scope[1]}</span></p></div>
            <div class="credential-medal"><img class="cg-socket" src="${medal}" alt="" width="256" height="256"></div>
          </div>
          <div class="card-stats">${stats}</div>
          <div class="cg-flash"></div><div class="cg-sheen"></div>
        </section></div>
        <div class="cg-slot">
          <img class="cg-shadow" src="${medal}" alt="">
          <div class="cg-wave"></div>
          ${solid(medal)}
        </div>
      </div></div></div></div>
      <div class="cg-words">
        <p>Passaggio di consegne</p>
        <h2 id="cg-title">Valle Nord è nelle tue mani</h2>
        <span id="cg-text"></span>
        <form method="dialog"><button class="primary" autofocus>Continua <span aria-hidden="true">▸</span></button></form>
      </div>`;
  }
  // Scintille dell'impatto: partono dal bordo dello scudo e ricadono.
  function burst(canvas,box){
    const ratio=Math.min(devicePixelRatio||1,2),width=canvas.clientWidth,height=canvas.clientHeight;
    canvas.width=width*ratio;canvas.height=height*ratio;
    const pen=canvas.getContext('2d');
    const area=canvas.getBoundingClientRect();
    const x=box.left-area.left+box.width/2,y=box.top-area.top+box.height/2,force=Math.max(.6,box.width/120);
    const sparks=Array.from({length:110},(_,index)=>{
      const angle=Math.random()*Math.PI*2,ember=index>75,speed=(ember?60+Math.random()*130:260+Math.random()*620)*force;
      return {x:x+Math.cos(angle)*box.width*.4,y:y+Math.sin(angle)*box.height*.42,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-(ember?60:90),
        life:ember?1.1+Math.random()*1.1:.35+Math.random()*.55,age:0,size:(ember?1.1:1.7)*(.6+Math.random()*.8),ember};
    });
    let last=performance.now();
    function frame(now){
      const step=Math.min(.033,Math.max(0,(now-last)/1000));last=now;
      pen.setTransform(ratio,0,0,ratio,0,0);
      pen.clearRect(0,0,width,height);
      pen.globalCompositeOperation='lighter';
      pen.lineCap='round';
      let alive=false;
      for(const spark of sparks){
        spark.age+=step;
        if(spark.age>=spark.life)continue;
        alive=true;
        const drag=Math.exp(-(spark.ember?1.6:3.4)*step),left=1-spark.age/spark.life;
        spark.vx*=drag;spark.vy=spark.vy*drag+(spark.ember?70:520)*step;
        spark.x+=spark.vx*step;spark.y+=spark.vy*step;
        const tail=spark.ember?.012:.032;
        pen.strokeStyle=`hsla(${36+left*14},100%,${58+left*30}%,${left*(spark.ember?.75:1)})`;
        pen.lineWidth=spark.size*(.4+left*.8);
        pen.beginPath();
        pen.moveTo(spark.x,spark.y);
        pen.lineTo(spark.x-spark.vx*tail,spark.y-spark.vy*tail);
        pen.stroke();
      }
      if(alive&&canvas.isConnected)requestAnimationFrame(frame);
      else pen.clearRect(0,0,width,height);
    }
    requestAnimationFrame(frame);
  }
  // L'animazione parte solo con le immagini già pronte, altrimenti il primo giro va a scatti.
  function ready(dialog){
    dialog.classList.add('cg-hold');
    const start=()=>dialog.classList.remove('cg-hold');
    const images=[...dialog.querySelectorAll('img')].map(image=>image.decode().catch(()=>{}));
    Promise.all(images).then(()=>requestAnimationFrame(()=>requestAnimationFrame(start)));
    setTimeout(start,700);
  }
  function play(card){
    const dialog=document.createElement('dialog');
    dialog.className='consegna-dialog';
    dialog.setAttribute('aria-labelledby','cg-title');
    dialog.setAttribute('aria-describedby','cg-text');
    dialog.innerHTML=markup(card);
    const find=selector=>dialog.querySelector(selector);
    find('h3').textContent=card.name||'';
    find('#cg-text').textContent=`Da oggi sei ${card.role[1]}. Le chiamate arrivano a te.`;
    document.body.append(dialog);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let done=calm;
    const finish=()=>{
      done=true;
      dialog.getAnimations({subtree:true}).forEach(animation=>{
        if(animation.effect.getComputedTiming().iterations!==Infinity)animation.finish();
      });
    };
    // Un tocco prima della fine porta alla scena conclusa, il successivo su «Continua» la chiude.
    dialog.addEventListener('click',event=>{
      if(done)return;
      event.preventDefault();
      finish();
    });
    dialog.addEventListener('animationend',event=>{
      if(event.animationName==='cg-fly')burst(find('.cg-sparks'),find('.cg-slot').getBoundingClientRect());
      if(event.animationName==='cg-rise'&&event.target.tagName==='FORM')done=true;
    });
    // Alla fine il tesserino segue il puntatore, come tenuto in mano.
    if(!calm&&matchMedia('(hover: hover)').matches)dialog.addEventListener('pointermove',event=>{
      if(!done)return;
      find('.cg-tilt').style.transform=`rotateX(${(.4-event.clientY/innerHeight)*14}deg) rotateY(${(event.clientX/innerWidth-.5)*20}deg)`;
    });
    dialog.showModal();
    // Lo scudo sta sopra il suo posto nella scheda e il volo comincia dal centro, qualunque sia la misura.
    function place(){
      const base=find('.cg-card'),slot=find('.cg-slot'),target=find('.cg-socket');
      let left=0,top=0;
      for(let node=target;node&&node!==base;node=node.offsetParent){left+=node.offsetLeft+node.clientLeft;top+=node.offsetTop+node.clientTop;}
      const size=target.offsetWidth;
      slot.style.cssText=`left:${left}px;top:${top}px;width:${size}px;--dx:${base.offsetWidth/2-left-size/2}px;--dy:${base.offsetHeight/2-top-size/2}px`;
      base.style.setProperty('--sx',`${left+size/2}px`);
      base.style.setProperty('--sy',`${top+size/2}px`);
    }
    place();
    ready(dialog);
    addEventListener('resize',place);
    dialog.addEventListener('close',()=>removeEventListener('resize',place),{once:true});
  }
  root.RZConsegna={play,solid,burst,ready};
})(globalThis);
