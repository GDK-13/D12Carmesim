// Páginas próprias: criação de personagem passo a passo e item único
(()=>{
window.ITEM=[["Forma","O que o objeto é.",["Anel","Adaga","Lanterna","Máscara","Relicário","Luva","Espelho de bolso","Sino","Manto","Chave","Diário","Varinha","Brinco","Caneta","Bússola","Flauta","Pente","Colar","Ampulheta","Botão de osso"]],
["Poder","O que ele faz por você.",["1×/descanso longo: recupere mana igual à proficiência","1×/descanso curto: +1d6 num teste","Reação, 1×/descanso longo: reduza um dano em 1d12 + nível","Emite luz carmesim e revela magia a 3 m","1×/dia: um ataque causa +2d6","1×/dia: fique invisível até o fim do seu turno","Você sempre sabe onde ele está e pode chamá-lo à mão","1×/descanso longo: repita uma salvaguarda","1×/sessão: ele responde em sonho a uma pergunta ao Narrador","+1 na CA enquanto estiver sem escudo","1×/dia: atravesse 9 m como sombra","1×/sessão: transforme uma falha em sucesso, gastando 1 Ponto de Destino","1×/descanso curto: +1d4 num teste de perícia","Reação, 1×/descanso longo: cancele a vantagem de um ataque contra você","1×/dia: deslocamento dobrado por 1 rodada","Quem o carrega enxerga no escuro a 9 m","Sempre aponta o norte e sabe a hora exata","1×/descanso longo: +2 numa salvaguarda sua ou de um aliado a 3 m","1×/dia: conjura um truque do seu suporte que não conhece","1×/cena: +1d4 em Contatos"]],
["Preço","O que ele cobra.",["Sangra 1d4 de vida ao ser ativado","Esfria tudo ao redor","Apaga uma lembrança pequena","Sussurra quando você tenta mentir","Atrai criaturas curiosas","Desvantagem em Furtividade após o uso","Só funciona se você contar um segredo","Deixa uma marca visível na pele","Você não consegue se desfazer dele","Consome 1 de mana extra","Animais estranham você","Pesadelos após cada uso","Zumbia baixinho sem parar","Esquenta perto de mentiras","Seu reflexo nele demora um instante","Some do bolso e volta molhado","Não funciona sob a lua cheia","Apita quando você mente","Muda de cor com o seu humor","Cobre-se de ferrugem se passar um dia sem uso"]],
["Origem","Como chegou até você.",["Herança de um parente desaparecido","Prêmio de uma aposta","Achado nas ruínas do Acervo","Forjado no seu primeiro ritual","Presente de um inimigo","Roubado de um colecionador","Deixado por um familiar morto","Comprado sem lembrar de quem","Surgiu no seu bolso","Promessa de um Dúplico","Relíquia da sua linhagem","Feito por você","Herança da bisavó","Achado num porão alagado","Prêmio de feira","Deixado por um amor que partiu","Comprado num brechó duvidoso","Caiu do céu numa noite de tempestade","Troca de infância com um amigo que sumiu","Chegou pelo correio, sem remetente"]]];
const K="ficha-d12",ler=()=>{try{return JSON.parse(localStorage.getItem(K)||"{}")}catch(e){return{}}};
const gravar=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){toast("Este navegador não deixou salvar",1)}};
const corpo=id=>new DOMParser().parseFromString(S.pages.find(p=>p.id===id)?.h||"","text/html").body;
const linhas=t=>[...t.rows].slice(1).map(r=>[...r.cells].map(c=>c.textContent.trim()));
const tabela=(id,cab)=>{const t=[...corpo(id).querySelectorAll("table")].find(t=>t.rows[0]?.textContent.includes(cab));return t?linhas(t):[]};
const fonte=n=>{try{return Function("return "+document.getElementById("src-ficha").textContent.match(new RegExp("const "+n+"=(\\[[\\s\\S]*?\\]);"))[1])()}catch(e){return[]}};
const W={raca:"Bruxo pleno",sup:"Paladar",cls:"Bardo",nivel:"3"};let passo=0;

