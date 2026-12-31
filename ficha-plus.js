// Funções extras da ficha quando ela é aberta pelo site (o site carrega este arquivo depois da ficha):
// rolagens, ajustes rápidos, regras do compêndio, item único, exportar/importar e tema do site.
// O visual da ficha fica todo no próprio documento; aqui só há o estilo do que este arquivo cria.
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const btn=(t,f,cls="")=>el("button",{type:"button",textContent:t,onclick:f,className:cls});
const d=s=>1+Math.floor(Math.random()*s),store=k=>{try{return localStorage.getItem(k)}catch(e){return null}},keep=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const sync=()=>{calc();salvar()};
document.head.append(el("style",{textContent:`
#res{position:fixed;right:14px;top:14px;z-index:50;max-width:min(440px,90vw);background:var(--fg);color:var(--bg);border:1px solid var(--red);border-radius:2px;padding:9px 16px;font:700 15px/1.35 var(--sans);box-shadow:0 8px 24px #0004;animation:pop .18s}
@keyframes pop{from{transform:scale(.92);opacity:0}}
.pri{background:var(--red);border-color:var(--red);color:var(--on);font-weight:700}
.pri:hover{background:var(--red2);border-color:var(--red2);color:var(--on)}
.card{border:1px solid var(--line2);border-left:3px solid var(--red);border-radius:2px;background:var(--tint);padding:8px 14px;margin:12px 0 0}
.card:empty{display:none}
.card h3{margin:0 0 4px;color:var(--red);font:400 17px/1.3 var(--serif)}
.card p{margin:2px 0;font:14px/1.4 var(--sans)}
.card label{display:flex;flex-direction:column;gap:3px;font:700 12.5px var(--sans);color:var(--soft);margin:6px 0}
.card input:not([type=checkbox]){border:1px solid var(--line2);border-radius:2px;background:var(--card);padding:5px 8px}
.card .botoes{margin-top:8px}
.regras .duo{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:0 30px}
.regras ul{margin:4px 0 8px;padding-left:18px;font:15px/1.45 var(--body)}
.regras li{margin:3px 0}
.regras details{border:0;padding:0;margin:4px 0 8px}
.regras details>summary{color:var(--fg);font-size:15px;padding:2px 0}
.regras details>*:not(summary){margin-left:20px}
.regras .bar{margin-top:8px}
`}));

// ---- o mesmo tema do site (automático, claro ou escuro) ----
(()=>{const raiz=document.documentElement,aplicar=()=>{let t=null;try{if(parent!==window)t=parent.document.documentElement.getAttribute("data-theme")}catch(e){}
 if(t==="dark"||t==="light")raiz.setAttribute("data-theme",t);else raiz.removeAttribute("data-theme")};
 aplicar();try{if(parent!==window)new MutationObserver(aplicar).observe(parent.document.documentElement,{attributes:true,attributeFilter:["data-theme"]})}catch(e){}})();

// ---- rolagens: toque num modificador ----
const res=el("div",{id:"res",hidden:true});document.body.append(res);let timer,modo=0;
const show=t=>{res.textContent=t;res.hidden=false;clearTimeout(timer);timer=setTimeout(()=>res.hidden=true,4500)};
function roll(nome,mod,esp){
  const a=d(20),b=d(20),v=modo>0?Math.max(a,b):modo<0?Math.min(a,b):a,x=esp?d(4):0;
  show(`${nome}: ${v+mod+x} (d20 ${modo?a+"/"+b+" → ":""}${v} ${sg(mod)}${x?" + d4 "+x:""})${v==20?" CRÍTICO!":v==1?" falha natural":""}`);
}
const num=t=>parseInt(String(t).replace("−","-"));
document.addEventListener("click",e=>{
  const t=e.target;
  let m=t.closest("#per label > b");
  if(m){e.preventDefault();const i=m.id.slice(1);roll(P[i][0],num(m.textContent),$("e"+i).checked);return}
  m=t.closest("#salv > div");
  if(m&&!m.textContent.includes("passiva")){roll("Salvaguarda "+m.firstChild.textContent,num(m.querySelector("b").textContent));return}
  m=t.closest("#attr b");if(m)roll("Teste de "+A[m.id.slice(1)],num(m.textContent));
});

