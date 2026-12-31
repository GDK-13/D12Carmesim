// Atalhos e facilidades de edição/criação
(()=>{
const edit=()=>editMode&&document.querySelector("#ed");
const changed=()=>edit()?.dispatchEvent(new Event("input",{bubbles:true}));
const mk=(txt,title,fn,cls="tb")=>{const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=txt;b.title=title;b.onmousedown=e=>e.preventDefault();b.onclick=fn;return b};

// ---- tabelas ----
function table(op){
  const n=getSelection().anchorNode,cell=(n?.nodeType===1?n:n?.parentElement)?.closest("#ed td,#ed th");
  if(!cell){toast("Clique dentro de uma célula primeiro");return}
  const tr=cell.parentElement,t=cell.closest("table"),i=cell.cellIndex;
  if(op==="+l"){const r=tr.cloneNode(true);[...r.cells].forEach(c=>c.innerHTML="<br>");tr.after(r)}
  if(op==="-l")t.rows.length>1?tr.remove():t.remove();
  if(op==="+c")[...t.rows].forEach(r=>{const c=r.cells[Math.min(i,r.cells.length-1)],x=document.createElement(c.tagName);x.innerHTML="<br>";c.after(x)});
  if(op==="-c"){if(tr.cells.length>1)[...t.rows].forEach(r=>r.cells[i]?.remove());else t.remove()}
  changed();
}

// ---- imagens: reduz antes de inserir (limite de 1 MB por página) ----
async function image(file){
  let src;
  try{
    if(/gif|svg/.test(file.type))throw 0;
    const im=await createImageBitmap(file),k=Math.min(1,1000/Math.max(im.width,im.height));
    const c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;
    c.getContext("2d").drawImage(im,0,0,c.width,c.height);
    src=c.toDataURL("image/webp",.78);
  }catch(e){src=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(file)})}
  if(edit())insertImg(src);
}
addEventListener("change",e=>{
  if(e.target.id!=="file"||!e.target.files[0])return;
  e.stopImmediatePropagation();image(e.target.files[0]);e.target.value="";
},true);

// colar: imagem é reduzida; texto entra sem a formatação de fora
addEventListener("paste",e=>{
  if(!e.target.closest?.("#ed")||!editMode)return;
  const img=[...e.clipboardData.files].find(f=>f.type.startsWith("image/"));
  const text=e.clipboardData.getData("text/plain");
  if(!img&&!text)return;
  e.preventDefault();
  img?image(img):document.execCommand("insertText",false,text);
});

// ---- atalhos ----
addEventListener("keydown",e=>{
  if(!(e.ctrlKey||e.metaKey))return;
  const k=e.key.toLowerCase(),form=document.querySelector("#hbf");
  if(k==="s"){e.preventDefault();if(editMode)endEdit();else form?.requestSubmit()}
  else if(k==="enter"&&form){e.preventDefault();form.requestSubmit()}
  else if(k==="e"&&!editMode&&route.v==="p"){e.preventDefault();startEdit()}
  else if(k==="k"&&editMode){e.preventDefault();handleCmd("link")}
});

// ---- rascunho da oficina ----
const key=f=>"carmesim-rascunho-"+hbTab+"-"+(f.dataset.eid||"novo");
// rascunho de uma entrada que mudou depois (ex.: pela outra pessoa) é ignorado
const base=f=>JSON.stringify(S.hb[hbTab].find(x=>x.id===f.dataset.eid)||null);
addEventListener("click",e=>{const f=document.querySelector("#hbf");
  if(f&&e.target.closest?.('[data-act="hbcancel"]'))localStorage.removeItem(key(f))},true);
addEventListener("input",e=>{
  const f=e.target.closest?.("#hbf");if(!f)return;
  try{localStorage.setItem(key(f),JSON.stringify({base:base(f),d:Object.fromEntries(new FormData(f))}))}catch(x){}
  if(e.target.tagName==="TEXTAREA"){e.target.style.height="auto";e.target.style.height=e.target.scrollHeight+2+"px"}
});
addEventListener("submit",e=>{
  const f=e.target;if(f.id==="hbf"&&f.elements.nome?.value.trim())try{localStorage.removeItem(key(f))}catch(x){}
},true);