const campo=(k,rot,dica="",area)=>`<label class="cp"><b>${rot}</b>${dica?`<small>${dica}</small>`:""}${area?`<textarea data-k="${k}" rows="4">${esc(W[k]||"")}</textarea>`:`<input data-k="${k}" value="${esc(W[k]||"")}">`}</label>`;
const opc=(k,v,txt="",off)=>`<label class="op"><input type="radio" name="${k}" data-k="${k}" value="${esc(v)}"${W[k]===v?" checked":""}${off?" disabled":""}><span><b>${esc(v)}</b><small>${esc(off||txt)}</small></span></label>`;
const marca=(k,rot,txt="",fixo)=>`<label class="op"><input type="checkbox" data-k="${k}"${W[k]||fixo?" checked":""}${fixo?" disabled":""}><span><b>${esc(rot)}</b><small>${esc(txt)}</small></span></label>`;
let HBX={};try{HBX=JSON.parse(localStorage.getItem("carmesim-site-v1")||"{}").hb||{}}catch(e){}
const hum=()=>W.raca==="Humano"||(HBX.her||[]).some(e=>e.nome===W.raca&&e.tipo==="Não conjura"),bruxo=()=>W.raca.includes("Bruxo")||(HBX.her||[]).some(e=>e.nome===W.raca&&/Bruxo/.test(e.tipo||"")),pag=()=>hum()?"humano":bruxo()?"sangue-bruxo":"duplico";

const HER={"Bruxo pleno":"Sangue mágico puro. Conjura, tem +1 de mana e saúde mágica, mas menos pontos de vida.","Meio-Bruxo":"Conjura e ganha uma perícia e uma ferramenta extras. Saúde mágica menor e perde menos vida.","Dúplico pleno":"Copia aparência e voz por 8 horas. Magia pode revelá-lo e não pode ser amaldiçoado.","Meio-Dúplico":"Cópia de 1 hora, mas resiste melhor a ser enfeitiçado e não tem a fraqueza.",Humano:"Sem feitiços. Duas dádivas, Cético, 1 ritual de dif. 2 e especialização ou duas perícias extras, e façanhas: 5 (6 em Adepto, Guerreiro, Furioso e Ladino)."};
const CLS={Adepto:"Luta desarmada, velocidade e disciplina.",Arauto:"Cavaleiro de juramento: linha de frente que apoia o grupo.",Bardo:"Artista que inspira, conversa e conjura.",Clérigo:"Curandeiro e protetor movido por fé.",Druida:"Magia da natureza e formas animais.",Furioso:"Muita vida, entra em fúria e bate forte.",Guerreiro:"Especialista em armas e armaduras.",Ladino:"Furtivo, preciso e cheio de perícias.",Marechal:"Líder que comanda e fortalece aliados.",Patrulheiro:"Rastreador e explorador.",Arcanista:"O conjurador de sangue bruxo, com o maior repertório.","Artífice":"Prende magia em objetos e talismãs.",Alquimista:"Poções, venenos e remédios.",Licantropo:"Maldição: transforma-se em fera, com risco de perder o controle.",Vampiro:"Maldição que age como doença: um bicho faminto por sangue, que sofre ao sol.",Pactuário:"Assinou com um patrono do Oculto: mana emprestada, Dons e cobranças. Aberta a qualquer herança."};
const SUB={"Artífice":["Talismãs","Engenhos","Relíquias"],Alquimista:["Curandeiro","Envenenador","Transmutador"],Arcanista:["Grimório","Herança"],Licantropo:["Predadores","Robustos","Alados","Velozes","Pequenos","Escamados","Aquáticos"],Vampiro:["Rastejante","Carniçal","Febril"],Pactuário:["Lilith","Rato Rei","Dendrius","O Treco","Alice"]};
const AT=[["FOR","Força: erguer, empurrar, golpear."],["DES","Destreza: agilidade, mira, furtividade."],["CON","Constituição: vida, fôlego e carga."],["INT","Inteligência: estudo e memória."],["SAB","Sabedoria: percepção e força de vontade."],["CAR","Carisma: presença e persuasão."]];

