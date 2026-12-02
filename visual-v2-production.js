/* O OUTRO LADO 2.0 — interface baseada nas fichas REAIS do aplicativo.
   Não cria personagens falsos nem substitui a autenticação e o banco existentes. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const labels={combatente:'Combatente',especialista:'Especialista',ocultista:'Ocultista',sobrevivente:'Sobrevivente'};
  const text=(tag,klass,value)=>{
    const node=document.createElement(tag);
    if(klass)node.className=klass;
    if(value!==undefined)node.textContent=String(value);
    return node;
  };
  const currentAgent=()=>{
    try{return typeof current==='function'?current():null}catch(e){return null}
  };
  const getAgents=()=>{
    try{return typeof agents!=='undefined'&&Array.isArray(agents)?agents:[]}catch(e){return []}
  };
  const safeStats=c=>{
    try {return typeof stats==='function'?stats(c):{pv:c.pvNow||0,pe:c.peNow||0,san:c.sanNow||0}} catch(e) {
      return {pv:c.pvNow||0,pe:c.peNow||0,san:c.sanNow||0};
    }
  };
  const cap=(value,maximum)=>{
    const n=Math.max(0,Number(value)||0),m=Math.max(0,Number(maximum)||0);
    return m?Math.max(0,Math.min(100,(n/m)*100)):0;
  };
  function goPage(page){
    if(typeof window.view==='function')window.view(page);
    else document.querySelector('.side .nav [data-view="'+page+'"]')?.click();
  }
  function openAgent(id){
    try{selected=id}catch(_){}
    if(typeof window.render==='function')window.render();
    goPage('agents');
    $('agentDetail')?.scrollIntoView({block:'start',behavior:'smooth'});
  }
  function makeHome(){
    const home=$('v-home');
    const hero=home?.querySelector('.hero');
    if(!home||!hero||hero.classList.contains('op2-production-hero'))return;
    hero.classList.add('op2-production-hero');
    const copy=text('div','op2-hero-copy');
    while(hero.firstChild) copy.appendChild(hero.firstChild);
    hero.append(copy);
    const title=copy.querySelector('h2');
    if(title)title.innerHTML='O HORROR NÃO ESPERA.<br><em>SEUS AGENTES TAMBÉM NÃO.</em>';
    const intro=copy.querySelector('p');
    if(intro)intro.textContent='Suas fichas, rituais, combates e investigações reunidos em um único arquivo. Tudo conectado aos seus agentes reais.';
    const aside=text('aside','op2-casefile');
    aside.id='op2-real-casefile';
    hero.append(aside);

    const stats=home.querySelector('.stats');
    const heading=text('div','op2-home-agents-head');
    heading.id='op2-real-agents-heading';
    heading.append(text('h2',null,'Agentes em atividade'));
    const all=text('button','btn small','Abrir fichas →');
    all.type='button';all.addEventListener('click',()=>{
      const btn=$('op-nav-visual-cards');
      if(btn)btn.click(); else goPage('agents');
    });
    heading.append(all);
    const grid=text('div','op2-home-roster');
    grid.id='op2-real-roster';
    if(stats){stats.after(heading);heading.after(grid)}
    else{hero.after(heading);heading.after(grid)}
    drawHome();
  }
  function resourceLine(name,value,max,variant){
    const row=text('div','op2-resourceline '+variant);
    const pct=cap(value,max);
    row.append(text('span',null,name));
    const track=text('div','track');
    const fill=text('span');fill.style.width=pct.toFixed(1)+'%';
    track.append(fill);row.append(track);
    row.append(text('b',null,String(value)+' / '+String(max)));
    return row;
  }
  function drawHome(){
    const aside=$('op2-real-casefile'),grid=$('op2-real-roster');
    if(!aside||!grid)return;
    aside.replaceChildren();
    const head=text('div','op2-filehead');
    head.append(text('strong',null,'ARQUIVO ATIVO'),text('span',null,'DADOS DA FICHA'));
    aside.append(head);
    const c=currentAgent();
    if(!c){
      aside.append(text('div','op2-empty','Nenhum agente selecionado. Cadastre um personagem para começar.'));
      const actions=text('div','op2-caseactions'),create=text('button','btn primary small','＋ Criar agente');
      create.type='button';create.addEventListener('click',()=>{
        if(typeof window.openModal==='function')window.openModal();
      });actions.append(create);aside.append(actions);
    } else{
      const line=text('div','op2-charline');
      const avatar=text('div','op2-avatar',String(c.name||'?').trim().charAt(0).toUpperCase());
      const info=text('div');
      info.append(text('div','op2-charname',c.name||'Agente sem nome'));
      info.append(text('div','op2-subname',(labels[c.class]||c.class||'Agente')+' · '+
        (c.class==='sobrevivente'?'Estágio '+(c.stage||1):'NEX '+(c.nex||5)+'%')));
      line.append(avatar,info);aside.append(line);
      const maximum=safeStats(c);
      aside.append(resourceLine('Vida',c.pvNow??maximum.pv,maximum.pv,'pv'));
      aside.append(resourceLine('Esforço',(Number(c.peNow??maximum.pe)||0)+(Number(c.peTemp)||0),maximum.pe,'pe'));
      aside.append(resourceLine('Sanidade',c.sanNow??maximum.san,maximum.san,'san'));
      const actions=text('div','op2-caseactions');
      const sheet=text('button','btn primary small','Abrir ficha');
      sheet.type='button';sheet.addEventListener('click',()=>openAgent(c.id));
      const dice=text('button','btn small','Rolar AGI');
      dice.type='button';dice.addEventListener('click',()=>{
        if(typeof window.rollCharacterAttribute==='function')window.rollCharacterAttribute(c.id,'agi');
        else goPage('roll');
      });
      actions.append(sheet,dice);aside.append(actions);
    }

    grid.replaceChildren();
    const list=getAgents();
    if(!list.length){
      grid.append(text('div','op2-home-empty','As fichas cadastradas na sua conta aparecerão aqui.'));
      return;
    }
    list.slice(0,6).forEach(c=>{
      const b=text('button','op2-miniagent');b.type='button';
      b.title='Abrir a ficha de '+(c.name||'Agente');
      const header=text('div','op2-minihead');
      header.append(text('span','op2-miniavatar',String(c.name||'?').trim().charAt(0).toUpperCase()));
      const heading=text('div');heading.style.minWidth='0';
      heading.append(text('div','op2-mininame',c.name||'Sem nome'));
      heading.append(text('div','op2-miniclass',labels[c.class]||c.class||'Agente'));
      header.append(heading);
      const meta=text('div','op2-minidata');
      meta.append(text('span',null,c.class==='sobrevivente'?'Estágio '+(c.stage||1):'NEX '+(c.nex||5)+'%'));
      const totals=safeStats(c);
      meta.append(text('span',null,'PV '+(c.pvNow??totals.pv)+'/'+totals.pv));
      meta.append(text('span',null,'SAN '+(c.sanNow??totals.san)+'/'+totals.san));
      b.append(header,meta);
      b.addEventListener('click',()=>openAgent(c.id));
      grid.append(b);
    });
  }
  function parseFormula(source){
    const raw=String(source||'').replace(/\s+/g,'').toLowerCase();
    if(!raw||raw.length>88)throw Error('Digite uma fórmula de até 88 caracteres (ex.: 2d20+5).');
    const terms=raw.match(/[+-]?(?:\d{1,2}d\d{1,4}|\d{1,5})/g)||[];
    if(terms.join('')!==raw ||terms.length>16)throw Error('Fórmula inválida. Use dados como 2d20+5-1d6.');
    let dice=0, total=0;
    const lines=[];
    for(const item of terms){
      const sign=item[0]==='-'?-1:1;
      const value=item.replace(/^[+-]/,'');
      if(value.includes('d')){
        const [num,sides]=value.split('d').map(Number);
        if(num<1||num>40||sides<2||sides>1000)throw Error('Use de 1 a 40 dados por termo e faces entre 2 e 1000.');
        dice+=num;
        if(dice>80)throw Error('O máximo permitido é de 80 dados por rolagem.');
        const results=Array.from({length:num},()=>Math.floor(Math.random()*sides)+1);
        const sum=results.reduce((a,b)=>a+b,0)*sign;
        total+=sum;
        lines.push((sign<0?'-':'')+num+'d'+sides+': ['+results.join(', ')+'] → '+(sum>=0?'+':'')+sum);
      } else{
        const number=Number(value)*sign;total+=number;
        lines.push('Modificador: '+(number>=0?'+':'')+number);
      }
    }
    return {total,detail:lines.join(' · '),formula:raw};
  }
  function makeDice(){
    const panel=$('agentSkillsPanel');
    if(!panel||$('op2-custom-dice'))return;
    const section=text('section','card agent-panel');
    section.id='op2-custom-dice';
    section.innerHTML='<div class="op2-dice-head"><div><h3>Dados personalizados</h3><p>Fórmulas de rolagem salvas no personagem ativo e registradas no histórico.</p></div></div>'+
      '<div class="op2-dice-fields">'+
      '<label class="op2-formula">FÓRMULA<input id="op2-dice-formula" autocomplete="off" placeholder="2d20+5" maxlength="88"></label>'+
      '<label class="op2-name">NOME (OPCIONAL)<input id="op2-dice-name" autocomplete="off" placeholder="Ataque especial" maxlength="50"></label>'+
      '<button type="button" class="btn primary" id="op2-dice-roll">⚄ Rolar</button>'+
      '<button type="button" class="btn" id="op2-dice-save">＋ Salvar</button>'+
      '</div><div class="op2-dice-result" id="op2-dice-result" role="status" aria-live="polite">Escolha um personagem para rolar os dados.</div>'+
      '<div class="op2-dice-saved" id="op2-dice-presets"></div>'+
      '<div class="op2-info">Fórmulas como 2d20+5 somam os dados. Para testes de atributos e perícias com maior ou menor dado, use os botões oficiais da ficha.</div>';
    panel.after(section);
    $('op2-dice-roll').addEventListener('click',rollDice);
    $('op2-dice-save').addEventListener('click',saveDice);
    $('op2-dice-formula').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();rollDice()}});
    drawDice();
  }
  let lastDiceAgent='';
  function drawDice(){
    const target=$('op2-dice-presets');
    if(!target)return;
    const c=currentAgent();
    const id=c?.id||'';
    if(lastDiceAgent!==id){
      lastDiceAgent=id;
      $('op2-dice-result').textContent=c?'Personalize sua rolagem para '+(c.name||'este agente')+'.':'Cadastre ou selecione um agente para salvar e rolar dados.';
      $('op2-dice-name').value='';
      $('op2-dice-formula').value='';
    }
    target.replaceChildren();
    if(!c)return;
    const presets=Array.isArray(c.opCustomDice)?c.opCustomDice:[];
    if(!presets.length){target.append(text('small','muted','Você ainda não salvou fórmulas para este agente.'));return}
    presets.forEach(p=>{
      const box=text('span','op2-saved');
      const play=text('button',null,(p.name||'Dado')+' · '+p.formula);
      play.type='button';play.title='Rolar '+p.formula;
      play.addEventListener('click',()=>{
        $('op2-dice-formula').value=p.formula;
        $('op2-dice-name').value=p.name||'';
        rollDice();
      });
      const remove=text('button',null,'×');
      remove.type='button';remove.title='Remover fórmula salva';
      remove.setAttribute('aria-label','Remover fórmula '+(p.name||p.formula));
      remove.addEventListener('click',()=>{
        c.opCustomDice=(Array.isArray(c.opCustomDice)?c.opCustomDice:[]).filter(x=>x.id!==p.id);
        if(typeof window.db==='function')window.db();
        drawDice();
      });
      box.append(play,remove);target.append(box);
    });
  }
  function showResult(message,error=false){
    const box=$('op2-dice-result');if(!box)return;
    box.classList.toggle('op2-error',Boolean(error));box.textContent=String(message);
  }
  function rollDice(){
    const c=currentAgent();
    if(!c){showResult('Selecione um personagem antes de rolar.',true);return}
    const formula=$('op2-dice-formula')?.value||'';
    try{
      const rolled=parseFormula(formula);
      const label=$('op2-dice-name').value.trim()||'Dados personalizados';
      showResult('TOTAL: '+rolled.total+'\n'+rolled.detail);
      if(typeof window.addHist==='function'){
        window.addHist({agent:c.name||'Agente',label,detail:rolled.formula+' → '+rolled.detail,
          total:rolled.total,dt:null,passed:null,status:'RESULTADO',kind:'Dados personalizados'});
      }
    }catch(e){showResult(e.message||'Fórmula inválida.',true)}
  }
  function saveDice(){
    const c=currentAgent();
    if(!c){showResult('Selecione um personagem antes de salvar.',true);return}
    const formula=$('op2-dice-formula')?.value||'';
    try{parseFormulaValidation(formula)}catch(e){showResult(e.message||'Fórmula inválida.',true);return}
    const name=$('op2-dice-name').value.trim().slice(0,50)||'Rolagem '+(Array.isArray(c.opCustomDice)?c.opCustomDice.length+1:1);
    const presets=Array.isArray(c.opCustomDice)?c.opCustomDice:[];
    if(presets.length>=20){showResult('Máximo de 20 fórmulas por personagem.',true);return}
    if(presets.some(p=>p.formula===formula.replace(/\s+/g,'').toLowerCase()&&p.name===name)){
      showResult('Essa fórmula já está salva com o mesmo nome.',true);return;
    }
    c.opCustomDice=[...presets,{id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),
       name,formula:formula.replace(/\s+/g,'').toLowerCase()}];
    if(typeof window.db==='function')window.db();
    showResult('Fórmula '+name+' salva no personagem '+(c.name||'')+'.');
    drawDice();
  }
  function parseFormulaValidation(formula){
    const raw=String(formula||'').replace(/\s+/g,'').toLowerCase();
    if(!raw||raw.length>88)throw Error('Digite uma fórmula de até 88 caracteres.');
    const terms=raw.match(/[+-]?(?:\d{1,2}d\d{1,4}|\d{1,5})/g)||[];
    if(terms.join('')!==raw || terms.length>16)throw Error('Fórmula inválida. Use 2d20+5-1d6.');
    let count=0;
    for(const token of terms){
      const value=token.replace(/^[+-]/,'');
      if(value.includes('d')){
        const [num,sides]=value.split('d').map(Number);
        if(num<1||num>40||sides<2||sides>1000)throw Error('Dados: entre 1 e 40 unidades, de d2 até d1000.');
        count+=num;
      }
    }
    if(count>80)throw Error('O máximo é de 80 dados por rolagem.');
  }
  function refreshProduction(){
    drawHome();drawDice();
  }
  function boot(){
    makeHome();makeDice();
    if(typeof window.render==='function'){
      const existing=window.render;
      if(!existing.op2ProductionWrapped){
        const wrapped=function(...args){
          const result=existing.apply(this,args);
          queueMicrotask(refreshProduction);
          return result;
        };
        wrapped.op2ProductionWrapped=true;
        window.render=wrapped;
      }
    }
    refreshProduction();
    window.addEventListener('storage',refreshProduction);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
