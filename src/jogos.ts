// Núcleo do ARA 538 — backlog, plano de horas e avaliação de build.
// Tudo local e determinístico: nenhum dado ao vivo, nenhuma integração.

export interface Jogo {
  titulo: string;
  plataforma: string;
  genero: string;
  horasEstimadas: number; // para zerar (estimativa do próprio usuário)
  horasJogadas: number;
  status: "backlog" | "jogando" | "zerado" | "abandonado";
  nota: number; // 0–10, nota pessoal ou esperada
  prioridade: number; // 1 (baixa) a 5 (alta)
}

export interface ItemBuild {
  nome: string;
  slot: string; // arma, elmo, peitoral, botas, anel, amuleto...
  conjunto?: string; // nome do set, se fizer parte de um
  dano?: number; // dano base por golpe (arma)
  velocidade?: number; // golpes por segundo (arma)
  critChance?: number; // 0–1
  critMult?: number; // multiplicador do crítico (ex.: 1.5)
  vida?: number;
  armadura?: number;
}

export interface Build {
  personagem: string;
  classe: string;
  nivel: number;
  vidaBase: number;
  itens: ItemBuild[];
}

export function horasRestantes(j: Jogo): number {
  if (j.status === "zerado" || j.status === "abandonado") return 0;
  return Math.max(0, arred2(j.horasEstimadas - j.horasJogadas));
}

export function progressoPct(j: Jogo): number {
  if (j.status === "zerado") return 100;
  if (j.horasEstimadas <= 0) return 0;
  return Math.min(100, arred1((j.horasJogadas / j.horasEstimadas) * 100));
}

export function arred2(n: number): number {
  return Math.round(n * 100) / 100;
}
export function arred1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function validarJogos(js: Jogo[]): void {
  for (const j of js) {
    if (!j.titulo?.trim()) throw new Error("jogo sem titulo");
    if (!["backlog", "jogando", "zerado", "abandonado"].includes(j.status))
      throw new Error(`${j.titulo}: status inválido ${j.status}`);
    if (!(j.horasEstimadas > 0)) throw new Error(`${j.titulo}: horasEstimadas deve ser > 0`);
    if (j.horasJogadas < 0) throw new Error(`${j.titulo}: horasJogadas negativa`);
    if (j.nota < 0 || j.nota > 10) throw new Error(`${j.titulo}: nota fora de 0–10`);
    if (j.prioridade < 1 || j.prioridade > 5) throw new Error(`${j.titulo}: prioridade fora de 1–5`);
  }
}

export interface Estatisticas {
  total: number; backlog: number; jogando: number; zerados: number; abandonados: number;
  horasJogadas: number; horasRestantes: number; pctZerados: number; notaMediaZerados: number;
  porPlataforma: Record<string, number>;
}

export function estatisticas(js: Jogo[]): Estatisticas {
  const e: Estatisticas = {
    total: js.length, backlog: 0, jogando: 0, zerados: 0, abandonados: 0,
    horasJogadas: 0, horasRestantes: 0, pctZerados: 0, notaMediaZerados: 0, porPlataforma: {},
  };
  let somaNota = 0;
  for (const j of js) {
    if (j.status === "backlog") e.backlog++;
    else if (j.status === "jogando") e.jogando++;
    else if (j.status === "zerado") { e.zerados++; somaNota += j.nota; }
    else e.abandonados++;
    e.horasJogadas += j.horasJogadas;
    e.horasRestantes += horasRestantes(j);
    e.porPlataforma[j.plataforma] = (e.porPlataforma[j.plataforma] ?? 0) + 1;
  }
  e.horasJogadas = arred1(e.horasJogadas);
  e.horasRestantes = arred1(e.horasRestantes);
  e.pctZerados = js.length ? arred1((e.zerados / js.length) * 100) : 0;
  e.notaMediaZerados = e.zerados ? arred2(somaNota / e.zerados) : 0;
  return e;
}

/** Score de fila: prioridade pesa mais, nota desempata, jogo curto ganha bônus leve.
 *  score = 2·prioridade + nota − min(horasRestantes,100)/50 */
export function scoreFila(j: Jogo): number {
  return arred2(2 * j.prioridade + j.nota - Math.min(horasRestantes(j), 100) / 50);
}

export function fila(js: Jogo[]): { titulo: string; score: number; horasRestantes: number }[] {
  return js
    .filter((j) => j.status === "backlog" || j.status === "jogando")
    .map((j) => ({ titulo: j.titulo, score: scoreFila(j), horasRestantes: horasRestantes(j) }))
    .sort((a, b) => b.score - a.score || a.titulo.localeCompare(b.titulo));
}

export interface PlanoItem { titulo: string; horas: number; semanaInicio: number; semanaFim: number }
export interface Plano { horasPorSemana: number; semanasTotais: number; itens: PlanoItem[] }

/** Plano sequencial: joga a fila na ordem do score, N horas por semana. */
export function plano(js: Jogo[], horasPorSemana: number): Plano {
  if (!(horasPorSemana > 0)) throw new Error("horasPorSemana deve ser > 0");
  let acumulado = 0;
  const itens: PlanoItem[] = fila(js).map((f) => {
    const inicio = Math.floor(acumulado / horasPorSemana) + 1;
    acumulado += f.horasRestantes;
    const fim = Math.max(inicio, Math.ceil(acumulado / horasPorSemana));
    return { titulo: f.titulo, horas: f.horasRestantes, semanaInicio: inicio, semanaFim: fim };
  });
  return { horasPorSemana, semanasTotais: Math.ceil(acumulado / horasPorSemana), itens };
}

export interface AvaliacaoBuild {
  personagem: string; classe: string; nivel: number;
  dpsEsperado: number; vidaTotal: number; armaduraTotal: number;
  reducaoDanoPct: number; vidaEfetiva: number;
  conjuntos: { nome: string; pecas: number; bonusDpsPct: number }[];
  slotsOcupados: number;
}

/** DPS esperado = dano·velocidade·(1 + critChance·(critMult−1)), somando armas,
 *  com bônus de conjunto: 2 peças +5%, 3 +10%, 4+ +18% de DPS.
 *  Redução de dano = armadura/(armadura+100); vida efetiva = vida/(1−redução). */
export function avaliarBuild(b: Build): AvaliacaoBuild {
  let dps = 0, vida = b.vidaBase, armadura = 0;
  const pecas = new Map<string, number>();
  for (const it of b.itens) {
    if (it.dano && it.velocidade) {
      const crit = 1 + (it.critChance ?? 0) * ((it.critMult ?? 1) - 1);
      dps += it.dano * it.velocidade * crit;
    }
    vida += it.vida ?? 0;
    armadura += it.armadura ?? 0;
    if (it.conjunto) pecas.set(it.conjunto, (pecas.get(it.conjunto) ?? 0) + 1);
  }
  const conjuntos = [...pecas.entries()]
    .map(([nome, n]) => ({
      nome, pecas: n,
      bonusDpsPct: n >= 4 ? 18 : n === 3 ? 10 : n === 2 ? 5 : 0,
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome));
  const bonus = conjuntos.reduce((s, c) => s + c.bonusDpsPct, 0);
  dps = dps * (1 + bonus / 100);
  const reducao = armadura / (armadura + 100);
  return {
    personagem: b.personagem, classe: b.classe, nivel: b.nivel,
    dpsEsperado: arred1(dps), vidaTotal: vida, armaduraTotal: armadura,
    reducaoDanoPct: arred1(reducao * 100),
    vidaEfetiva: Math.round(vida / (1 - reducao)),
    conjuntos, slotsOcupados: b.itens.length,
  };
}