// ---- ajustes rápidos, na barra fixa ----
const q=el("input",{type:"number",value:1,min:1,title:"Quantidade para os botões ao lado"});
q.setAttribute("aria-label","Quantidade");
const adj=(id,s)=>{$(id).value=Math.max(0,n(id)+s*(+q.value||1));sync()};
const mb=btn("Rolagem: normal",()=>{modo=modo==0?1:modo==1?-1:0;mb.textContent="Rolagem: "+["desvantagem","normal","vantagem"][modo+1]});
const barra=el("div",{className:"bar"},el("span",{textContent:"Ajustar"}),q,btn("Sofrer dano",()=>adj("dano",1)),btn("Curar",()=>adj("dano",-1)),btn("Gastar mana",()=>adj("gasta",1)),btn("Recuperar mana",()=>adj("gasta",-1)),mb);
$("topo").insertBefore(barra,$("alerta"));

// ---- regras vindas do compêndio ----
const pags=()=>{try{return parent!==window?parent.eval("S.pages"):[]}catch(e){return[]}};
// as tabelas do compêndio (antecedentes, proficiências por classe, especialização) entram pela variável HBP;
// dentro do site, relê quando alguma dessas páginas muda, e a ficha recalcula com os dados novos
let chaveHBP="";
function atualizarHBP(){
 try{if(parent===window)return;
  const ps=parent.eval("S.pages");
  const k=JSON.stringify(parent.S.hb).length+"|"+["proficiencias","classes-a5e","sangue-bruxo","duplico","humano"].map(id=>{const p=ps.find(x=>x.id===id);return id+":"+(p?(p.u||0)+":"+p.h.length:"-")}).join("|");
  if(k===chaveHBP)return;chaveHBP=k;const n=parent.hbPagesData();if(n&&typeof n==="object")window.HBP=n;listas();
 }catch(e){}
}
function ir(id){
  try{salvar();if(parent.document.body.classList.contains("solo"))window.open(parent.location.pathname+"#p/"+id);else parent.go("p",id)}catch(e){show("Abra a ficha pelo site para seguir o link")}
}
const RP={"Bruxo pleno":"sangue-bruxo","Meio-Bruxo":"sangue-bruxo","Dúplico pleno":"duplico","Meio-Dúplico":"duplico",Humano:"humano"};
const CP={Licantropo:"licantropo",Vampiro:"vampiro",Arcanista:"arcanista","Artífice":"artifice",Alquimista:"alquimista","Pactuário":"pactuario"};
const sec=el("section",{className:"aba regras"});$("corpo").append(sec);sec.hidden=$("corpo").classList.contains("uma");
const nb=btn("Regras",()=>{});nb.dataset.aba=document.querySelectorAll(".aba").length-1;
const nav=document.querySelector("[data-aba]").parentElement;nav.insertBefore(nb,nav.querySelector(".tudo"));
let chave;
function regras(){
  const r=$("raca").value,c=$("cls").value,s=$("lsub").hidden?"":$("subc").value,lv=Math.max(1,n("nivel")),an=antecedente(),dst=$("dest").value.trim();
  if(chave===[r,c,s,lv,an&&an.nome,dst].join())return;chave=[r,c,s,lv,an&&an.nome,dst].join();
  const all=pags(),doc=id=>{const p=all.find(p=>p.id===id);return p&&{p,b:new DOMParser().parseFromString(p.h,"text/html").body}};
  const link=(t,id)=>btn(t+" ↗",()=>ir(id));
  const colHer=el("div"),colCls=el("div");
  sec.replaceChildren(el("h2",{textContent:"Regras e traços"}),el("div",{className:"duo"},colHer,colCls));
  if(!all.length){sec.append(el("p",{className:"legenda",textContent:"As regras aparecem quando a ficha é aberta pelo site."}));return}

  const h=doc(RP[r]);
  if(h){
    const list=el("ul");
    h.b.querySelector("ul")?.querySelectorAll("li").forEach(li=>list.append(li.cloneNode(true)));
    const tb=[...h.b.querySelectorAll("table")].find(t=>[...t.rows[0].cells].some(x=>x.textContent.trim()===r));
    if(tb){const i=[...tb.rows[0].cells].findIndex(x=>x.textContent.trim()===r);
      [...tb.rows].slice(1).forEach(tr=>list.append(el("li",{},el("strong",{textContent:tr.cells[0].textContent+": "}),tr.cells[i]?.textContent||"")))}
    colHer.append(el("h3",{textContent:r}),list,link("Ver herança",h.p.id));
  }
  // antecedente e destino escolhidos: o que cada um dá, lido das páginas do compêndio
  const pg=id=>{const p=all.find(x=>x.id===id);return p&&new DOMParser().parseFromString(p.h,"text/html").body};
  if(an){const b=pg("antecedentes"),d=b&&b.querySelector(`details[data-ant="${an.nome}"]`),box=el("details",{open:true},el("summary",{textContent:"Antecedente: "+an.nome}));
    if(d)d.querySelectorAll(":scope > p").forEach(x=>box.append(x.cloneNode(true)));
    box.append(link("Ver antecedentes","antecedentes"));colHer.append(box)}
  if(dst){const b=pg("destinos"),d=b&&b.querySelector(`details[data-dest="${CSS.escape(dst)}"]`);
    if(d){const box=el("details",{open:true},el("summary",{textContent:"Destino: "+dst}));d.querySelectorAll(":scope > p").forEach(x=>box.append(x.cloneNode(true)));box.append(link("Ver destinos","destinos"));colHer.append(box)}}

  const k=doc(CP[c]);colCls.append(el("h3",{textContent:`${c}, nível ${lv}`}));
  if(k){
    const list=el("ul");let prox;
    k.b.querySelectorAll("table").forEach(t=>{
      const cab=t.rows[0]?.textContent||"";if(!/n[ií]vel/i.test(cab)||!/caracter|recurso|habilidade/i.test(cab))return;
      [...t.rows].slice(1).forEach(tr=>{const q=parseInt(tr.cells[0].textContent);if(!q)return;
        const li=el("li",{},el("strong",{textContent:q+"º: "}),...[...tr.cells].slice(1).flatMap(td=>[...td.cloneNode(true).childNodes,el("span",{textContent:" "})]));
        if(q<=lv)list.append(li);else if(!prox||q<prox.q)prox={q,li}});
    });
    colCls.append(list);
    if(prox)colCls.append(el("details",{},el("summary",{textContent:"Próximo ganho: nível "+prox.q}),el("ul",{},prox.li)));
    // trecho do grupo ou linhagem escolhida
    const nome=s.toLowerCase().replace(/s$/,"");
    const t=s&&[...k.b.querySelectorAll("h2,h3,h4,tr")].find(e=>(e.tagName==="TR"?e.cells[0]:e).textContent.toLowerCase().includes(nome));
    if(t){const box=el("details",{open:true},el("summary",{textContent:s}));
      if(t.tagName==="TR")box.append(el("p",{textContent:[...t.cells].slice(1).map(x=>x.textContent).join(" · ")}));
      else for(let e=t.nextElementSibling;e&&!(/^H[1-6]$/.test(e.tagName)&&e.tagName<=t.tagName);e=e.nextElementSibling)box.append(e.cloneNode(true));
      colCls.append(box)}
    colCls.append(link("Ver classe",k.p.id));
  }else{
    const a=doc("classes-a5e");
    const row=a&&[...a.b.querySelectorAll("tr,li")].find(e=>e.textContent.trim().startsWith(c));
    colCls.append(el("p",{textContent:row?(row.cells?[...row.cells].slice(1).map(x=>x.textContent).join(" · "):row.textContent):"Ganhos por nível: consulte a classe no A5E."}),link("Ver classes do A5E","classes-a5e"));
  }
  sec.append(el("h3",{textContent:"Consultar"}),el("div",{className:"bar"},link("Antecedentes","antecedentes"),link("Destinos","destinos"),link("Proficiências e especialização","proficiencias"),link("Classes do A5E","classes-a5e"),link("Feitiços","feiticos"),link("Rituais","rituais"),link("Afinidade","afinidade"),link("Equipamento","equipamento"),link("Regras gerais","regras")));
}
const antes=calc;calc=function(){atualizarHBP();antes();regras()};
atualizarHBP();calc();
regras();