// ---- explicações ----
const GUIA=[
["Comece pela história, não pelos números. Uma boa ficha nasce de uma frase: quem é essa pessoa e por que ela se mete em encrenca?","Aspecto bom serve para os dois lados. “Curiosa demais” ajuda a achar uma pista e também te faz abrir a porta errada.","Combine com o grupo um Relacionamento que ligue seu personagem a outro."],
["A herança é o que você nasceu sendo. A classe, escolhida depois, é o que você aprendeu a fazer.","Quer usar magia? Bruxo ou Dúplico. Quer disfarces e infiltração? Dúplico. Quer ser resistente e versátil sem magia? Humano.","Plenos têm traços mágicos mais fortes, enquanto os Meios trocam parte disso por perícias e resistência."],
["Lançar um feitiço custa mana igual ao círculo, mais o extra da afinidade. No seu suporte não há extra.","Escolha pelo tipo de cena que você quer resolver. Os feitiços de cada sentido aparecem mais adiante."],
["A dádiva é um bônus permanente. Escolha a que vai aparecer mais nas suas cenas, não a que soa mais poderosa."],
["O antecedente explica de onde vêm seus conhecimentos. No A5E ele dá +1 num atributo fixo, +1 em outro à sua escolha e perícias.","O destino é o objetivo de longo prazo. Dê ao Narrador algo para usar na história."],
["A classe define quanto você aguenta (dado de vida: d6 é frágil, d12 é muito resistente), no que você resiste (salvaguardas) e o que ganha a cada nível.","Primeira vez jogando? Guerreiro e Ladino são os mais diretos. Conjuradores pedem mais leitura."],
["O grupo, cepa ou especialidade muda o estilo dentro da mesma classe. Se não aparecer opção, sua classe não exige essa escolha aqui.","O nível mede sua experiência e define a proficiência (+2 do 1 ao 4, +3 do 5 ao 8)."],
["O atributo vira um modificador: 8 dá −1, 10 dá +0, 12 dá +1, 14 dá +2, 16 dá +3. É o modificador que entra nos testes.","Ponha o maior valor no atributo principal da classe e não deixe Constituição muito baixa: ela dá pontos de vida.","Exemplo para Bardo: CAR 15, DES 14, CON 13, SAB 12, INT 10, FOR 8."],
["Um teste é 1d20 + modificador do atributo, somando a proficiência se a perícia for marcada.","Escolha perícias que combinem com seus melhores atributos e tente não repetir as do grupo. A marcada e travada vem da herança."],
["Façanha é estreita de propósito. “+1d4 em Percepção” é amplo demais, mas “+1d4 em Percepção para ouvir conversas no barulho” funciona.","Recarga é a quantidade de Pontos de Destino com que você começa. Cada façanha extra reduz esse número."],
["Truques são efeitos pequenos; os de 1º círculo são mais fortes e sempre custam mana.","Uma boa dupla inicial: um para resolver problemas e um para se proteger."],
["Pense no essencial: uma arma, uma proteção se sua classe usar, mochila, rações e uma fonte de luz.","Sua carga depende de Força ou Constituição, e a ficha mostra o limite."],
["Revise a herança, a classe e os atributos. Depois de criada, tudo ainda pode ser editado na ficha."]];
const AT5={Adepto:"d8 · DES e SAB",Arauto:"d10 · FOR e CAR",Bardo:"d8 · CAR",Clérigo:"d8 · SAB",Druida:"d8 · SAB",Furioso:"d12 · FOR e CON",Guerreiro:"d10 · FOR ou DES",Ladino:"d8 · DES",Marechal:"d10 · FOR e CAR",Patrulheiro:"d10 · DES e SAB",Arcanista:"d6 · INT, SAB ou CAR",Artífice:"d8 · INT",Alquimista:"d8 · INT",Licantropo:"d10 · FOR e CON",Vampiro:"d8 · DES e CAR",Pactuário:"d8 · CAR"};
const SUBD={"Talismãs":"Guarda feitiços em objetos que qualquer um ativa.",Engenhos:"Constrói dispositivos.","Relíquias":"Trabalha com objetos de poder.",Curandeiro:"Poções que curam e protegem.",Envenenador:"Venenos contra inimigos.",Transmutador:"Muda corpos e materiais.","Grimório":"Estuda e amplia o repertório.","Herança":"A força vem do próprio sangue.",Predadores:"Caça: faro e ataque.",Robustos:"Aguentam pancada.",Alados:"Voo e mobilidade.",Velozes:"Corrida e reflexo.",Pequenos:"Discrição e passagens apertadas.",Escamados:"Couraça e natureza reptiliana.","Aquáticos":"Vida na água.",Rastejante:"Emboscada e silêncio.","Carniçal":"Couro duro e mordida que agarra.",Febril:"Cospe o próprio sangue.",Lilith:"Fera, matilha e faro.","Rato Rei":"Pragas, ratos e informação.",Dendrius:"Ruína, pedra e memória.","O Treco":"Medo e terror.",Alice:"Heroísmo e consumo."};
(HBX.her||[]).forEach(e=>{HER[e.nome]=(e.traco||"Herança caseira da oficina.")+(e.pericia&&e.pericia!=="Nenhuma"?" · Perícia automática: "+e.pericia:"")});
(HBX.cls||[]).forEach(e=>{CLS[e.nome]=e.traco||"Classe caseira da oficina.";AT5[e.nome]=(e.dado||"d8")+" · "+(e.atributo&&e.atributo.indexOf("Maior")===0?"INT, SAB ou CAR":e.atributo||"CAR");if((e.subs||"").trim())SUB[e.nome]=e.subs.split("\n").map(x=>x.trim()).filter(Boolean)});
const PERD=["equilíbrio e cambalhotas","saber sobre magia","correr, escalar, nadar","cantar, representar","conhecer gente","mentir e disfarçar","agir sem ser visto","fatos do passado","ameaçar","perceber intenções","juntar pistas","lidar com animais","tratar feridos","plantas, bichos, clima","notar o que está à volta","convencer com jeito","fazer preparativos antecipados","mãos rápidas","fé e tradições","conduzir rituais","rastrear e se virar fora","quando tudo depende do acaso","costumes e sociedade","máquinas e construções"];
const herTracos=v=>{const id=v==="Humano"?"humano":v.includes("Bruxo")?"sangue-bruxo":"duplico";return corpo(id).querySelector("ul")?.outerHTML||""};

