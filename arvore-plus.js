// Árvore: ligada à ficha, descrições à vista e visual novo
(()=>{
const mk=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
document.head.append(mk("style",{textContent:`
main{max-width:920px}nav button,.ab button{border-radius:20px;border:1px solid var(--dim)}
.ab{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;align-items:center}#lv{width:min(340px,60vw);accent-color:var(--red)}
.tier h2{display:inline-block;background:var(--card);border:2px solid var(--red);border-radius:20px;padding:2px 16px;cursor:pointer}
.row{align-items:stretch}.row button{border-radius:14px;width:min(250px,100%);text-align:left;padding:10px 12px;box-shadow:0 5px 16px #0002}
.row small{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-weight:400;margin-top:4px}
.tudo .row small{display:block}
@media(max-width:600px){main{padding:8px 10px 130px}h1{display:none}nav,.ab{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 0 6px}nav button,.ab button{flex:none;font-size:14px;padding:4px 11px}.row button{width:100%}}.off{opacity:.45}.next{opacity:.8}.next h2{border-style:dashed}.off button:before{content:"🔒 "}`}));
const nivel=v=>{$("lv").value=Math.max(1,Math.min(20,v));draw()};
const conta=mk("b");
function ficha(){
  let f={};try{f=JSON.parse(localStorage.getItem("ficha-d12")||"{}")}catch(e){}
  if(!T[f.cls])return false;
  a=f.cls;b=T[a][f.subc]?f.subc:Object.keys(T[a])[0];nivel(+f.nivel||1);return true;
}
const bar=mk("div",{className:"ab"},
  mk("button",{textContent:"−",ariaLabel:"Nível anterior",onclick:()=>nivel(+$("lv").value-1)}),
  mk("button",{textContent:"+",ariaLabel:"Próximo nível",onclick:()=>nivel(+$("lv").value+1)}),
  mk("button",{textContent:"Usar minha ficha",onclick:()=>{if(!ficha())$("info").textContent="Sua ficha não está com uma classe amaldiçoada."}}),
  mk("button",{textContent:"Textos completos",onclick:()=>$("t").classList.toggle("tudo")}),
  mk("button",{textContent:"Ver no compêndio ↗",onclick:()=>{
    const norm=t=>t.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/\s+/g,"-");
    let ids=[];try{ids=parent.eval("S.pages.map(p=>p.id)")}catch(e){}
    // tenta a página do grupo; depois a da categoria
    const id=[norm(b),norm(a),{"Heranças":"sangue-bruxo",Classes:"classes-a5e"}[a]].find(x=>ids.includes(x))||"inicio";
    try{if(parent.document.body.classList.contains("solo"))window.open(parent.location.pathname+"#p/"+id);else parent.go("p",id)}
    catch(e){$("info").textContent="Abra a árvore pelo site para seguir o link."}}}),conta);
$("t").before(bar);
function enfeitar(){
  const L=+$("lv").value,tiers=T[a][b].filter(t=>t.ns.length);let tem=0,total=0,prox=false;
  [...$("t").children].forEach((s,i)=>{const t=tiers[i];total+=t.ns.length;
    if(t.l<=L)tem+=t.ns.length;else if(!prox){prox=true;s.classList.replace("off","next")}
    s.querySelector("h2").onclick=()=>nivel(t.l);
    s.querySelectorAll(".row button").forEach((x,j)=>{const n=t.ns[j];
      if(n.d&&n.d!==n.n)x.append(mk("small",{textContent:n.d}));
      // o clique vale também sobre o texto do cartão
      const clique=x.onclick;x.onclick=()=>clique({target:x});});
  });
  conta.textContent=`${tem} de ${total} habilidades liberadas`;
}
const base=draw;draw=function(){base();enfeitar()};
$("lv").oninput=draw;
if(!ficha())draw();
})();