// ---- botões extras (reaplicados a cada redesenho) ----
function enhance(){
  const bar=document.querySelector("#toolbar");
  if(bar&&!bar.dataset.qol){bar.dataset.qol=1;
    const end=bar.querySelector(".end");
    for(const [op,l,t] of [["+l","+ linha","Nova linha abaixo"],["-l","− linha","Apagar linha"],["+c","+ coluna","Nova coluna à direita"],["-c","− coluna","Apagar coluna"]])
      bar.insertBefore(mk(l,t,()=>table(op)),end);
  }
  const acts=document.querySelector(".thead .actions");
  if(acts&&route.v==="p"&&!acts.dataset.qol){acts.dataset.qol=1;
    (acts.querySelector(".mais>div")||acts).append(mk("Duplicar","Criar uma cópia desta página",()=>{
      const p=cur(),n={id:uid(),t:p.t+" (cópia)",c:p.c,h:p.h,u:Date.now()};
      S.pages.push(n);save();go("p",n.id);toast("Página duplicada");
    },"btn ghost"));
  }
  const f=document.querySelector("#hbf");
  if(f&&!f.dataset.qol){f.dataset.qol=1;
    try{const r=JSON.parse(localStorage.getItem(key(f))),d=r&&r.base===base(f)?r.d:null;
      if(d){for(const [n,v] of Object.entries(d))if(f.elements[n])f.elements[n].value=v;toast("Rascunho recuperado")}}catch(x){}
    if(f.dataset.eid)f.append(mk("Salvar como cópia","Cria outra entrada a partir desta",()=>{
      try{localStorage.removeItem(key(f))}catch(x){}
      f.dataset.eid="";f.elements.nome.value+=" (cópia)";f.requestSubmit();
    },"btn ghost"));
  }
}
new MutationObserver(enhance).observe(document.body,{childList:true,subtree:true});
enhance();
})();

// ======== edição ========
(()=>{
const css=document.createElement("style");css.textContent=`
#toolbar .tb.on{background:var(--red);color:var(--on);border-color:var(--red)}
#tam{font-size:.8rem;color:var(--dim)}#tam.alto{color:var(--red);font-weight:700}
#imgbar{position:fixed;z-index:55;display:flex;gap:4px;background:var(--card);border:1px solid var(--red);border-radius:9px;padding:4px;box-shadow:var(--shadow)}
#toast.acao{pointer-events:auto}#toast button{margin-left:10px;padding:1px 10px}
.hlist{max-height:55vh;overflow:auto}.hlist .card p{color:var(--dim)}
.oficina .filtros{display:flex;gap:8px;margin:8px 0}.oficina .filtros input,.oficina .filtros select{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:7px;padding:6px 9px}.oficina .filtros input{flex:1;min-width:0}`;
document.head.append(css);
const $1=s=>document.querySelector(s);
const btn=(txt,fn,cls="btn ghost",title="")=>{const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=txt;b.title=title;b.onclick=fn;return b};
const texto=h=>{const t=document.createElement("template");t.innerHTML=h;return t.content.textContent.replace(/\s+/g," ").trim()};
const sujar=()=>$1("#ed")?.dispatchEvent(new Event("input",{bubbles:true}));

// ---- histórico de versões (só neste navegador) ----
const HK="carmesim-hist-v1";
const ler=()=>{try{return JSON.parse(localStorage.getItem(HK))||{}}catch(e){return{}}};
window.guardar=(id,h)=>{
  const H=ler(),L=H[id]||(H[id]=[]);
  if(L[0]?.h===h)return;
  L.unshift({h,u:Date.now()});L.length=Math.min(L.length,10);
  // corta as versões mais antigas se passar de ~1,5 MB
  const todas=()=>Object.values(H).flat();
  while(todas().reduce((s,v)=>s+v.h.length,0)>15e5&&todas().length>1){
    const velha=todas().sort((a,b)=>a.u-b.u)[0];
    for(const k in H)H[k]=H[k].filter(v=>v!==velha);
  }
  try{localStorage.setItem(HK,JSON.stringify(H))}catch(e){}
};
const iniciar=startEdit;
startEdit=function(){const p=cur();if(!p)return;guardar(p.id,p.h);iniciar()};
function historico(){
  const p=cur(),L=ler()[p.id]||[];
  modal('<h3>Versões anteriores</h3><p class="muted">Guardadas neste navegador a cada vez que a edição começa.</p><div class="hlist"></div><div class="actions"><button class="btn ghost" data-act="close">Fechar</button></div>');
  const box=$1(".hlist");
  if(!L.length)box.textContent="Ainda não há versões desta página.";
  for(const v of L){
    const d=document.createElement("div");d.className="card";
    d.innerHTML="<b></b><p></p>";
    d.firstChild.textContent=new Date(v.u).toLocaleString("pt-BR");
    d.lastChild.textContent=texto(v.h).slice(0,160)||"(vazia)";
    d.append(btn("Restaurar esta",()=>{guardar(p.id,p.h);const a=S.pages.find(x=>x.id===p.id);if(!a)return;a.h=v.h;a.u=Date.now();TXT[a.id]=undefined;save();closeModal();draw();toast("Versão restaurada")},"btn ghost mini"));
    box.append(d);
  }
}

// ---- desfazer exclusão ----
function desfazivel(msg,fn){
  const t=$1("#toast");toast(msg,1);t.classList.add("acao");
  t.append(btn("Desfazer",()=>{fn();t.classList.remove("show","acao")},"mini"));
  setTimeout(()=>t.classList.remove("acao"),6000);
}
addEventListener("click",e=>{
  const el=e.target.closest?.('[data-act="del"],[data-act="hbdel"]');if(!el)return;
  if(el.dataset.act==="del"){
    const p={...cur()},i=S.pages.findIndex(x=>x.id===p.id);
    setTimeout(()=>{if(!S.pages.some(x=>x.id===p.id))desfazivel('"'+p.t+'" excluída.',()=>{S.pages.splice(i,0,p);save();go("p",p.id);drawNav()})});
  }else{
    const k=hbTab,item=S.hb[k].find(x=>x.id===el.dataset.id);
    setTimeout(()=>{if(item&&!S.hb[k].some(x=>x.id===item.id))desfazivel('"'+item.nome+'" excluído.',()=>{S.hb[k].push(item);save();draw()})});
  }
},true);

// ---- guardar a posição do cursor ao abrir janelas ----
let marca=null;
const marcar=()=>{const s=getSelection(),e=$1("#ed");marca=e&&s.rangeCount&&e.contains(s.anchorNode)?s.getRangeAt(0).cloneRange():null};
const voltar=()=>{const e=$1("#ed");if(!e)return;e.focus();if(marca){const s=getSelection();s.removeAllRanges();s.addRange(marca)}};
const comando=handleCmd;
handleCmd=function(c,v){
  if(!editMode)return;
  marcar();
  if(c==="link")return janelaLink();
  comando(c,v);
};
const imagem=insertImg;
insertImg=function(src){voltar();imagem(src)};

// ---- link para outra página do site ----
function janelaLink(){
  modal('<h3>Inserir link</h3><form id="lnf"><label>Página do site<select name="pg"><option value="">Nenhuma, usar endereço</option>'+S.pages.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.t)+"</option>").join("")+'</select></label><label>Ou endereço<input name="url" placeholder="https://"></label><div class="actions"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button class="btn solid" type="submit">Inserir</button></div></form>');
}
addEventListener("submit",e=>{
  const f=e.target;if(f.id!=="lnf")return;
  e.preventDefault();
  const id=f.elements.pg.value,url=id?"#p/"+id:f.elements.url.value.trim();
  if(!url||/^javascript:/i.test(url)){toast("Escolha uma página ou escreva um endereço");return}
  const nome=S.pages.find(p=>p.id===id)?.t||url;
  closeModal();voltar();
  if(getSelection().isCollapsed)insertHTML('<a href="'+esc(url)+'">'+esc(nome)+"</a>");else exec("createLink",url);
});

