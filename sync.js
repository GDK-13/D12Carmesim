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
const send=(id,data,s)=>{const before=known.get(id);known.set(id,s);
  F.setDoc(F.doc(db,"site",id),data).catch(()=>{known.set(id,before);
  toast("⚠ Não salvou na nuvem (sem permissão ou página acima de 1 MB).",1)})};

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
  let changed=false;
  for(const c of snap.docChanges()){
    if(c.doc.metadata.hasPendingWrites||c.type==="removed")continue;
    const d=c.doc.data(),id=c.doc.id;
    if(id==="hb"){if(known.get(id)!==d.json){S.hb=JSON.parse(d.json);known.set(id,d.json);changed=true}continue}
    const i=S.pages.findIndex(p=>p.id===d.id),s=d.del?"del":sig(d);
    if(!first&&known.get(id)===s)continue;
    if(editMode&&d.id===route.id)toast("⚠ A outra pessoa alterou esta página. Copie seu texto antes de sair da edição.",1);
    if(d.del){if(i>=0)S.pages.splice(i,1)}
    else{const p={id:d.id,t:d.t,c:d.c,h:d.h,u:d.u};if(i>=0)S.pages[i]=p;else S.pages.push(p)}
    known.set(id,s);changed=true;
  }
  ready=true;gate.hidden=true;gate.style.display="none";
  if(changed||first){TXT={};localSave();
    if(!editMode&&(first||route.v==="p"))draw();else drawNav()}
}

const out=document.createElement("button");out.textContent="Sair";out.onclick=()=>A.signOut(auth).then(()=>location.reload());
document.querySelector(".topbar").append(out);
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
