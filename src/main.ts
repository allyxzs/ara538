import { readFileSync } from "node:fs";
import { jogosDemo, buildDemo, imprimirResumo, rodarDemo } from "./demo.ts";
import { validarJogos, fila, plano, avaliarBuild } from "./jogos.ts";
import type { Jogo, Build } from "./jogos.ts";
import { graficoSVG } from "./grafico.ts";
import { servir } from "./servidor.ts";

const ajuda = `ARA 538 — Games Companion (backlog e build locais)
Uso:
  ara538 demo                     demonstração determinística offline
  ara538 backlog [arquivo.json]   resumo + fila sugerida
  ara538 plano <h/semana> [arq]   plano sequencial para limpar a fila
  ara538 build [arquivo.json]     avalia DPS, vida efetiva e conjuntos
  ara538 grafico                  gráfico SVG no stdout
  ara538 serve                    inventário em http://127.0.0.1:5380
  ara538 --version | --help`;

function lerJogos(caminho?: string): Jogo[] {
  if (!caminho) return jogosDemo;
  const js = JSON.parse(readFileSync(caminho, "utf8")) as Jogo[];
  validarJogos(js);
  return js;
}

const [cmd, ...args] = process.argv.slice(2);
try {
  switch (cmd) {
    case undefined:
    case "--help":
    case "-h":
      console.log(ajuda);
      break;
    case "--version":
    case "-v":
      console.log("ara538 1.0.0");
      break;
    case "demo":
      rodarDemo();
      break;
    case "backlog": {
      const js = lerJogos(args[0]);
      imprimirResumo(js);
      fila(js).forEach((f, i) =>
        console.log(`  ${i + 1}. ${f.titulo} — score ${f.score.toFixed(2)}, faltam ${f.horasRestantes}h`));
      break;
    }
    case "plano": {
      const h = Number(args[0]);
      if (!(h > 0)) throw new Error("uso: ara538 plano <horas/semana> [arquivo.json]");
      const p = plano(lerJogos(args[1]), h);
      console.log(`${p.semanasTotais} semanas a ${h}h/semana:`);
      for (const it of p.itens)
        console.log(`  semanas ${it.semanaInicio}–${it.semanaFim}: ${it.titulo} (${it.horas}h)`);
      break;
    }
    case "build": {
      const b: Build = args[0] ? JSON.parse(readFileSync(args[0], "utf8")) : buildDemo;
      const a = avaliarBuild(b);
      console.log(`${a.personagem}, ${a.classe} nível ${a.nivel}: DPS ${a.dpsEsperado}, vida ${a.vidaTotal}, armadura ${a.armaduraTotal} (−${a.reducaoDanoPct}%), vida efetiva ${a.vidaEfetiva}`);
      for (const c of a.conjuntos) console.log(`  conjunto ${c.nome}: ${c.pecas} peças → +${c.bonusDpsPct}% DPS`);
      break;
    }
    case "grafico":
      process.stdout.write(graficoSVG());
      break;
    case "serve":
      servir();
      break;
    default:
      throw new Error(`comando desconhecido: ${cmd}\n${ajuda}`);
  }
} catch (e) {
  console.error("erro:", e instanceof Error ? e.message : e);
  process.exit(1);
}