// ---- item único (cadastro, sem rolagem) ----
let I=[];try{I=parent.ITEM||[]}catch(e){}
const salvo=(()=>{try{return JSON.parse(store(K)||"{}")}catch(e){return{}}})();
const uni=el("input",{type:"hidden",id:"unico",value:salvo.unico||""}),card=el("div",{className:"card"}),box=el("div");
const criarItem=btn("✦ Criar item único",()=>cadastrar(box),"pri");
($("itemUnico")||$("corpo")).append(card,criarItem,box,uni);
function paint(){let it=null;try{it=JSON.parse(uni.value)}catch(e){}
  criarItem.hidden=!!it;
  card.replaceChildren();
  if(it)card.append(el("h3",{textContent:"Item único: ✦ "+it.nome}),...I.map((t,i)=>el("p",{textContent:t[0]+": "+t[2][it.r[i]-1]})))}
function cadastrar(box){
  if(box.firstChild){box.replaceChildren();return}
  if(!I.length){show("Abra a ficha pelo site para cadastrar o item");return}
  let it=null;try{it=JSON.parse(uni.value)}catch(e){}
  const sel=I.map(([n,_,l],i)=>{const s=el("select",{},...l.map((v,j)=>el("option",{value:j+1,textContent:(j+1)+". "+v})));if(it)s.value=it.r[i];return s});
  const nome=el("input",{maxLength:40,value:it?.nome||""});
  box.append(el("div",{className:"card"},...I.map((t,i)=>el("label",{},t[0],sel[i])),el("label",{},"Nome do item",nome),el("div",{className:"botoes"},
    btn("Salvar item",()=>{
      const novo={nome:nome.value.trim()||sel[0].selectedOptions[0].textContent.replace(/^\d+\. /,""),r:sel.map(s=>+s.value)};
      const v=[...Array(14).keys()];let slot=v.find(i=>it&&$("i"+i).value==="✦ "+it.nome);slot??=v.find(i=>!$("i"+i).value);
      if(slot!=null){$("i"+slot).value="✦ "+novo.nome;$("w"+slot).value=1}
      uni.value=JSON.stringify(novo);sync();paint();box.replaceChildren();
    },"pri"))));
}
// feitiços escolhidos na página de criação
if(salvo.criarFei){document.querySelectorAll("#lf label").forEach(l=>{if(salvo.criarFei.some(n=>l.textContent.trim().startsWith(n+" ")))l.querySelector("input").checked=true});sync()}