// ---- tabela nova já vem com cabeçalho ----
const tabela=makeTable;
makeTable=(c,r)=>{
  const t=document.createElement("template");t.innerHTML=tabela(c,r);
  const tb=t.content.querySelector("tbody"),l1=tb.rows[0];
  if(tb.rows.length>1){const h=document.createElement("thead"),tr=document.createElement("tr");
    [...l1.cells].forEach((_,i)=>{const th=document.createElement("th");th.textContent="Coluna "+(i+1);tr.append(th)});
    h.append(tr);l1.remove();tb.before(h)}
  return t.innerHTML;
};

// o insertHTML do navegador desmonta tabelas com cabeçalho: insere direto
const colar=insertHTML;
insertHTML=function(h){
  const e=$1("#ed"),s=getSelection();
  if(!h.startsWith("<table")||!e||!s.rangeCount||!e.contains(s.anchorNode))return colar(h);
  const t=document.createElement("template");t.innerHTML=h;const tab=t.content.querySelector("table");
  let b=s.anchorNode;while(b!==e&&b.parentNode!==e)b=b.parentNode;
  if(b===e)s.getRangeAt(0).insertNode(t.content);
  else{b.after(t.content);if(!b.textContent.trim()&&!b.querySelector?.("img,table,hr,[data-hb]"))b.remove()}
  caret(tab.querySelector("th,td"));sujar();
};