const PASSOS=[
["Conceito e aspectos","Antes dos números, decida quem é essa pessoa. Aspectos são frases que podem ajudar (gaste 1 Ponto de Destino) ou complicar sua vida (você ganha 1).",()=>campo("nome","Nome")+campo("idade","Idade")+campo("idiomas","Idiomas","Comum e mais um.")+campo("s0","Conceito","Quem é, numa frase. Ex.: Cantora de bar que ouve o que não devia.")+campo("s1","Dificuldade","O que sempre te mete em problema.")+campo("s2","Relacionamento","Alguém importante. Ex.: Devo um favor ao meu irmão.")+campo("s3","Aspecto livre")+campo("s4","Outro aspecto livre")],
["Herança","É o seu sangue: define magia, traços e cultura.",()=>Object.entries(HER).map(([v,t])=>opc("raca",v,t)).join("")+`<details open><summary>Todos os traços de ${esc(W.raca)}</summary>${herTracos(W.raca)}</details>`],
["Suporte","É o sentido por onde a magia flui. Feitiços do seu suporte são mais fáceis, e os distantes custam mais mana.",()=>hum()&&W.cls!=="Pactuário"?"<p>Humanos não conjuram. Pode avançar.</p>":tabela("sangue-bruxo","Benefício").map(([v,t])=>opc("sup",v,bruxo()?t:"Feitiços e rituais de "+v+" ficam mais fáceis.")).join("")],
["Dádiva","Um talento de nascença. "+"O paradigma, mais forte, só vem no nível 10.",()=>{const ul=[...corpo(pag()).querySelectorAll("ul")].find(u=>/D[áa]divas/.test(u.previousElementSibling?.textContent||""));const l=[...(ul?.children||[])].map(li=>li.textContent.split(/:(.*)/s));
  return l.map(([v,t])=>opc("dad",v.trim(),t?.trim())).join("")+(hum()?"<h3>Segunda dádiva (só Humanos)</h3>"+l.map(([v,t])=>opc("dad2",v.trim(),t?.trim(),W.dad===v.trim()&&"Já escolhida")).join(""):"")}],
["Passado e destino","O antecedente é o que você fazia antes: pelo A5E, dá +1 num atributo fixo, +1 em outro à escolha e perícias. O destino é o que você busca.",()=>{const OUT="Outro…",HT=hbTabelas(),ant=Object.entries(HT.ant).map(([n,a])=>[n,a.atr,a.per,String(a.n),a.fer,a.idm,a.eq]),dest=HT.dest.map(n=>[n]);
  const sel=(k,rot,rows)=>{const v=W[k],custom=v&&v!==OUT&&!rows.some(r=>r[0]===v);return `<label class="cp"><b>${rot}</b><select data-k="${k}"><option value="">Escolha depois</option>${rows.map(r=>`<option${v===r[0]?" selected":""}>${esc(r[0])}</option>`).join("")}${custom?`<option selected>${esc(v)}</option>`:""}<option${v===OUT?" selected":""}>${OUT}</option></select></label>`+(v===OUT?campo(k+"Out","Descreva","Escreva com o Narrador."):"")};
  const b=corpo("antecedentes"),d=W.antec&&W.antec!==OUT&&b.querySelector(`details[data-ant="${CSS.escape(W.antec)}"]`);
  return sel("antec","Antecedente",ant)+(d?`<details open><summary>${esc(W.antec)}: o que dá</summary>${[...d.querySelectorAll(":scope > p")].map(x=>x.outerHTML).join("")}</details>`:"")+sel("dest","Destino (A5E)",dest)}],
["Classe","É o que você faz. Define vida, salvaguardas, mana e habilidades.",()=>{const tr=Object.fromEntries(tabela("classes-a5e","Traço D12").map(r=>[r[0],r[3]]));
  return Object.entries(CLS).map(([v,t])=>opc("cls",v,t+" Vida e atributos: "+AT5[v]+"."+(tr[v]?" Traço D12: "+tr[v]+".":""),v==="Arcanista"&&!bruxo()?"Só para Bruxos e Meio-Bruxos":/Licantropo|Vampiro/.test(v)&&W.raca==="Dúplico pleno"?"Vedada ao Dúplico pleno":hum()&&(/Arauto|Bardo|Clérigo|Druida|Patrulheiro/.test(v)||(HBX.cls||[]).some(e=>e.nome===v&&e.grupo==="Plena"))&&"Classe conjuradora: Humanos não usam")).join("")}],
["Grupo e nível","Algumas classes têm um caminho próprio. O nível inicial sugerido é 3.",()=>(SUB[W.cls]||[]).map(v=>opc("subc",v,SUBD[v])).join("")+(W.cls==="Licantropo"?campo("animal","Animal","Escolha um dentro do grupo."):"")+campo("nivel","Nível","De 1 a 20.")],
["Atributos","Distribua 15, 14, 13, 12, 10 e 8, um em cada, e some os bônus do antecedente (+1 em dois). Se a mesa preferir dados, role na mesa e digite os totais.",()=>{const an=hbTabelas().ant[W.antec];return (an?`<p><b>${esc(W.antec)}</b>: +1 em ${esc(an.atr)} e +1 em outro atributo à sua escolha. Some isso aos valores abaixo.</p>`:"")+AT.map(([a,t],i)=>campo("a"+i,a,t)).join("")}],
["Perícias","Marque as da herança, da classe e do antecedente. Proficiência soma ao teste.",()=>{const auto=bruxo()?1:hum()?4:5,HT=hbTabelas(),cl=HT.pro[W.cls],an=HT.ant[W.antec],hn=hum()?3:/Meio-Bruxo/.test(W.raca)?2:1,total=(cl?cl.n:2)+hn+(an?an.n:0),lista=cl&&!/qualquer/i.test(cl.lista)?cl.lista:"";
  return `<p>Limite de perícias marcadas: <b>${total}</b> (${cl?cl.n:2} da classe + ${hn} da herança${an?` + ${an.n} do antecedente (${esc(an.per)})`:""}).${lista?` Perícias da classe: ${esc(lista)}.`:""}</p>`+fonte("P").map((p,i)=>marca("p"+i,p[0],(p[1]>=0?AT[p[1]][0]:"sem atributo")+": "+(PERD[i]||"")+(lista&&lista.includes(p[0])?" · lista da classe":""),i===auto)).join("")}],
["Façanhas","Truques pessoais: +1d4 num uso bem específico de uma perícia. São 3 de graça (5 para Humanos, ou 6 em Adepto, Guerreiro, Furioso e Ladino). Uma por linha, e as extras reduzem sua recarga.",()=>campo("fac","Suas façanhas","Ex.: Ouvido de bar: Percepção para pegar conversas no barulho.",1)],
["Feitiços",`Bruxos têm 2 grátis e Dúplicos 1, até o 1º círculo. Cada extra tira 1 de recarga. Truques não gastam mana no seu suporte.`,()=>hum()&&W.cls!=="Pactuário"?"<p>Humanos não usam feitiços, mas aprendem rituais e podem usar as manobras da página Manobras e façanhas. Pode avançar.</p>":[...corpo("feiticos").querySelectorAll("table")].map(t=>{const s=t.previousElementSibling?.textContent.trim()||"";return `<h3>${esc(s)}${s===W.sup?" (seu suporte)":""}</h3>`+linhas(t).filter(r=>/Truque|^1$/.test(r[1])).map(r=>marca("fx:"+r[0],r[0],(r[1]==="1"?"1º círculo. ":"Truque. ")+r[2])).join("")}).join("")],
["Equipamento","Anote o que vem da classe e do antecedente, ou gaste o ouro inicial. Cada item pesa 0, 1 ou 2.",()=>{const o=tabela("equipamento","Ouro").find(r=>r[0]===W.cls);return `<p>Ouro inicial de ${esc(W.cls)}: <b>${esc(o?.[1]||"veja o Equipamento")}</b></p>`+campo("eq","Itens","Um por linha, até 14.",1)+campo("m_po","Ouro que sobrou")}],
["Pronto","Confira e crie a ficha. Depois você pode cadastrar o item único.",()=>`<p><b>${esc(W.nome||"Sem nome")}</b>: ${esc(W.raca)}, ${esc(W.cls)} de nível ${esc(W.nivel)}.</p><button class="btn solid" data-x="fim">Criar a ficha</button>`]];

