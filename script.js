const canvas = document.getElementById('telaJogo');
const ctx = canvas.getContext('2d');
const pontosEl = document.getElementById('pontos');
const vidasEl = document.getElementById('vidas');
const tempoEl = document.getElementById('tempo');
const faseEl = document.getElementById('fase');
const aproveitamentoEl = document.getElementById('aproveitamento');
const btnJogar = document.getElementById('btnJogar');
const btnComoJogar = document.getElementById('btnComoJogar');
const btnCreditos = document.getElementById('btnCreditos');
const btnSom = document.getElementById('btnSom');
const modal = document.getElementById('modal');
const tituloModal = document.getElementById('tituloModal');
const textoModal = document.getElementById('textoModal');
const fecharModal = document.getElementById('fecharModal');

let estado = 'inicio';
let pontos = 0;
let vidas = 3;
let tempo = 60;
let rodada = 0;
let acertos = 0;
let erros = 0;
let somLigado = true;
let objetos = [];
let ultimaCriacao = 0;
let tempoInicio = 0;
let faseAtual = 'Pomar';

const fases = [
  {nome:'Pomar', fundo:'#bce7ff', solo:'#8d5a2b', cultura:'Maçã'},
  {nome:'Horta', fundo:'#c9f5d5', solo:'#7a4c27', cultura:'Tomate'},
  {nome:'Lavoura', fundo:'#fff1a6', solo:'#94622f', cultura:'Milho'}
];

const tipos = [
  {nome:'alimento saudável', emoji:'🍎', pontos:10, impacto:'Produção responsável', bom:true},
  {nome:'tomate saudável', emoji:'🍅', pontos:10, impacto:'Alimento aproveitado', bom:true},
  {nome:'milho saudável', emoji:'🌽', pontos:12, impacto:'Colheita consciente', bom:true},
  {nome:'fruta estragada', emoji:'🍂', pontos:-8, impacto:'Perda por manejo inadequado', bom:false},
  {nome:'agrotóxico', emoji:'☠️', pontos:-15, impacto:'Risco ambiental', bom:false},
  {nome:'reciclável', emoji:'♻️', pontos:8, impacto:'Resíduo destinado corretamente', bom:true},
  {nome:'abelha polinizadora', emoji:'🐝', pontos:15, impacto:'Biodiversidade protegida', bom:true}
];

