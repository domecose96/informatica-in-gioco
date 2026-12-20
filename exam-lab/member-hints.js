'use strict';
function installMemberHints(cm,project,id,language,suggestions,trigger=/\.[\w$]*$/){
  const menu=document.createElement('div'),input=cm.getInputField();
  menu.id=id+'Hints';menu.className='memberHints';menu.hidden=true;
  menu.setAttribute('role','listbox');menu.setAttribute('aria-label','Suggerimenti '+language);
  cm.getWrapperElement().parentElement.append(menu);
  let rows=[],selected=0,start,end,frame=0;
  function close(){
    cancelAnimationFrame(frame);frame=0;
    menu.hidden=true;
    input.removeAttribute('aria-activedescendant');
    input.removeAttribute('aria-controls');
  }
  function select(index){
    menu.children[selected]?.setAttribute('aria-selected','false');
    selected=(index+rows.length)%rows.length;
    const item=menu.children[selected];
    item.setAttribute('aria-selected','true');
    input.setAttribute('aria-activedescendant',item.id);
    if(item.offsetTop<menu.scrollTop)menu.scrollTop=item.offsetTop;
    if(item.offsetTop+item.offsetHeight>menu.scrollTop+menu.clientHeight)
      menu.scrollTop=item.offsetTop+item.offsetHeight-menu.clientHeight;
  }
  function accept(){
    if(menu.hidden||!project())return close();
    const [name,args]=rows[selected],line=cm.getLine(end.line);
    const tail=line.slice(end.ch).match(/^[\w$]*/)[0];
    const to={line:end.line,ch:end.ch+tail.length};
    const parens=args!==null&&!/^\s*\(/.test(line.slice(to.ch));
    close();
    cm.operation(()=>{
      cm.replaceRange(name+(parens?'()':''),start,to,'complete');
      cm.setCursor(start.line,start.ch+name.length+(parens?(args==='()'?2:1):0));
    });
    cm.focus();
  }
  function show(){
    close();
    const p=project();
    if(!p||!cm.hasFocus()||cm.somethingSelected()||cm.listSelections().length!==1)return;
    end=cm.getCursor();
    if(/comment|string/.test(cm.getTokenTypeAt(end)||''))return;
    const result=suggestions(p,end);
    if(!result)return;
    const query=result.query.toLowerCase(),priority=result.priority;
    start={line:end.line,ch:end.ch-query.length};
    const rank=name=>priority.includes(name)?priority.indexOf(name):priority.length;
    rows=result.rows.filter(([name])=>name.toLowerCase().startsWith(query))
      .sort(([a,x],[b,y])=>rank(a)-rank(b)||a.localeCompare(b)||Number(x==='()')-Number(y==='()'));
    if(!rows.length)return;
    menu.replaceChildren();
    rows.forEach(([name,args,ret,,owner,letter],i)=>{
      const item=document.createElement('div'),kind=document.createElement('b'),label=document.createElement('span'),type=document.createElement('small');
      item.setAttribute('role','option');item.id=id+'Hint'+i;
      kind.textContent=letter||(args===null?'F':'M');
      label.textContent=name+(args||'');type.textContent=owner?ret+' · '+owner:ret;
      item.title=label.textContent+' → '+type.textContent;
      item.append(kind,label,type);menu.append(item);
      item.onmousedown=e=>{e.preventDefault();select(i);accept();};
    });
    const pos=cm.cursorCoords(start,'window'),box=menu.parentElement.getBoundingClientRect();
    const above=pos.top-box.top,below=box.bottom-pos.bottom,up=below<215&&above>below;
    menu.style.maxHeight=Math.min(250,Math.max(30,(up?above:below)-8))+'px';
    menu.hidden=false;
    menu.style.left=Math.max(0,Math.min(pos.left-box.left,box.width-menu.offsetWidth-4))+'px';
    menu.style.top=(up?above-menu.offsetHeight-3:pos.bottom-box.top+3)+'px';
    menu.scrollTop=0;input.setAttribute('aria-controls',menu.id);select(0);
  }
  cm.on('inputRead',(_,change)=>{
    if(!project()||change.origin==='paste'||change.text.length!==1)return;
    if(!menu.hidden||trigger.test(cm.getLine(cm.getCursor().line).slice(0,cm.getCursor().ch))){
      cancelAnimationFrame(frame);frame=requestAnimationFrame(show);
    }
  });
  cm.on('cursorActivity',()=>{
    if(!menu.hidden){
      const pos=cm.getCursor();
      if(pos.line!==end.line||pos.ch!==end.ch||cm.somethingSelected()){
        menu.hidden=true;input.removeAttribute('aria-activedescendant');input.removeAttribute('aria-controls');
      }
    }
  });
  for(const event of ['blur','swapDoc'])cm.on(event,close);
  cm.on('scroll',()=>{if(!frame)close();});
  cm.on('change',(_,change)=>{if(change.origin==='peer'||change.origin==='setValue')close();});
  cm.getWrapperElement().addEventListener('keydown',e=>{
    if(!project()||e.isComposing)return;
    if(e.ctrlKey&&e.code==='Space'){e.preventDefault();e.stopPropagation();show();return;}
    if(frame&&['ArrowDown','ArrowUp','Enter','Tab','Escape'].includes(e.key))show();
    if(menu.hidden||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    if(!['ArrowDown','ArrowUp','Enter','Tab','Escape'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    if(e.key==='Escape')close();
    else if(e.key.startsWith('Arrow'))select(selected+(e.key==='ArrowDown'?1:-1));
    else accept();
  },true);
}
