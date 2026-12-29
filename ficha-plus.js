// Melhorias da ficha: abas, rolagens, ajustes rápidos, e item único
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const btn=(t,f,cls="")=>el("button",{type:"button",textContent:t,onclick:f,className:cls});
const d=s=>1+Math.floor(Math.random()*s),store=k=>{try{return localStorage.getItem(k)}catch(e){return null}},keep=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const sync=()=>{calc();salvar()};
document.head.append(el("style",{textContent:`
main{max-width:920px}#corpo{columns:auto}.aba{border-radius:16px;padding:18px;box-shadow:0 6px 24px #0000000f}
nav button{border-radius:20px;padding:4px 14px}nav button.on,button.pri{background:var(--red);border-color:var(--red);color:var(--bg);font-weight:700}
input:not([type=checkbox]),select,textarea{border-radius:9px;background:var(--card)}
#attr div,#salv div{border-radius:12px;padding:8px}#attr b,#salv div{cursor:pointer}
.sk label{border-bottom:1px dashed var(--line)}.sk label b{cursor:pointer;min-width:52px;text-align:right}
.bar{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;align-items:center;font-size:13px}.bar button,.bar input{padding:2px 9px;font-size:13px}.bar input{width:58px}
#res{position:fixed;right:12px;top:12px;z-index:30;background:var(--fg);color:var(--bg);padding:10px 16px;border-radius:14px;font-weight:700}
dialog{width:min(620px,94vw);max-height:90vh;border:1px solid var(--line);border-radius:18px;background:var(--card);color:var(--fg);padding:20px}dialog::backdrop{background:#000a}
@media(max-width:700px){#topo{position:static}.bar button,.bar input{padding:6px 10px}dialog{padding:14px}}
.card{border:2px solid var(--red);border-radius:14px;padding:12px;margin:10px 0}.card:empty{display:none}`}));

// ---- rolagens ----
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

// ---- ajustes rápidos ----
const q=el("input",{type:"number",value:1,min:1,ariaLabel:"Quantidade"});
const adj=(id,s)=>{$(id).value=Math.max(0,n(id)+s*(+q.value||1));sync()};
const mb=btn("Rolagem: normal",()=>{modo=modo==0?1:modo==1?-1:0;mb.textContent="Rolagem: "+["desvantagem","normal","vantagem"][modo+1]});
$("topo").append(el("div",{className:"bar"},q,btn("Sofrer dano",()=>adj("dano",1)),btn("Curar",()=>adj("dano",-1)),btn("Gastar mana",()=>adj("gasta",1)),btn("Recuperar mana",()=>adj("gasta",-1)),mb));

