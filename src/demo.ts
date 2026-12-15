import { estatisticas, fila, plano, avaliarBuild, progressoPct } from "./jogos.ts";
import type { Jogo, Build } from "./jogos.ts";

// Dados fictícios da demo — idênticos a exemplo/backlog.json e exemplo/build.json.
export const jogosDemo: Jogo[] = [
  { titulo: "Vale das Cinzas", plataforma: "PC", genero: "RPG", horasEstimadas: 60, horasJogadas: 60, status: "zerado", nota: 9.5, prioridade: 5 },
  { titulo: "Kart de Papelão", plataforma: "Switch", genero: "corrida", horasEstimadas: 12, horasJogadas: 12, status: "zerado", nota: 8.0, prioridade: 3 },
  { titulo: "Império de Sal", plataforma: "PC", genero: "estratégia", horasEstimadas: 45, horasJogadas: 18, status: "jogando", nota: 9.0, prioridade: 5 },
  { titulo: "Noite no Farol", plataforma: "PS5", genero: "terror", horasEstimadas: 9, horasJogadas: 0, status: "backlog", nota: 8.6, prioridade: 4 },
  { titulo: "Jardim Mecânico", plataforma: "Switch", genero: "puzzle", horasEstimadas: 14, horasJogadas: 0, status: "backlog", nota: 8.2, prioridade: 3 },
  { titulo: "Capitães do Vácuo", plataforma: "PC", genero: "RPG", horasEstimadas: 80, horasJogadas: 0, status: "backlog", nota: 9.3, prioridade: 4 },
  { titulo: "Fazenda Lunar", plataforma: "PC", genero: "simulação", horasEstimadas: 30, horasJogadas: 4, status: "abandonado", nota: 6.5, prioridade: 1 },
];

export const buildDemo: Build = {
  personagem: "Sera", classe: "Caçadora", nivel: 42, vidaBase: 850,
  itens: [
    { nome: "Arco do Amanhecer", slot: "arma", conjunto: "Aurora", dano: 120, velocidade: 1.4, critChance: 0.25, critMult: 1.8 },
    { nome: "Elmo Aurora", slot: "elmo", conjunto: "Aurora", vida: 90, armadura: 40 },
    { nome: "Peitoral Aurora", slot: "peitoral", conjunto: "Aurora", vida: 160, armadura: 85 },
    { nome: "Botas Aurora", slot: "botas", conjunto: "Aurora", vida: 60, armadura: 30 },
    { nome: "Anel do Foco", slot: "anel", critChance: 0.05 },
    { nome: "Amuleto de Carvalho", slot: "amuleto", vida: 110, armadura: 15 },
  ],
};

export function imprimirResumo(js: Jogo[]): void {
  const e = estatisticas(js);
  console.log(`Backlog: ${e.total} jogos (${e.zerados} zerados, ${e.jogando} jogando, ${e.backlog} no backlog, ${e.abandonados} abandonados)`);
  console.log(`Horas jogadas: ${e.horasJogadas}h · restantes: ${e.horasRestantes}h · zerados: ${e.pctZerados}%`);
  console.log(`Nota média dos zerados: ${e.notaMediaZerados.toFixed(2)}`);
  for (const j of js) {
    if (j.status === "jogando")
      console.log(`Jogando: ${j.titulo} — ${j.horasJogadas}/${j.horasEstimadas}h (${progressoPct(j)}%)`);
  }
}

export function rodarDemo(): void {
  console.log("ARA 538 Games Companion — demo determinística (dados fictícios locais)");
  imprimirResumo(jogosDemo);
  console.log("\nFila sugerida (score = 2·prioridade + nota − horas/50):");
  fila(jogosDemo).forEach((f, i) =>
    console.log(`  ${i + 1}. ${f.titulo} — score ${f.score.toFixed(2)}, faltam ${f.horasRestantes}h`));
  const p = plano(jogosDemo, 6);
  console.log(`\nPlano a 6h/semana: ${p.semanasTotais} semanas para limpar a fila`);
  for (const it of p.itens)
    console.log(`  semanas ${it.semanaInicio}–${it.semanaFim}: ${it.titulo} (${it.horas}h)`);
  const a = avaliarBuild(buildDemo);
  console.log(`\nBuild: ${a.personagem}, ${a.classe} nível ${a.nivel} (${a.slotsOcupados} itens)`);
  for (const c of a.conjuntos)
    console.log(`  conjunto ${c.nome}: ${c.pecas} peças → +${c.bonusDpsPct}% de DPS`);
  console.log(`  DPS esperado: ${a.dpsEsperado} · vida ${a.vidaTotal} · armadura ${a.armaduraTotal} (redução ${a.reducaoDanoPct}%) · vida efetiva ${a.vidaEfetiva}`);
}