// ---- Tab nas tabelas e atalhos de digitação ----
const caret=(el,fim)=>{const r=document.createRange(),s=getSelection();r.selectNodeContents(el);r.collapse(!fim);s.removeAllRanges();s.addRange(r)};
addEventListener("keydown",e=>{
  if(!editMode||!e.target.closest?.("#ed")||e.ctrlKey||e.metaKey||e.altKey)return;
  const s=getSelection(),n=s.anchorNode,el=n?.nodeType===1?n:n?.parentElement;if(!el)return;
  const cel=el.closest("#ed td,#ed th");
  if(e.key==="Tab"&&cel){
    e.preventDefault();
    const t=cel.closest("table");if(!t)return;
    const todas=[...t.querySelectorAll("td,th")],i=todas.indexOf(cel)+(e.shiftKey?-1:1);
    if(i<0)return;
    if(todas[i])return caret(todas[i],true);
    const tr=document.createElement("tr");
    for(let k=0;k<cel.parentElement.cells.length;k++){const td=document.createElement("td");td.innerHTML="<br>";tr.append(td)}
    (t.tBodies[0]||t.appendChild(document.createElement("tbody"))).append(tr);
    caret(tr.cells[0]);sujar();return;
  }
  if(e.key!==" "||!s.isCollapsed||cel||el.closest("li,h2,h3"))return;
  const bloco=el.closest("p,div");if(!bloco)return;
  const r=document.createRange();r.setStart(bloco,0);r.setEnd(n,s.anchorOffset);
  const acao={"##":["formatBlock","H2"],"###":["formatBlock","H3"],">":["formatBlock","BLOCKQUOTE"],"-":["insertUnorderedList"],"*":["insertUnorderedList"],"1.":["insertOrderedList"]}[r.toString()];
  if(!acao)return;
  e.preventDefault();s.removeAllRanges();s.addRange(r);document.execCommand("delete");document.execCommand(acao[0],false,acao[1]);
});

// ---- tamanho das imagens ----
const fechaImg=()=>$1("#imgbar")?.remove();
addEventListener("click",e=>{
  if(e.target.closest?.("#imgbar"))return;
  fechaImg();
  const im=e.target;if(!editMode||im.tagName!=="IMG"||!im.closest("#ed"))return;
  const bar=document.createElement("div");bar.id="imgbar";
  const faz=fn=>()=>{fn();fechaImg();sujar()};
  for(const [l,w] of [["Pequena","25%"],["Média","50%"],["Grande","100%"]])bar.append(btn(l,faz(()=>im.style.width=w),"mini"));
  bar.append(btn("Remover",faz(()=>im.remove()),"mini"));
  document.body.append(bar);
  const r=im.getBoundingClientRect();bar.style.left=Math.max(8,r.left)+"px";bar.style.top=Math.max(60,r.top+6)+"px";
});
addEventListener("scroll",fechaImg,{passive:true});
addEventListener("hashchange",fechaImg);

// ---- botões ativos e tamanho da página ----
document.addEventListener("selectionchange",()=>{
  if(!editMode)return;
  for(const c of ["bold","italic","underline","strikeThrough","insertUnorderedList","insertOrderedList"])
    $1('#toolbar [data-cmd="'+c+'"]')?.classList.toggle("on",document.queryCommandState(c));
});
let t0;
const medir=()=>{const el=$1("#tam");if(!el||!editMode)return;const kb=Math.ceil(new Blob([snapshotHTML()]).size/1024);el.textContent=kb+" de 1000 KB";el.className=kb>800?"alto":""};
addEventListener("input",e=>{if(e.target.id==="ed"){clearTimeout(t0);t0=setTimeout(medir,400)}});

const ajuda=()=>modal('<h3>Atalhos</h3><p><b>Ctrl+E</b> editar · <b>Ctrl+S</b> concluir ou salvar<br><b>Ctrl+K</b> link · <b>Ctrl+B / I / U</b> negrito, itálico, sublinhado<br><b>Ctrl+Z</b> desfazer · <b>Ctrl+Enter</b> salvar na Oficina</p><p>No começo da linha, seguido de espaço:<br><b>##</b> título · <b>###</b> subtítulo · <b>&gt;</b> citação<br><b>-</b> lista · <b>1.</b> lista numerada</p><p>Em tabelas, <b>Tab</b> anda entre células e cria uma linha no final. Clique numa imagem para mudar o tamanho.</p><div class="actions"><button class="btn ghost" data-act="close">Fechar</button></div>');