// ---- regras vindas do compêndio ----
const pags=()=>{try{return parent!==window?parent.eval("S.pages"):[]}catch(e){return[]}};
function ir(id){
  try{salvar();if(parent.document.body.classList.contains("solo"))window.open(parent.location.pathname+"#p/"+id);else parent.go("p",id)}catch(e){show("Abra a ficha pelo site para seguir o link")}
}
const RP={"Bruxo pleno":"sangue-bruxo","Meio-Bruxo":"sangue-bruxo","Dúplico pleno":"duplico","Meio-Dúplico":"duplico",Humano:"humano"};
const CP={Licantropo:"licantropo",Vampiro:"vampiro",Arcanista:"arcanista","Artífice":"artifice",Alquimista:"alquimista"};
const sec=el("section",{className:"aba",hidden:true});$("corpo").append(sec);
const nb=btn("Regras",()=>{});nb.dataset.aba=document.querySelectorAll(".aba").length-1;
document.querySelector("[data-aba]").parentElement.append(nb);
let chave;
function regras(){
  const r=$("raca").value,c=$("cls").value,s=$("lsub").hidden?"":$("subc").value,lv=Math.max(1,n("nivel"));
  if(chave===[r,c,s,lv].join())return;chave=[r,c,s,lv].join();
  const all=pags(),doc=id=>{const p=all.find(p=>p.id===id);return p&&{p,b:new DOMParser().parseFromString(p.h,"text/html").body}};
  const link=(t,id)=>btn(t+" ↗",()=>ir(id));
  sec.replaceChildren(el("h2",{textContent:"Seus traços"}));
  if(!all.length){sec.append(el("p",{textContent:"As regras aparecem quando a ficha é aberta pelo site."}));return}

  const h=doc(RP[r]);
  if(h){
    const list=el("ul");
    h.b.querySelector("ul")?.querySelectorAll("li").forEach(li=>list.append(li.cloneNode(true)));
    const tb=[...h.b.querySelectorAll("table")].find(t=>[...t.rows[0].cells].some(x=>x.textContent.trim()===r));
    if(tb){const i=[...tb.rows[0].cells].findIndex(x=>x.textContent.trim()===r);
      [...tb.rows].slice(1).forEach(tr=>list.append(el("li",{},el("strong",{textContent:tr.cells[0].textContent+": "}),tr.cells[i]?.textContent||"")))}
    sec.append(el("h3",{textContent:r}),list,link("Ver herança",h.p.id));
  }

  const k=doc(CP[c]);sec.append(el("h3",{textContent:`${c}, nível ${lv}`}));
  if(k){
    const list=el("ul");let prox;
    k.b.querySelectorAll("table").forEach(t=>{
      const cab=t.rows[0]?.textContent||"";if(!/n[ií]vel/i.test(cab)||!/caracter|recurso|habilidade/i.test(cab))return;
      [...t.rows].slice(1).forEach(tr=>{const q=parseInt(tr.cells[0].textContent);if(!q)return;
        const li=el("li",{},el("strong",{textContent:q+"º: "}),...[...tr.cells].slice(1).flatMap(td=>[...td.cloneNode(true).childNodes,el("span",{textContent:" "})]));
        if(q<=lv)list.append(li);else if(!prox||q<prox.q)prox={q,li}});
    });
    sec.append(list);
    if(prox)sec.append(el("details",{},el("summary",{textContent:"Próximo ganho: nível "+prox.q}),el("ul",{},prox.li)));
    // trecho do grupo ou linhagem escolhida
    const nome=s.toLowerCase().replace(/s$/,"");
    const t=s&&[...k.b.querySelectorAll("h2,h3,h4,tr")].find(e=>(e.tagName==="TR"?e.cells[0]:e).textContent.toLowerCase().includes(nome));
    if(t){const box=el("details",{open:true},el("summary",{textContent:s}));
      if(t.tagName==="TR")box.append(el("p",{textContent:[...t.cells].slice(1).map(x=>x.textContent).join(" · ")}));
      else for(let e=t.nextElementSibling;e&&!(/^H[1-6]$/.test(e.tagName)&&e.tagName<=t.tagName);e=e.nextElementSibling)box.append(e.cloneNode(true));
      sec.append(box)}
    sec.append(link("Ver classe",k.p.id));
  }else{
    const a=doc("classes-a5e");
    const row=a&&[...a.b.querySelectorAll("tr,li")].find(e=>e.textContent.trim().startsWith(c));
    sec.append(el("p",{textContent:row?(row.cells?[...row.cells].slice(1).map(x=>x.textContent).join(" · "):row.textContent):"Ganhos por nível: consulte a classe no A5E."}),link("Ver classes do A5E","classes-a5e"));
  }
  sec.append(el("h3",{textContent:"Consultar"}),el("div",{className:"bar"},link("Feitiços","feiticos"),link("Rituais","rituais"),link("Afinidade","afinidade"),link("Equipamento","equipamento"),link("Regras gerais","regras")));
}
const antes=calc;calc=function(){antes();regras()};
regras();

// ---- abas ----
const abas=[...document.querySelectorAll(".aba")],tabs=[...document.querySelectorAll("[data-aba]")];
const nav=tabs[0].parentElement;
function aba(i){abas.forEach((a,j)=>a.hidden=i>=0&&i!=j);tabs.forEach(b=>b.classList.toggle("on",b.dataset.aba==i));all.classList.toggle("on",i<0);keep("ficha-aba",i)}
const all=btn("Tudo",()=>aba(-1));nav.append(all);
tabs.forEach(b=>b.onclick=()=>aba(+b.dataset.aba));

