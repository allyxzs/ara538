// Inventário de RPG em grade + ficha de personagem em pergaminho.
export const paginaHTML = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 538 — Games Companion · Inventário</title><style>
*{box-sizing:border-box}body{margin:0;background:#14100c;color:#e8dcc0;font-family:Georgia,serif}
.mesa{max-width:980px;margin:0 auto;padding:18px}
h1{margin:6px 0 2px;font-size:34px;letter-spacing:2px;color:#c9a227}
.sub{font-style:italic;color:#b8a888}
h2{letter-spacing:3px;font-size:14px;text-transform:uppercase;color:#c9a227;margin:26px 0 10px}
.colunas{display:grid;grid-template-columns:1fr 340px;gap:20px;align-items:start}
@media(max-width:780px){.colunas{grid-template-columns:1fr}}
.mochila{background:#241b12;border:3px solid #6b5320;border-radius:10px;padding:14px;box-shadow:inset 0 0 40px #000a}
.grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}
.slot{background:#191410;border:2px solid #57451e;border-radius:6px;min-height:104px;padding:8px;cursor:pointer;position:relative}
.slot:hover{border-color:#c9a227}
.slot.sel{border-color:#ffd75e;box-shadow:0 0 12px #c9a22788}
.slot .icone{font-size:30px;text-align:center;display:block;margin:2px 0}
.slot .nome{font-size:12.5px;line-height:1.25;text-align:center}
.slot .qtd{position:absolute;right:6px;bottom:4px;font-family:monospace;color:#c9a227;font-size:13px}
.slot.zerado{opacity:.55}.slot.abandonado{opacity:.35;filter:grayscale(.8)}
.ficha{background:linear-gradient(#efe3c2,#e2d0a4);color:#3a2c14;border-radius:6px;padding:18px;box-shadow:4px 6px 0 #0008;transform:rotate(.4deg)}
.ficha h3{margin:0;text-align:center;letter-spacing:2px}
.ficha .classe{text-align:center;font-style:italic;margin-bottom:10px}
.atrib{display:flex;justify-content:space-between;font-family:monospace;border-bottom:1px dotted #8a744a;padding:5px 0}
.barra{height:12px;background:#cbb98d;border:1px solid #8a744a;border-radius:6px;overflow:hidden;margin:4px 0 10px}
.barra i{display:block;height:100%;background:#7a1f1f}
.barra.xp i{background:#4d6b2f}
.guia{background:#241b12;border:2px solid #57451e;border-radius:10px;padding:16px}
label{font-family:monospace;font-size:13px;display:block;margin:8px 0 4px}
input{width:100%;padding:9px;border-radius:6px;border:1px solid #c9a227;background:#14100c;color:#e8dcc0;font-size:16px}
button{margin-top:12px;width:100%;padding:11px;background:#6b5320;color:#ffe9a8;border:0;border-radius:8px;font-family:Georgia,serif;font-size:16px;letter-spacing:2px;cursor:pointer}
button:hover{background:#8a6a28}
#plano{font-family:monospace;font-size:13.5px;line-height:1.8;white-space:pre-line}
footer{margin:28px 0 8px;font-size:13px;color:#a08c66;font-style:italic}
</style></head><body><div class="mesa">
<h1>⚔ Games Companion</h1>
<div class="sub">ARA 538 · mochila, backlog e ficha de build — tudo local, sem conta, sem nuvem</div>
<div class="colunas"><div>
<h2>Mochila — seus jogos (clique num slot)</h2>
<div class="mochila"><div class="grade" id="grade">carregando…</div></div>
<h2>Guia de jornada</h2><div class="guia">
<p>Quantas horas por semana você joga? O guia monta o plano sequencial da fila (prioridade, nota e duração).</p>
<label>Horas por semana</label><input id="horas" type="number" value="6" min="1" max="80">
<button id="montar">MONTAR PLANO</button><p id="plano"></p></div>
</div><div>
<h2>Ficha do personagem</h2><div class="ficha" id="ficha">carregando…</div>
<h2>Detalhe do slot</h2><div class="guia" id="detalhe">Clique num jogo da mochila.</div>
</div></div>
<footer>Dados de exemplo locais e editáveis (exemplo/backlog.json, exemplo/build.json). Sem guias externos, sem preços ao vivo e sem IA: fila, plano e DPS são contas determinísticas sobre os seus números.</footer>
</div><script>
const icones={RPG:'🗡️','estratégia':'♟️',terror:'🔦',puzzle:'🧩',corrida:'🏎️','simulação':'🌙'};
let jogos=[];
fetch('/api/backlog').then(r=>r.json()).then(d=>{
 jogos=d.jogos;
 document.getElementById('grade').innerHTML=jogos.map((j,i)=>
  '<div class="slot '+j.status+'" data-i="'+i+'"><span class="icone">'+(icones[j.genero]||'🎮')+'</span>'+
  '<div class="nome">'+j.titulo+'</div><span class="qtd">'+j.horasJogadas+'h</span></div>').join('');
 document.querySelectorAll('.slot').forEach(el=>el.onclick=()=>{
  document.querySelectorAll('.slot').forEach(s=>s.classList.remove('sel'));
  el.classList.add('sel');
  const j=jogos[+el.dataset.i];
  const rest=(j.status==='zerado'||j.status==='abandonado')?0:Math.max(0,j.horasEstimadas-j.horasJogadas);
  document.getElementById('detalhe').innerHTML='<b>'+j.titulo+'</b> ('+j.plataforma+' · '+j.genero+')<br>'+
   'Status: '+j.status+' · nota '+j.nota.toFixed(1)+' · prioridade '+j.prioridade+'/5<br>'+
   'Progresso: '+j.horasJogadas+'/'+j.horasEstimadas+'h · faltam '+rest+'h';
 });
 const a=d.build;
 document.getElementById('ficha').innerHTML='<h3>'+a.personagem+'</h3><div class="classe">'+a.classe+' · nível '+a.nivel+'</div>'+
  'Vida<div class="barra"><i style="width:100%"></i></div>'+
  'DPS esperado<div class="barra xp"><i style="width:'+Math.min(100,a.dpsEsperado/3)+'%"></i></div>'+
  '<div class="atrib"><span>DPS esperado</span><b>'+a.dpsEsperado+'</b></div>'+
  '<div class="atrib"><span>Vida total</span><b>'+a.vidaTotal+'</b></div>'+
  '<div class="atrib"><span>Armadura</span><b>'+a.armaduraTotal+' (−'+a.reducaoDanoPct+'%)</b></div>'+
  '<div class="atrib"><span>Vida efetiva</span><b>'+a.vidaEfetiva+'</b></div>'+
  a.conjuntos.map(c=>'<div class="atrib"><span>Conjunto '+c.nome+'</span><b>'+c.pecas+' peças · +'+c.bonusDpsPct+'% DPS</b></div>').join('')+
  '<div class="atrib"><span>Itens equipados</span><b>'+a.slotsOcupados+'</b></div>';
});
document.getElementById('montar').onclick=async()=>{
 const p=await(await fetch('/api/plano',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({horasPorSemana:+document.getElementById('horas').value})})).json();
 document.getElementById('plano').textContent=p.erro?p.erro:
  p.semanasTotais+' semanas para limpar a fila:\\n'+
  p.itens.map(it=>'semanas '+it.semanaInicio+'–'+it.semanaFim+': '+it.titulo+' ('+it.horas+'h)').join('\\n');
};
</script></body></html>`;