function terminar(){
  const o={},fei=[];for(const [k,v] of Object.entries(W)){if(k.startsWith("fx:")){if(v&&(!hum()||W.cls==="Pactuário"))fei.push(k.slice(3))}else if(k!=="eq")o[k]=v}
  for(const k of ["antec","dest"])if(o[k]==="Outro…")o[k]=(W[k+"Out"]||"").trim();
  delete o.antecOut;delete o.destOut;
  if(!SUB[o.cls]?.includes(o.subc))delete o.subc;
  (W.eq||"").split("\n").filter(Boolean).slice(0,14).forEach((t,i)=>{o["i"+i]=t;o["w"+i]="1"});
  o.criarFei=fei;
  try{window.novaFicha()}catch(e){return}
  try{const a=localStorage.getItem(K);if(a)localStorage.setItem(K+"-anterior",a)}catch(e){}
  gravar(o);passo=0;go("t","ficha");
}
function criar(box){
  const [t,exp,fn]=PASSOS[passo];
  box.innerHTML=`<div class="thead"><h1 class="pageT">${t}</h1><p>Passo ${passo+1} de ${PASSOS.length}</p></div><progress max="${PASSOS.length}" value="${passo+1}"></progress><p class="exp">${exp}</p><details class="guia" open><summary>Como escolher</summary>${GUIA[passo].map(x=>`<p>${x}</p>`).join("")}</details>${fn()}<p class="nv">${passo?'<button class="btn ghost" data-x="-1">← Voltar</button>':""}${passo<PASSOS.length-1?'<button class="btn solid" data-x="1">Próximo →</button>':""}</p>`;
}
function item(box){
  let it=null;try{it=JSON.parse(ler().unico)}catch(e){}
  box.innerHTML=`<div class="thead"><h1 class="pageT">Item único</h1></div><p class="exp">Cada personagem tem um. Role 1d20 <b>na mesa</b> para cada parte (no Poder, role 2 e escolha 1) ou combine com o Narrador, e marque o resultado.</p>`+
  ITEM.map(([n,d,l],i)=>`<label class="cp"><b>${n}</b><small>${d}</small><select id="it${i}">${l.map((v,j)=>`<option value="${j+1}"${it?.r[i]===j+1?" selected":""}>${j+1}. ${v}</option>`).join("")}</select></label>`).join("")+
  `<label class="cp"><b>Nome do item</b><input id="itn" value="${esc(it?.nome||"")}" maxlength="40"></label><p class="nv"><button class="btn solid" data-x="item">Adicionar à ficha</button></p>`;
}
function salvarItem(){
  const f=ler(),r=ITEM.map((_,i)=>+$("#it"+i).value),nome=$("#itn").value.trim()||ITEM[0][2][r[0]-1]+" sem nome";
  let antigo="";try{antigo="✦ "+JSON.parse(f.unico).nome}catch(e){}
  const n=[...Array(14).keys()];let s=n.find(i=>antigo&&f["i"+i]===antigo);s??=n.find(i=>!f["i"+i]);
  if(s!=null){f["i"+s]="✦ "+nome;f["w"+s]="1"}
  f.unico=JSON.stringify({nome,r});gravar(f);go("t","ficha");
}
// ---- biblioteca pessoal (só neste navegador) ----
const BIB=K+"-biblioteca",ATUAL=K+"-atual";
const bib=()=>{try{return JSON.parse(localStorage.getItem(BIB))||[]}catch(e){return[]}};
function guardar(){
  const d=localStorage.getItem(K);if(!d||d==="{}")return true;
  try{const l=bib(),id=localStorage.getItem(ATUAL)||String(Date.now()),i=l.findIndex(x=>x.id===id);
    if(i<0)l.push({id,d});else l[i].d=d;
    localStorage.setItem(BIB,JSON.stringify(l));localStorage.setItem(ATUAL,id);return true;
  }catch(e){alert("Sem espaço no navegador para guardar o personagem. Exporte a ficha antes de continuar.");return false}
}
// guarda o atual; a próxima ficha vira um personagem novo
window.novaFicha=()=>{if(!guardar())throw 0;localStorage.removeItem(ATUAL)};
const FIL={q:"",cls:"",tag:""},VER=K+"-biblioteca-ver";
const lerF=x=>{try{return JSON.parse(x.d)}catch(e){return{}}};
const norm2=t=>String(t||"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
function biblioteca(box){
  guardar();const l=bib(),classes=[...new Set(l.map(x=>lerF(x).cls).filter(Boolean))].sort();
  if(!classes.includes(FIL.cls))FIL.cls="";
  if(!l.some(x=>(x.tags||[]).includes(FIL.tag)))FIL.tag="";
  box.innerHTML=`<div class="thead"><h1 class="pageT">Meus personagens</h1></div><p class="exp">As fichas ficam só neste navegador. Para levar a outro, abra a ficha e use Exportar.</p>
  <div class="bfil"><input data-f="q" type="search" placeholder="Buscar nome, classe, herança ou tag" value="${esc(FIL.q)}"><select data-f="cls"><option value="">Todas as classes</option>${classes.map(c=>`<option${c===FIL.cls?" selected":""}>${esc(c)}</option>`).join("")}</select><button class="btn" data-x="bib-ver"></button><button class="btn solid" data-x="bib-novo">Novo personagem</button></div><div id="btags"></div><div id="blista"></div>`;
  lista();
}
function lista(){
  const l=bib(),atual=localStorage.getItem(ATUAL),grade=localStorage.getItem(VER)!=="lista";
  $("[data-x=bib-ver]").textContent=grade?"Ver em lista":"Ver em grade";
  const tags=[...new Set(l.flatMap(x=>x.tags||[]))].sort();
  $("#btags").innerHTML=tags.map(t=>`<button class="btag${t===FIL.tag?" on":""}" data-x="bib-tag" data-tag="${esc(t)}">${esc(t)}</button>`).join("");
  const vis=l.filter(x=>{const f=lerF(x);return(!FIL.cls||f.cls===FIL.cls)&&(!FIL.tag||(x.tags||[]).includes(FIL.tag))&&norm2([f.nome,f.cls,f.raca,...(x.tags||[])].join(" ")).includes(norm2(FIL.q))});
  const el=$("#blista");el.className=grade?"bgrade":"";
  el.innerHTML=vis.map(x=>{const f=lerF(x),img=String(f.retrato||"").startsWith("data:image/")?`<img src="${esc(f.retrato)}" alt="">`:`<span class="bsem">${esc((f.nome||"?")[0])}</span>`;
    return`<div class="bcard" data-id="${esc(x.id)}">${img}<div><b>${esc(f.nome||"Sem nome")}</b>${x.id===atual?" (em uso)":""}<small>${esc([f.raca,f.cls,f.nivel&&"nível "+f.nivel].filter(Boolean).join(" · "))}</small><input data-tags placeholder="Tags, separadas por vírgula" value="${esc((x.tags||[]).join(", "))}"><p><button class="btn solid" data-x="bib-abrir">Abrir</button> <button class="btn danger" data-x="bib-excluir">Excluir</button></p></div></div>`}).join("")||`<p>${l.length?"Nada com esse filtro.":"Nenhum personagem ainda."}</p>`;
}
document.addEventListener("input",e=>{const f=e.target.dataset?.f;if(f&&e.target.closest("#extra")){FIL[f]=e.target.value;lista()}});
document.addEventListener("change",e=>{if(!e.target.matches?.("#extra [data-tags]"))return;
  const l=bib(),p=l.find(x=>x.id===e.target.closest("[data-id]").dataset.id);if(!p)return;
  p.tags=[...new Set(e.target.value.split(",").map(t=>t.trim().toLowerCase()).filter(Boolean))];
  try{localStorage.setItem(BIB,JSON.stringify(l))}catch(x){alert("Sem espaço no navegador para salvar as tags.")}
  setTimeout(lista)});
function acaoBib(x,id){
  if(x==="bib-novo"){window.novaFicha();localStorage.removeItem(K);passo=0;for(const k in W)delete W[k];Object.assign(W,{raca:"Bruxo pleno",sup:"Paladar",cls:"Bardo",nivel:"3"});go("t","criar");return}
  if(x==="bib-ver"){localStorage.setItem(VER,localStorage.getItem(VER)==="lista"?"grade":"lista");lista();return}
  if(!guardar())return;
  const l=bib(),p=l.find(y=>y.id===id);if(!p)return;
  if(x==="bib-abrir"){localStorage.setItem(K,p.d);localStorage.setItem(ATUAL,id);go("t","ficha");return}
  if(!confirm("Excluir este personagem? Não dá para desfazer."))return;
  localStorage.setItem(BIB,JSON.stringify(l.filter(y=>y.id!==id)));
  if(localStorage.getItem(ATUAL)===id){localStorage.removeItem(ATUAL);localStorage.removeItem(K)}
  render();
}
function render(){const box=$("#extra");if(!box||route.v!=="t")return;route.id==="criar"?criar(box):route.id==="item"?item(box):route.id==="biblioteca"&&biblioteca(box)}
document.addEventListener("input",e=>{const k=e.target.dataset?.k;if(!k||!e.target.closest("#extra"))return;W[k]=e.target.type==="checkbox"?e.target.checked:e.target.value});
document.addEventListener("change",e=>{if(e.target.closest("#extra")&&(e.target.type==="radio"||e.target.tagName==="SELECT")){const k=e.target.dataset?.k;if(k)W[k]=e.target.type==="checkbox"?e.target.checked:e.target.value;const y=scrollY;render();scrollTo(0,y)}});
document.addEventListener("click",e=>{const x=e.target.closest?.("#extra [data-x]")?.dataset.x;if(!x)return;
  if(x==="bib-tag"){const t=e.target.closest("[data-tag]").dataset.tag;FIL.tag=FIL.tag===t?"":t;lista()}else if(x.startsWith("bib-"))acaoBib(x,e.target.closest("[data-id]")?.dataset.id);else if(x==="fim")terminar();else if(x==="item")salvarItem();else{passo+=+x;render();scrollTo(0,0)}});
document.head.insertAdjacentHTML("beforeend",`<style>#extra{max-width:760px;margin:auto}#extra progress{width:100%;accent-color:var(--red)}.exp{font-size:1.1em}#extra details{border-left:3px solid var(--red);padding:4px 12px;margin:12px 0}#extra summary{cursor:pointer;font-weight:700}.cp,.op{display:block;margin:10px 0}.cp small,.op small{display:block;opacity:.75}.cp input,.cp select,.cp textarea{width:100%;font:inherit;padding:8px;background:var(--card);color:var(--ink);border:1px solid var(--line)}.op{display:flex;gap:10px;padding:10px 12px;background:var(--card);border:1px solid var(--line);border-radius:10px;cursor:pointer}.op:has(:checked){border-color:var(--red);box-shadow:0 0 0 1px var(--red)}.op:has(:disabled){opacity:.6}.nv{display:flex;gap:10px;justify-content:space-between}.bfil{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.bfil input{flex:1;min-width:200px}.bfil input,.bfil select,.bcard input{font:inherit;padding:8px;background:var(--card);color:var(--ink);border:1px solid var(--line)}.btag{font:inherit;margin:0 6px 8px 0;padding:2px 12px;border-radius:99px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}.btag.on{border-color:var(--red);box-shadow:0 0 0 1px var(--red)}.bcard{display:flex;gap:12px;padding:12px;margin:10px 0;background:var(--card);border:1px solid var(--line);border-radius:10px}.bcard>div{flex:1;min-width:0}.bcard small{display:block;opacity:.75}.bcard input{width:100%;box-sizing:border-box;margin-top:8px}.bcard img,.bsem{width:72px;height:72px;object-fit:cover;border-radius:8px}.bsem{display:grid;place-items:center;font-size:2em;border:1px solid var(--line)}.bgrade{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}.bgrade .bcard{flex-direction:column;margin:0}.bgrade .bcard img,.bgrade .bsem{width:100%;height:160px}</style>`);
TOOLS.push(["biblioteca","Meus personagens"],["criar","Criar personagem"],["item","Item único"]);
const base=draw;draw=function(){base();render()};
drawNav();render();
})();