// ---- item único (cadastro, sem rolagem) ----
let I=[];try{I=parent.ITEM||[]}catch(e){}
const salvo=(()=>{try{return JSON.parse(store(K)||"{}")}catch(e){return{}}})();
const uni=el("input",{type:"hidden",id:"unico",value:salvo.unico||""}),card=el("div",{className:"card"});
function paint(){let it=null;try{it=JSON.parse(uni.value)}catch(e){}
  card.replaceChildren();
  if(it)card.append(el("h3",{textContent:"✦ "+it.nome}),...I.map((t,i)=>el("p",{textContent:t[0]+": "+t[2][it.r[i]-1]})))}
function cadastrar(box){
  if(box.firstChild){box.replaceChildren();return}
  if(!I.length){show("Abra a ficha pelo site para cadastrar o item");return}
  let it=null;try{it=JSON.parse(uni.value)}catch(e){}
  const sel=I.map(([n,_,l],i)=>{const s=el("select",{},...l.map((v,j)=>el("option",{value:j+1,textContent:(j+1)+". "+v})));if(it)s.value=it.r[i];return s});
  const nome=el("input",{maxLength:40,value:it?.nome||""});
  box.append(el("div",{className:"card"},...I.map((t,i)=>el("label",{},t[0],sel[i])),el("label",{},"Nome do item",nome),btn("Salvar item",()=>{
    const novo={nome:nome.value.trim()||sel[0].selectedOptions[0].textContent.replace(/^\d+\. /,""),r:sel.map(s=>+s.value)};
    const v=[...Array(14).keys()];let slot=v.find(i=>it&&$("i"+i).value==="✦ "+it.nome);slot??=v.find(i=>!$("i"+i).value);
    if(slot!=null){$("i"+slot).value="✦ "+novo.nome;$("w"+slot).value=1}
    uni.value=JSON.stringify(novo);sync();paint();box.replaceChildren();
  },"pri")));
}
// feitiços escolhidos na página de criação
if(salvo.criarFei){document.querySelectorAll("#lf label").forEach(l=>{if(salvo.criarFei.some(n=>l.textContent.trim().startsWith(n+" ")))l.querySelector("input").checked=true});sync()}

// ---- barra de ações, exportar e importar ----
const file=el("input",{type:"file",accept:".json",hidden:true,onchange:async e=>{
  e.stopPropagation();
  try{const o=JSON.parse(await file.files[0].text());if(typeof o!="object"||!("nome" in o))throw 0;
    keep(K+"-anterior",store(K)||"{}");keep(K,JSON.stringify(o));location.reload()}catch(x){show("Arquivo de ficha inválido")}
}});
file.addEventListener("input",e=>e.stopPropagation());
const box=el("div");
document.querySelector("main").insertBefore(el("div",{},el("div",{className:"bar"},
  btn("✦ Criar personagem",()=>{try{salvar();parent.go("t","criar")}catch(e){show("Abra a ficha pelo site")}},"pri"),
  btn("Item único",()=>cadastrar(box)),
  btn("Exportar",()=>{salvar();const a=el("a",{href:URL.createObjectURL(new Blob([store(K)],{type:"application/json"})),download:($("nome").value||"ficha")+".json"});a.click()}),
  btn("Importar",()=>file.click()),
  btn("Restaurar anterior",()=>{const o=store(K+"-anterior");if(!o){show("Não há ficha anterior");return}salvar();keep(K+"-anterior",store(K));keep(K,o);location.reload()})),
  box,card,uni,file),$("corpo"));
aba(+(store("ficha-aba")??0));paint();
})();

