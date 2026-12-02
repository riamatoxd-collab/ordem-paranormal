/* Cartões de personagens e barras de recurso da reimaginação.
   Usa os mesmos agentes ativos da ficha original, sem migração de dados. */
(() => {
  'use strict';
  const classLabel={combatente:'Combatente',especialista:'Especialista',ocultista:'Ocultista',sobrevivente:'Sobrevivente'};
  const el=(tag,cls,text)=>{
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text!==undefined)n.textContent=String(text);
    return n;
  };
  function currentCharacters(){
    try {
      if(typeof agents!=='undefined'&&Array.isArray(agents))return agents;
    }catch(_){}
    try{return JSON.parse(localStorage.getItem('op_agents')||'[]')}catch(_){return []}
  }
  function makeCharactersView(){
    if(document.getElementById('v-visual-cards'))return;
    const nav=document.querySelector('.side .nav');
    const main=document.querySelector('.app main');
    if(!nav||!main)return;
    const button=el('button',null,'♧  Personagens • visual 2.0');
    button.type='button';button.id='op-nav-visual-cards';button.dataset.view='visual-cards';
    nav.insertBefore(button,nav.children[2]||null);
    const viewNode=el('section','view');
    viewNode.id='v-visual-cards';
    viewNode.innerHTML='<div class="op-character-toolbar"><div><div class="eyebrow">ARQUIVO DE OPERAÇÕES</div><h2>Meus personagens</h2><p>Suas fichas reais, agora em cartões. Abra uma ficha para continuar de onde parou.</p></div><input class="op-character-search" id="op-char-search" type="search" placeholder="Pesquisar agente..." aria-label="Pesquisar agentes"></div><div id="op-character-grid" class="op-character-grid"></div>';
    main.append(viewNode);
    button.addEventListener('click',()=>{
      if(typeof window.view==='function')window.view('visual-cards');
      else{
        document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
        viewNode.classList.add('active');
      }
      const title=document.getElementById('title');
      if(title)title.textContent='Meus personagens';
      renderCards();
    });
    document.getElementById('op-char-search').addEventListener('input',renderCards);
    const actions=document.querySelector('#v-home .hero .actions');
    if(actions){
      const open=el('button','btn', '♧ Ver personagens em cartões');
      open.type='button';open.addEventListener('click',()=>button.click());
      actions.append(open);
    }
    renderCards();
  }
  function renderCards(){
    const grid=document.getElementById('op-character-grid');
    if(!grid)return;
    grid.replaceChildren();
    const query=(document.getElementById('op-char-search')?.value||'').toLocaleLowerCase('pt-BR').trim();
    const characters=currentCharacters().filter(c=>String(c.name||'').toLocaleLowerCase('pt-BR').includes(query));
    if(!characters.length) {
      const empty=el('div','op-empty-characters',query?'Nenhum agente encontrado.':'Nenhum personagem cadastrado. Crie sua primeira ficha pelo menu Agentes.');
      empty.style.gridColumn='1/-1';grid.append(empty);return;
    }
    characters.forEach(c=>{
      const card=el('article','card op-character-card');
      const head=el('div','op-character-head');
      const avatar=el('span','op-character-avatar',(c.name||'?').trim().charAt(0).toUpperCase());
      const text=el('div');
      text.append(el('div','op-character-name',c.name||'Sem nome'),el('div','op-character-sub',
        (classLabel[c.class]||c.class||'Agente')+' • '+(c.class==='sobrevivente'?'Estágio '+(c.stage||1):'NEX '+(c.nex||5)+'%')));
      head.append(avatar,text);
      const info=el('dl','op-character-data');
      const data=[['Classe',classLabel[c.class]||c.class||'—'],['Trilha',c.trail||'—'],['Origem',c.origin||'—'],['Patente',c.patent||c.patentName||'—']];
      data.forEach(([k,v])=>{const box=el('div');box.append(el('dt',null,k),el('dd',null,v));info.append(box)});
      const foot=el('div','op-character-foot');
      foot.append(el('small','muted','FICHA DO AGENTE'));
      const open=el('button','btn primary small','Abrir ficha →');
      open.type='button';
      open.addEventListener('click',()=>{
        try{if(typeof selected!=='undefined')selected=c.id}catch(_){}
        if(typeof window.render==='function')window.render();
        if(typeof window.view==='function')window.view('agents');
        document.getElementById('agentDetail')?.scrollIntoView({behavior:'smooth',block:'start'});
      });
      foot.append(open);
      card.append(head,info,foot);
      grid.append(card);
    });
  }
  function drawResourceMeters(){
    const resource=document.querySelector('#agentDetail .resource');
    if(!resource)return;
    const items=[...resource.children].filter(x=>x.classList.contains('res')).slice(0,3);
    items.forEach(box=>{
      if(box.querySelector('.op-meter'))return;
      const value=box.querySelector('strong')?.textContent?.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
      if(!value)return;
      const current=Number(value[1]),max=Number(value[2]);
      const pct=max>0?Math.max(0,Math.min(100,current/max*100)):0;
      const meter=el('div','op-meter');
      const fill=el('span','op-meter-fill');
      fill.style.width=pct.toFixed(1)+'%';
      meter.append(fill);box.append(meter);
    });
  }
  function initialize(){
    makeCharactersView();
    const detail=document.getElementById('agentDetail');
    if(detail){
      drawResourceMeters();
      new MutationObserver(drawResourceMeters).observe(detail,{childList:true});
    }
    window.addEventListener('storage',()=>{
      if(document.getElementById('v-visual-cards')?.classList.contains('active'))renderCards();
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});
  else initialize();
})();
