import { test } from "node:test";
import assert from "node:assert/strict";
import { criarServidor } from "../src/servidor.ts";
import { graficoSVG } from "../src/grafico.ts";
import { readFileSync, existsSync } from "node:fs";

test("servidor: health, backlog, plano e UI", async () => {
  const srv = criarServidor();
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  const porta = (srv.address() as { port: number }).port;
  try {
    const h = await (await fetch(`http://127.0.0.1:${porta}/api/health`)).json();
    assert.equal(h.ok, true);
    assert.equal(h.agente, "ara538");

    const b = await (await fetch(`http://127.0.0.1:${porta}/api/backlog`)).json();
    assert.equal(b.estatisticas.horasRestantes, 130);
    assert.equal(b.build.dpsEsperado, 237.9);

    const p = await (await fetch(`http://127.0.0.1:${porta}/api/plano`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ horasPorSemana: 6 }),
    })).json();
    assert.equal(p.semanasTotais, 22);

    const ruim = await fetch(`http://127.0.0.1:${porta}/api/plano`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ horasPorSemana: -1 }),
    });
    assert.equal(ruim.status, 400);

    const ui = await (await fetch(`http://127.0.0.1:${porta}/`)).text();
    assert.match(ui, /Mochila/);
    assert.match(ui, /Ficha do personagem/);
  } finally {
    srv.close();
  }
});

test("gráfico determinístico e igual ao asset", () => {
  const a = graficoSVG();
  assert.equal(a, graficoSVG());
  assert.match(a, /horas restantes por jogo/);
  if (existsSync("assets/grafico.svg"))
    assert.equal(readFileSync("assets/grafico.svg", "utf8"), a);
});