// ======== oficina e ficha ========
let filtro="",ordem="novos";
function oficina(){
  const f=$1("#hbf");if(!f||f.dataset.extra)return;f.dataset.extra=1;
  f.querySelector(".actions").append(btn("Limpar",()=>{localStorage.removeItem("carmesim-rascunho-"+hbTab+"-"+(f.dataset.eid||"novo"));f.reset();if(f.dataset.eid)draw()}));
  const nome=f.elements.nome;
  nome.addEventListener("input",()=>{const rep=S.hb[hbTab].some(x=>x.id!==f.dataset.eid&&norm(x.nome)===norm(nome.value.trim()));nome.setCustomValidity("");nome.style.borderColor=rep?"var(--red)":"";nome.title=rep?"Já existe uma entrada com este nome":"";if(rep)toast("Já existe uma entrada com este nome")});
  const cards=[...document.querySelectorAll(".oficina .card")];
  cards.forEach(c=>{
    const ed=c.querySelector('[data-act="hbedit"]');if(!ed)return;
    c.dataset.id=ed.dataset.id;
    const k=hbTab;
    ed.after(btn("duplicar",()=>{const o=S.hb[k].find(x=>x.id===c.dataset.id);if(!o)return;S.hb[k].push({...o,id:uid(),nome:o.nome+" (cópia)"});save();const y=scrollY;draw();scrollTo(0,y)},"mini"));
    c.querySelectorAll("p").forEach(chipify);
  });
  if(cards.filter(c=>c.dataset.id).length<2)return;
  const bar=document.createElement("div");bar.className="filtros";bar.id="busca";
  bar.innerHTML='<input type="search" placeholder="Filtrar criações…" aria-label="Filtrar criações"><select aria-label="Ordem"><option value="novos">Mais recentes</option><option value="nome">Nome (A–Z)</option></select>';
  const [q,o]=bar.children;q.value=filtro;o.value=ordem;
  cards[0].before(bar);
  const aplicar=()=>{
    filtro=q.value;ordem=o.value;
    const L=[...cards];
    if(ordem==="nome")L.sort((a,b)=>a.querySelector("b").textContent.localeCompare(b.querySelector("b").textContent,"pt-BR"));else L.reverse();
    let ref=bar;
    for(const c of L){ref.after(c);ref=c;c.hidden=!norm(c.textContent).includes(norm(filtro))}
  };
  q.oninput=o.onchange=aplicar;aplicar();
}

const FK="ficha-d12";
const recarregarFicha=()=>{const i=$1("#ifr");if(i)i.srcdoc=SRC("ficha")};
const arquivo=document.createElement("input");arquivo.type="file";arquivo.accept=".json,application/json";arquivo.hidden=true;document.body.append(arquivo);
arquivo.onchange=async()=>{
  const f=arquivo.files[0];arquivo.value="";if(!f)return;
  try{
    const d=JSON.parse(await f.text());
    if(!d||typeof d!=="object"||!("nivel" in d))throw 0;
    if(!confirm("Substituir a ficha atual por esta?"))return;
    localStorage.setItem(FK,JSON.stringify(d));recarregarFicha();toast("Ficha carregada");
  }catch(e){toast("Esse arquivo não é uma ficha exportada")}
};
function ficha(){
  const a=$1(".thead .actions");if(route.v!=="t"||route.id!=="ficha"||!a||a.dataset.extra)return;a.dataset.extra=1;
  a.append(
    btn("Exportar personagem",()=>{const d=localStorage.getItem(FK);if(!d){toast("Preencha algo na ficha primeiro");return}dl("ficha-"+slug(JSON.parse(d).nome||"personagem")+".json","application/json",d)}),
    btn("Importar personagem",()=>arquivo.click()),
    btn("Exportar PDF",()=>{const i=$1("#ifr");if(!i||!i.contentWindow){toast("Abra a ficha primeiro");return}try{i.contentWindow.print()}catch(e){toast("Use o botão Exportar PDF dentro da ficha")}},"btn solid","Imprime a ficha completa: no destino, escolha Salvar como PDF"));
}

function melhorar(){
  const bar=$1("#toolbar");
  if(bar&&!bar.dataset.extra){bar.dataset.extra=1;
    const tam=document.createElement("span");tam.id="tam";
    const h=btn("?",ajuda,"tb","Atalhos");
    bar.querySelector(".end").before(h,tam);
  }
  if(editMode&&$1("#tam")&&!$1("#tam").textContent)medir();
  const a=$1(".thead .actions");
  if(a&&route.v==="p"&&!a.dataset.hist){a.dataset.hist=1;(a.querySelector(".mais>div")||a).append(btn("Histórico",historico,"btn ghost","Ver e restaurar versões anteriores"))}
  oficina();ficha();
}
new MutationObserver(melhorar).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["contenteditable"]});
melhorar();
})();
