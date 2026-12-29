// Login com Google + sincronização das páginas e do homebrew (Firestore).
// Usa S, save, fresh, draw, drawNav, toast, route, editMode do index.html.
import {firebaseConfig} from "./config.js";
const V="https://www.gstatic.com/firebasejs/10.12.2/";

const gate=document.createElement("div");
gate.style.cssText="position:fixed;inset:0;z-index:999;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;padding:24px";
gate.innerHTML='<h1>D12: o Carmesim</h1><p role="status">Carregando…</p><button hidden>Entrar com Google</button>';
document.body.append(gate);
const msg=gate.querySelector("p"),btn=gate.querySelector("button");

try{
const [{initializeApp},A,F]=await Promise.all(["firebase-app.js","firebase-auth.js","firebase-firestore.js"].map(f=>import(V+f)));
const app=initializeApp(firebaseConfig),auth=A.getAuth(app),db=F.getFirestore(app);

const known=new Map();let ready=false,stop=null;
const sig=p=>JSON.stringify([p.t,p.c,p.h]);
// indicador de salvamento na barra de cima
const nuvem=document.createElement("span");nuvem.className="sub";nuvem.setAttribute("role","status");
let pending=0,failed=false;
const status=()=>nuvem.textContent=!navigator.onLine?"sem internet":failed?"não salvou":pending?"salvando…":"salvo";
addEventListener("online",status);addEventListener("offline",status);
addEventListener("beforeunload",e=>{if(pending||failed){e.preventDefault();e.returnValue=""}});
const send=(id,data,s)=>{const before=known.get(id);known.set(id,s);pending++;status();
  F.setDoc(F.doc(db,"site",id),data).then(()=>{failed=false},()=>{known.set(id,before);failed=true;
  toast("Não salvou na nuvem (sem permissão ou página acima de 1 MB).",1)}).finally(()=>{pending--;status()})};

const localSave=save;
save=function(){
  localSave();
  if(!ready)return;
  const ids=new Set();
  for(const p of S.pages){const id="p_"+p.id,s=sig(p);ids.add(id);
    if(known.get(id)!==s)send(id,{id:p.id,t:p.t,c:p.c,h:p.h,u:p.u||0},s)}
  for(const [id,s] of known)
    if(id.startsWith("p_")&&!ids.has(id)&&s!=="del")send(id,{id:id.slice(2),del:true},"del");
  const hb=JSON.stringify(S.hb);
  if(known.get("hb")!==hb)send("hb",{json:hb},hb);
};

function receive(snap){
  // sem resposta do servidor ainda: não libera a edição
  if(!ready&&snap.metadata.fromCache)return;
  const first=!ready;
  if(first){ // a nuvem é a fonte da verdade
    const theme=S.theme;S=fresh();S.theme=theme;
    for(const p of S.pages)known.set("p_"+p.id,sig(p));
    known.set("hb",JSON.stringify(S.hb));
  }
  let changed=false,left=null,copied=false;
  for(const c of snap.docChanges()){
    if(c.doc.metadata.hasPendingWrites||c.type==="removed")continue;
    const d=c.doc.data(),id=c.doc.id;
    if(REMOVIDAS.has(d.id))continue;
    if(id==="hb"){if(known.get(id)!==d.json){S.hb=JSON.parse(d.json);known.set(id,d.json);changed=true}continue}
    const i=S.pages.findIndex(p=>p.id===d.id),s=d.del?"del":sig(d);
    if(!first&&known.get(id)===s)continue;
    // a outra pessoa mexeu na página que está aberta no editor
    const ed=document.querySelector("#ed");
    if(!first&&editMode&&ed?.dataset.pid===d.id&&i>=0){
      const mine=S.pages[i],local=snapshotHTML(),unsaved=local!==mine.h;
      if(d.del||d.h!==mine.h){
        window.guardar?.(d.id,local);
        clearTimeout(tmr);editMode=false;left=d.id;
        if(unsaved||(d.del&&dirty)){ // nada se perde: o seu texto vira uma página à parte
          const copy={id:uid(),t:mine.t+" (minha versão)",c:mine.c,h:local,u:Date.now()};
          S.pages.push(copy);copied=true;left=copy.id;
          toast('A outra pessoa mudou esta página. Seu texto está em "'+copy.t+'".',1);
        }else toast(d.del?"A outra pessoa excluiu esta página.":"Página atualizada pela outra pessoa. Saí da edição.",1);
        dirty=false;
      }
    }
    if(d.del){if(i>=0)S.pages.splice(i,1)}
    else{const p={id:d.id,t:d.t,c:d.c,h:d.h,u:d.u};if(i>=0)S.pages[i]=p;else S.pages.push(p)}
    known.set(id,s);changed=true;
  }
  if(first){ // páginas do compêndio nunca editadas acompanham o seed desta versão
    for(const sp of SEED){
      const q=S.pages.find(p=>p.id===sp.id);
      if(q&&!q.u&&(q.t!==sp.t||q.c!==sp.c||q.h!==sp.h)){q.t=sp.t;q.c=sp.c;q.h=sp.h;changed=true}
    }
  }
  ready=true;gate.hidden=true;gate.style.display="none";
  if(copied||first)save();
  if(first){document.querySelector("#wrap").inert=false;status()}
  if(changed||first){TXT={};localSave();
    const oficina=route.v==="t"&&route.id==="oficina"&&!document.activeElement?.closest("#hbf,#busca");
    if(left){ // vai para a cópia; se a página sumiu sem cópia, para o Início
      const alvo=S.pages.some(p=>p.id===left)?left:"inicio";
      if(alvo!==route.id){go("p",alvo);route={v:"p",id:alvo}}
    }
    if(!editMode&&(first||route.v==="p"||oficina)){const y=scrollY;draw();if(!left)scrollTo(0,y)}else drawNav()}
}

const out=document.createElement("button");out.textContent="Sair";out.onclick=()=>A.signOut(auth).then(()=>location.reload());
document.querySelector(".topbar").append(nuvem,out);
document.querySelector("#wrap").inert=true; // nada de atalhos atrás da tela de login
btn.onclick=()=>A.signInWithPopup(auth,new A.GoogleAuthProvider()).catch(()=>msg.textContent="O login falhou. Abra no Chrome ou Safari e permita pop-ups.");

A.onAuthStateChanged(auth,user=>{
  if(stop)stop();ready=false;
  if(!user){btn.hidden=false;msg.textContent="Entre para ler e editar.";return}
  btn.hidden=true;msg.textContent="Carregando…";
  stop=F.onSnapshot(F.collection(db,"site"),{includeMetadataChanges:true},receive,()=>{
    msg.textContent=user.email+" não tem acesso a este site.";
    btn.hidden=false;});
});
}catch(e){msg.textContent="Não foi possível conectar. Confira o config.js e a internet."}