// ---- visual: ficha de papel ----
(()=>{
const mk=(t,p={})=>Object.assign(document.createElement(t),p);
document.head.append(mk("link",{rel:"stylesheet",href:"https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Nunito+Sans:wght@400;600;700&display=swap"}));
const escuro="--bg:#1d1917;--card:#28221e;--fg:#eadfcf;--soft:#b3a595;--line:#53463b;--red:#e08a7d;--grain:#ffffff05";
document.head.append(mk("style",{textContent:`
:root,:root[data-theme=light]{--bg:#e9dfcd;--card:#f8f2e4;--fg:#3b2f2a;--soft:#7a6a5d;--line:#cdbb9e;--red:#8e2f35;--grain:#6b4a2008}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){${escuro}}}
:root[data-theme=dark]{${escuro}}
body{font-family:"Nunito Sans",system-ui,sans-serif;background:var(--bg) repeating-linear-gradient(0deg,var(--grain) 0 1px,transparent 1px 4px)}
h1,h2,h3{font-family:Fraunces,Georgia,serif;font-weight:600}
h1.nome{font:700 clamp(2.4rem,9vw,3.4rem)/1 Caveat,cursive;color:var(--red);margin:16px 0 0}
.quem{margin:0 0 12px;color:var(--soft);font-style:italic;font-family:Fraunces,Georgia,serif}
.aba{background:var(--card);border:1px solid var(--line);border-radius:4px 16px 6px 14px;box-shadow:0 1px 0 var(--line),0 10px 26px #3b2f2a1f;padding:22px}
h2{border:0;font-size:1.3rem;margin-top:28px}h2::after{content:"";display:block;width:64px;height:7px;border-bottom:2px solid var(--red);border-radius:50%;opacity:.6}
label{font-weight:600;font-size:.82rem;color:var(--soft)}
input:not([type=checkbox]),select,textarea{background:transparent;border:0;border-bottom:1.5px solid var(--line);border-radius:0;font:500 1.4rem/1.2 Caveat,cursive;color:var(--fg);padding:2px 4px}
select{font:600 1rem "Nunito Sans",sans-serif;padding:6px 2px}select option{background:var(--card)}
textarea{border:1.5px solid var(--line);border-radius:8px}input:focus{border-bottom-color:var(--red)}
button{border-radius:14px 10px 15px 9px;border-color:var(--line);transition:transform .12s}button:hover{transform:translateY(-1px);border-color:var(--red)}
#topo{background:var(--bg);border-bottom:0}nav{overflow-x:auto;scrollbar-width:none}nav button{flex:none;white-space:nowrap}
#est.p{display:flex;flex-wrap:wrap;gap:4px 16px}
#est div{background:none;border:0;border-radius:0;padding:0;flex-direction:row;gap:5px;align-items:baseline;font-size:12px;color:var(--soft)}
#est b{font:700 1.45rem Caveat,cursive;color:var(--fg)}
#est div:nth-child(-n+2){flex:1 1 calc(50% - 8px);flex-direction:column;align-items:stretch;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px 14px 10px}
#est div:nth-child(-n+2) b{font-size:2.2rem;line-height:1}
#est div:nth-child(-n+2)::after{content:"";height:7px;border-radius:9px;background:linear-gradient(90deg,var(--cor) var(--f,100%),var(--line) 0)}
#est div:first-child{--cor:var(--red)}#est div:nth-child(2){--cor:#4f6d8f}
#attr,#salv{grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px}
#attr div,#salv div{background:none;border:2px solid var(--line);border-radius:48% 52% 46% 54%/22% 24% 20% 22%;font-weight:700;color:var(--soft)}
#attr b{font:700 2.4rem/1 Caveat,cursive;color:var(--red);order:-1}#salv b{font:700 1.8rem Caveat,cursive;color:var(--fg)}
#attr input{width:60px;margin:auto;text-align:center!important}
.sk label{font-size:.95rem;color:var(--fg);border-bottom:1px solid var(--line)}.sk b{font:700 1.3rem Caveat,cursive}
#traços{border-left:3px solid var(--red);padding-left:12px;color:var(--soft);font-style:italic}`}));
const h=document.querySelector("h1")||document.querySelector("main").insertBefore(mk("h1"),document.querySelector("main").firstChild);
h.className="nome";const quem=mk("p",{className:"quem"});h.after(quem);
function pintar(){
  h.textContent=$("nome").value.trim()||"Sem nome ainda";
  quem.textContent=`${$("raca").value} · ${$("cls").value} de nível ${$("nivel").value||1}`;
  [...$("est").children].slice(0,2).forEach(d=>{const [v,m]=d.querySelector("b").textContent.split("/").map(x=>parseInt(x.replace("−","-")));
    d.style.setProperty("--f",Math.max(0,Math.min(100,m?v/m*100:0))+"%")});
}
const antes=calc;calc=function(){antes();pintar()};pintar();
})();
