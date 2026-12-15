import { createServer } from "node:http";
import type { Server } from "node:http";
import { paginaHTML } from "./pagina.ts";
import { jogosDemo, buildDemo } from "./demo.ts";
import { estatisticas, fila, plano, avaliarBuild } from "./jogos.ts";

function json(res: import("node:http").ServerResponse, status: number, v: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(v));
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    const url = req.url ?? "/";
    if (url === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(paginaHTML);
    } else if (url === "/api/health") {
      json(res, 200, { ok: true, agente: "ara538", porta: 5380 });
    } else if (url === "/api/backlog") {
      json(res, 200, {
        jogos: jogosDemo,
        estatisticas: estatisticas(jogosDemo),
        fila: fila(jogosDemo),
        build: avaliarBuild(buildDemo),
      });
    } else if (url === "/api/plano" && req.method === "POST") {
      let corpo = "";
      req.on("data", (c) => (corpo += c));
      req.on("end", () => {
        try {
          const { horasPorSemana } = JSON.parse(corpo);
          if (!(horasPorSemana > 0) || horasPorSemana > 168) throw new Error("horas inválidas");
          json(res, 200, plano(jogosDemo, horasPorSemana));
        } catch {
          json(res, 400, { erro: "horasPorSemana inválidas" });
        }
      });
    } else {
      json(res, 404, { erro: "rota não encontrada" });
    }
  });
}

export function servir(): void {
  criarServidor().listen(5380, "127.0.0.1", () =>
    console.log("ARA 538 Games Companion em http://127.0.0.1:5380 (só localhost, Ctrl+C para sair)"));
}
