import { jogosDemo } from "./demo.ts";
import { horasRestantes } from "./jogos.ts";

// SVG determinístico: horas restantes por jogo da fila (demo).
export function graficoSVG(): string {
  const dados = jogosDemo
    .map((j) => ({ titulo: j.titulo, horas: horasRestantes(j) }))
    .filter((d) => d.horas > 0)
    .sort((a, b) => b.horas - a.horas || a.titulo.localeCompare(b.titulo));
  const max = Math.max(1, ...dados.map((d) => d.horas));
  const cores = ["#c9a227", "#7fb069", "#4d96ff", "#bc6c25", "#9b5de5"];
  const h = 70 + dados.length * 34;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="${h}" viewBox="0 0 720 ${h}">\n`;
  s += `<rect width="720" height="100%" fill="#191410"/>\n`;
  s += `<text x="24" y="34" font-family="Georgia,serif" font-size="20" fill="#e8dcc0">ARA 538 Games Companion — horas restantes por jogo (demo)</text>\n`;
  dados.forEach((d, i) => {
    const y = 56 + i * 34;
    const w = Math.round((d.horas * 380) / max);
    s += `<text x="24" y="${y + 15}" font-family="monospace" font-size="13" fill="#e8dcc0">${d.titulo}</text>\n`;
    s += `<rect x="230" y="${y}" width="${w}" height="20" rx="3" fill="${cores[i % cores.length]}"/>\n`;
    s += `<text x="${238 + w}" y="${y + 15}" font-family="monospace" font-size="13" fill="#e8dcc0">${d.horas}h</text>\n`;
  });
  s += "</svg>\n";
  return s;
}