// ---- botões: criar personagem, item único, exportar, importar, restaurar ----
const file=el("input",{type:"file",accept:".json",hidden:true,onchange:async e=>{
  e.stopPropagation();
  try{const o=JSON.parse(await file.files[0].text());if(typeof o!="object"||!("nome" in o))throw 0;
    parent.novaFicha?.();keep(K+"-anterior",store(K)||"{}");keep(K,JSON.stringify(o));location.reload()}catch(x){show("Arquivo de ficha inválido")}
}});
file.addEventListener("input",e=>e.stopPropagation());
const botoes=[
  btn("✦ Criar personagem",()=>{try{salvar();parent.go("t","criar")}catch(e){show("Abra a ficha pelo site")}},"tb pri"),
  btn("Exportar",()=>{salvar();const a=el("a",{href:URL.createObjectURL(new Blob([store(K)],{type:"application/json"})),download:($("nome").value||"ficha")+".json"});a.click()},"tb"),
  btn("Importar",()=>file.click(),"tb"),
  btn("Restaurar anterior",()=>{const o=store(K+"-anterior");if(!o){show("Não há ficha anterior");return}salvar();parent.novaFicha?.();keep(K+"-anterior",store(K));keep(K,o);location.reload()},"tb"),
  file];
const mais=$("mais");
if(mais)mais.append(...botoes);
else document.querySelector("main").insertBefore(el("div",{className:"bar"},...botoes),$("corpo")); // ficha sem a barra de ferramentas
paint();
})();
