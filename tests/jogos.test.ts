import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { estatisticas, fila, plano, avaliarBuild, validarJogos, horasRestantes } from "../src/jogos.ts";
import { jogosDemo, buildDemo } from "../src/demo.ts";

test("estatísticas da demo", () => {
  const e = estatisticas(jogosDemo);
  assert.equal(e.total, 7);
  assert.equal(e.zerados, 2);
  assert.equal(e.horasJogadas, 94);
  assert.equal(e.horasRestantes, 130); // 27+9+14+80
  assert.equal(e.pctZerados, 28.6);
  assert.equal(e.notaMediaZerados, 8.75);
  assert.equal(e.porPlataforma["PC"], 4);
});

test("fila por score determinística", () => {
  const f = fila(jogosDemo);
  assert.deepEqual(f.map((x) => x.titulo),
    ["Império de Sal", "Noite no Farol", "Capitães do Vácuo", "Jardim Mecânico"]);
  assert.equal(f[0].score, 18.46); // 2*5 + 9 - 27/50
});

test("plano a 6h/semana fecha em 22 semanas", () => {
  const p = plano(jogosDemo, 6);
  assert.equal(p.semanasTotais, 22); // ceil(130/6)
  assert.deepEqual(p.itens.map((i) => [i.semanaInicio, i.semanaFim]),
    [[1, 5], [5, 6], [7, 20], [20, 22]]);
  assert.throws(() => plano(jogosDemo, 0));
});

test("build: DPS com crítico e conjunto, vida efetiva", () => {
  const a = avaliarBuild(buildDemo);
  // 120*1.4*(1+0.25*0.8)=201.6; conjunto Aurora 4 peças +18% → 237.9
  assert.equal(a.dpsEsperado, 237.9);
  assert.equal(a.vidaTotal, 1270);
  assert.equal(a.armaduraTotal, 170);
  assert.equal(a.reducaoDanoPct, 63); // 170/270
  assert.equal(a.vidaEfetiva, 3429); // 1270 / (100/270)
  assert.deepEqual(a.conjuntos, [{ nome: "Aurora", pecas: 4, bonusDpsPct: 18 }]);
});

test("validação e exemplos conferem com a demo", () => {
  assert.throws(() => validarJogos([{ ...jogosDemo[0], nota: 11 }]));
  assert.equal(horasRestantes(jogosDemo[0]), 0); // zerado
  const backlog = JSON.parse(readFileSync("exemplo/backlog.json", "utf8"));
  assert.deepEqual(backlog, jogosDemo);
  const build = JSON.parse(readFileSync("exemplo/build.json", "utf8"));
  assert.deepEqual(build, buildDemo);
});