function iniciarJogo(){
  estado='jogando'; pontos=0; vidas=3; tempo=60; rodada=0; acertos=0; erros=0; objetos=[]; ultimaCriacao=0; tempoInicio=Date.now(); faseAtual='Pomar'; atualizarIndicadores(); requestAnimationFrame(loop);
}
function finalizarJogo(){estado='fim'; desenhar();}
function random(min,max){return Math.random()*(max-min)+min;}
function escolherTipo(){
  const faseIndice = Math.min(2, Math.floor(pontos/80));
  const pool = [...tipos];
  if(faseIndice===0) pool[0].emoji='🍎';
  if(faseIndice===1) pool[0].emoji='🍅';
  if(faseIndice===2) pool[0].emoji='🌽';
  return {...pool[Math.floor(Math.random()*pool.length)]};
}
function criarObjeto(){
  const tipo = escolherTipo();
  objetos.push({x:random(70,canvas.width-70), y:random(110,canvas.height-100), r:random(28,42), tipo, vida:2200-Math.min(pontos*8,900), criado:Date.now(), pulso:Math.random()*Math.PI});
}
function atualizarIndicadores(){
  pontosEl.textContent=pontos; vidasEl.textContent='❤'.repeat(Math.max(vidas,0)); tempoEl.textContent=Math.max(0,Math.ceil(tempo)); faseEl.textContent=faseAtual;
  const total=acertos+erros; const ap= total===0 ? 100 : Math.max(0,Math.round((acertos/total)*100)); aproveitamentoEl.textContent=ap+'%';
}
function tocar(freq=440, dur=0.08){
  if(!somLigado) return; const AudioCtx = window.AudioContext || window.webkitAudioContext; if(!AudioCtx) return; const ac = new AudioCtx(); const osc = ac.createOscillator(); const gain = ac.createGain(); osc.frequency.value=freq; osc.connect(gain); gain.connect(ac.destination); gain.gain.value=.05; osc.start(); setTimeout(()=>{osc.stop(); ac.close();}, dur*1000);
}
function clicar(x,y){
  if(estado==='inicio' || estado==='fim'){iniciarJogo();return;}
  for(let i=objetos.length-1;i>=0;i--){
    const o=objetos[i]; const d=Math.hypot(x-o.x,y-o.y);
    if(d<o.r+10){
      pontos = Math.max(0, pontos + o.tipo.pontos);
      if(o.tipo.bom){acertos++; tocar(660);} else {erros++; vidas--; tocar(180,.12);} objetos.splice(i,1); atualizarIndicadores(); if(vidas<=0) finalizarJogo(); return;
    }
  }
  erros++; vidas--; tocar(120,.12); atualizarIndicadores(); if(vidas<=0) finalizarJogo();
}
canvas.addEventListener('click', (e)=>{const rect=canvas.getBoundingClientRect(); clicar((e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height);});
window.addEventListener('keydown', e=>{if(e.code==='Space'){e.preventDefault(); iniciarJogo();}});
btnJogar.onclick=iniciarJogo; btnSom.onclick=()=>{somLigado=!somLigado; btnSom.textContent=`Som: ${somLigado?'ligado':'desligado'}`};
function abrirModal(titulo,texto){tituloModal.textContent=titulo; textoModal.innerHTML=texto; modal.classList.remove('escondido');}
btnComoJogar.onclick=()=>abrirModal('Como jogar','Clique nos alimentos saudáveis, no símbolo de reciclagem e na abelha polinizadora. Evite frutas estragadas e agrotóxicos. Cada erro tira uma vida. O desafio dura 60 segundos.');
btnCreditos.onclick=()=>abrirModal('Créditos','Jogo autoral desenvolvido para o Agrinho 2026. Recursos visuais: emojis Unicode e desenhos gerados com Canvas em HTML, CSS e JavaScript. Não há uso de bibliotecas externas.');
fecharModal.onclick=()=>modal.classList.add('escondido');
modal.addEventListener('click',e=>{if(e.target===modal) modal.classList.add('escondido')});
function desenharCenario(){
  const faseIndice=Math.min(2,Math.floor(pontos/80)); const fase=fases[faseIndice]; faseAtual=fase.nome;
  ctx.fillStyle=fase.fundo; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='rgba(255,255,255,.8)'; for(let i=0;i<5;i++){ctx.beginPath(); ctx.ellipse(80+i*180,70+(i%2)*22,62,22,0,0,Math.PI*2); ctx.fill();}
  ctx.fillStyle='#6fbf4b'; ctx.fillRect(0,420,canvas.width,140); ctx.fillStyle=fase.solo; ctx.fillRect(0,455,canvas.width,105);
  ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=4; for(let y=475;y<545;y+=22){ctx.beginPath();ctx.moveTo(20,y);ctx.bezierCurveTo(250,y-20,580,y+25,880,y-8);ctx.stroke();}
  ctx.fillStyle='#1f5b24'; ctx.font='bold 24px Arial'; ctx.fillText(`${fase.nome} - ${fase.cultura}`, 28, 40);
}
function desenharHUD(){
  ctx.fillStyle='rgba(255,255,255,.84)'; ctx.roundRect(20,58,860,46,16); ctx.fill();
  ctx.fillStyle='#1f5b24'; ctx.font='bold 22px Arial'; ctx.fillText(`Pontos: ${pontos}`,40,88); ctx.fillText(`Vidas: ${'❤'.repeat(Math.max(vidas,0))}`,210,88); ctx.fillText(`Tempo: ${Math.max(0,Math.ceil(tempo))}s`,410,88); ctx.fillText(`Aproveitamento: ${aproveitamentoEl.textContent}`,590,88);
}
function desenharObjetos(){
  objetos.forEach(o=>{ const escala=1+Math.sin(Date.now()/180+o.pulso)*.08; ctx.save(); ctx.translate(o.x,o.y); ctx.scale(escala,escala); ctx.fillStyle='rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(0,0,o.r+9,0,Math.PI*2); ctx.fill(); ctx.font=`${o.r*1.25}px Arial`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(o.tipo.emoji,0,2); ctx.restore(); });
}
function desenharInicio(){
  desenharCenario(); ctx.fillStyle='rgba(255,255,255,.9)'; ctx.roundRect(170,120,560,310,28); ctx.fill(); ctx.fillStyle='#1f5b24'; ctx.font='bold 48px Arial'; ctx.textAlign='center'; ctx.fillText('Colheita Sustentável',450,190); ctx.font='24px Arial'; ctx.fillText('Produzir alimentos e preservar a natureza',450,235); ctx.fillStyle='#2f7d32'; ctx.roundRect(335,290,230,64,18); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 26px Arial'; ctx.fillText('Clique para jogar',450,331); ctx.textAlign='left';
}
function desenharFim(){
  desenharCenario(); desenharHUD(); ctx.fillStyle='rgba(255,255,255,.94)'; ctx.roundRect(150,120,600,335,28); ctx.fill(); ctx.textAlign='center'; ctx.fillStyle='#1f5b24'; ctx.font='bold 42px Arial'; ctx.fillText('Fim da colheita!',450,185); ctx.font='24px Arial'; ctx.fillText(`Pontuação final: ${pontos}`,450,235); ctx.fillText(`Acertos: ${acertos} | Erros: ${erros}`,450,275); const msg = pontos>=120 ? 'Excelente manejo sustentável!' : pontos>=70 ? 'Boa colheita! Continue cuidando do ambiente.' : 'Tente novamente e evite impactos ambientais.'; ctx.fillText(msg,450,325); ctx.font='20px Arial'; ctx.fillText('Pressione Espaço ou clique para reiniciar.',450,382); ctx.textAlign='left';
}
function desenhar(){ if(estado==='inicio') return desenharInicio(); if(estado==='fim') return desenharFim(); desenharCenario(); desenharHUD(); desenharObjetos(); }
function loop(){
  if(estado!=='jogando') return; const agora=Date.now(); tempo = 60 - (agora-tempoInicio)/1000; if(tempo<=0){tempo=0; atualizarIndicadores(); finalizarJogo(); return;}
  const intervalo=Math.max(420,1200-pontos*5); if(agora-ultimaCriacao>intervalo){criarObjeto(); ultimaCriacao=agora; rodada++;}
  objetos = objetos.filter(o=>{ if(agora-o.criado > o.vida){ if(o.tipo.bom){vidas--; erros++;} return false;} return true; });
  if(vidas<=0){finalizarJogo();return;} atualizarIndicadores(); desenhar(); requestAnimationFrame(loop);
}
CanvasRenderingContext2D.prototype.roundRect = CanvasRenderingContext2D.prototype.roundRect || function(x,y,w,h,r){this.beginPath();this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();return this;};
desenhar();
