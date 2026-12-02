/* Integração progressiva O Outro Lado 2.0.
 * Preserva funções, rolagens, autenticação e persistência existentes.
 */
(() => {
  'use strict';
  const assets = window.OPVisualAssets || {};
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ.,?!';
  const KEYS = ['agi', 'for', 'int', 'pre', 'vig'];
  const names = {agi:'Agilidade',for:'Força',int:'Intelecto',pre:'Presença',vig:'Vigor'};
  function normalize(text) {
    return String(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().slice(0,280);
  }
  function decorateAttributes() {
    const wrap = document.querySelector('#agentDetail .attrs');
    if (!wrap || wrap.classList.contains('op-attribute-wheel')) return;
    const buttons = [...wrap.querySelectorAll('button.attr-roll')];
    if (buttons.length !== 5) return;
    wrap.classList.add('op-attribute-wheel');
    const art = new Image();
    art.className = 'op-attribute-art';
    art.src = assets.attributes || './assets/atributos-moldura.svg';
    art.alt = '';
    art.setAttribute('aria-hidden','true');
    wrap.prepend(art);
    buttons.forEach((b,i) => {
      const key = KEYS[i];
      b.dataset.opAttr = key;
      b.setAttribute('aria-label', 'Rolar '+names[key]+': '+b.querySelector('b')?.textContent);
      b.title = 'Rolar '+names[key];
    });
  }
  function buildTranslator() {
    if (document.getElementById('v-tradutor')) return;
    const nav = document.querySelector('.side .nav');
    const main = document.querySelector('.app main');
    if (!nav || !main) return;
    const button = document.createElement('button');
    button.type='button'; button.dataset.view='tradutor'; button.id='op-nav-tradutor';
    button.textContent='ᚷ  Tradutor paranormal';
    nav.append(button);

    const section = document.createElement('section');
    section.className='view'; section.id='v-tradutor';
    section.innerHTML = `<div class="section" style="margin-top:0"><div><div class="eyebrow">FERRAMENTA DA ORDEM</div><h2>Tradutor paranormal</h2><p>Converta mensagens em símbolos do alfabeto compartilhado com a campanha.</p></div></div>
      <div class="op-translate-layout">
       <article class="card op-translator-panel"><h2>Decifrar o impossível</h2>
       <p>Digite o texto. A imagem usa os símbolos originais fornecidos para O Outro Lado.</p>
       <label for="op-original-text">MENSAGEM</label>
       <textarea id="op-original-text" maxlength="280" spellcheck="false" placeholder="O MEDO É INFINITO">O MEDO É INFINITO</textarea>
       <div class="op-translator-controls">
         <button class="btn primary" id="op-export-glyphs" type="button">⬇ Exportar imagem PNG</button>
         <button class="btn" id="op-clear-glyphs" type="button">Limpar</button>
       </div><p class="op-translation-explain">Acentos são convertidos para letras sem acento. Espaços e pontuação são preservados. A tradução é visual, sem modificar suas fichas.</p></article>
       <article class="card op-translator-panel"><h2>Mensagem codificada</h2>
       <div id="op-glyph-result" class="op-glyph-display" role="img" aria-label="Mensagem em símbolos"></div>
       <p class="op-translation-explain">Passe o cursor sobre um símbolo para identificar a letra correspondente.</p></article>
      </div>`;
    main.append(section);
    button.addEventListener('click',()=>{
      if (typeof window.view==='function') window.view('tradutor');
      else {
        document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));
        section.classList.add('active');
      }
      const title=document.getElementById('title');
      if(title) title.textContent='Tradutor paranormal';
    });
    const input=document.getElementById('op-original-text');
    input.addEventListener('input', renderGlyphs);
    document.getElementById('op-clear-glyphs').addEventListener('click',()=>{
      input.value='';renderGlyphs();input.focus();
    });
    document.getElementById('op-export-glyphs').addEventListener('click',exportGlyphs);
    renderGlyphs();
  }
  function renderGlyphs() {
    const output=document.getElementById('op-glyph-result');
    const input=document.getElementById('op-original-text');
    if (!output || !input) return;
    output.replaceChildren();
    const raw=normalize(input.value);
    for(const char of raw){
      const index=LETTERS.indexOf(char);
      let el=document.createElement('span');
      if (char===' ' || char==='\n') {
        el.className='op-glyph-space';
        if(char==='\n') {el.style.flexBasis='100%';el.style.height='0'}
      } else if(index>=0) {
        el.className='op-glyph-cell';
        if (assets.alphabet){
          el.style.backgroundImage='url("'+assets.alphabet+'")';
          el.style.backgroundPosition='-'+(index%10*46)+'px -'+(Math.floor(index/10)*46)+'px';
        }else {el.className='op-glyph-other';el.textContent=char}
        el.title=char;
      } else {
        el.className='op-glyph-other';el.textContent=char;
      }
      output.append(el);
    }
    output.setAttribute('aria-label','Símbolos para: '+raw);
  }
  function exportGlyphs() {
    const text=normalize(document.getElementById('op-original-text')?.value);
    if(!text || !assets.alphabet)return;
    const image=new Image();
    image.onload=()=>{
      const columns=12, cell=46, pad=24;
      const rows=[]; let row=[];
      for(const char of text) {
        if(char==='\n'){rows.push(row);row=[];continue}
        if(row.length>=columns){rows.push(row);row=[]}
        row.push(char);
      }
      rows.push(row);
      const canvas=document.createElement('canvas');
      canvas.width=columns*cell+pad*2;
      canvas.height=Math.max(138,rows.length*cell+pad*2);
      const ctx=canvas.getContext('2d');
      if(!ctx)return;
      ctx.fillStyle='#0d0c12';ctx.fillRect(0,0,canvas.width,canvas.height);
      rows.forEach((line,r)=>line.forEach((char,c)=>{
        const index=LETTERS.indexOf(char);
        if(index>=0){
          ctx.drawImage(image,(index%10)*46,Math.floor(index/10)*46,46,46,pad+c*cell,pad+r*cell,46,46);
        } else if(char!==' ') {
          ctx.fillStyle='#e6bdae';ctx.font='21px Georgia,serif';
          ctx.fillText(char,pad+c*cell+14,pad+r*cell+31);
        }
      }));
      const a=document.createElement('a');
      a.download='mensagem-outro-lado.png';
      a.href=canvas.toDataURL('image/png');
      a.click();
    };
    image.src=assets.alphabet;
  }
  function linkPreview() {
    const actions=document.querySelector('#v-home .hero .actions');
    if(!actions || actions.querySelector('.op-preview-link'))return;
    const link=document.createElement('a');
    link.href='./visual-v2.html'; link.target='_blank'; link.rel='noopener noreferrer';
    link.className='btn op-preview-link';
    link.title='Conceito visual independente com dados de demonstração';
    link.textContent='✧ Ver conceito 2.0 (prévia)';
    actions.append(link);
  }
  function initialize(){
    const detail=document.getElementById('agentDetail');
    if(detail) {
      decorateAttributes();
      new MutationObserver(decorateAttributes).observe(detail,{childList:true});
    }
    buildTranslator();
    linkPreview();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initialize,{once:true});
  else initialize();
})();
