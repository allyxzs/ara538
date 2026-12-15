# ARA 538 — Games Companion

![Demo do ARA 538](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 538: grade de inventário de RPG com slot destacado">

**Sua mochila de RPG para a vida real: backlog organizado, plano de horas até zerar a fila e ficha de build com DPS calculado — tudo local.**

O ARA 538 guarda seus jogos num JSON seu (plataforma, gênero, horas estimadas/jogadas, status, nota e prioridade), monta a fila do que jogar a seguir, projeta em quantas semanas você limpa o backlog no seu ritmo e avalia builds de personagem com as contas que importam: DPS esperado com crítico, bônus de conjunto, redução de armadura e vida efetiva.

Sem guias externos, sem preços ao vivo, sem conta em serviço nenhum e sem IA: as estimativas são suas e as contas são determinísticas. Nada sai da sua máquina.

## O que faz

- **Backlog local** (`exemplo/backlog.json`): status `backlog`/`jogando`/`zerado`/`abandonado`, progresso em horas, nota e prioridade 1–5.
- **Estatísticas**: horas jogadas e restantes, % de zerados, nota média dos zerados e jogos por plataforma.
- **Fila sugerida**: score = 2·prioridade + nota − min(horas restantes, 100)/50 — prioridade manda, nota desempata, jogo curto ganha um empurrão.
- **Plano de jornada**: dado seu ritmo em horas/semana, agenda a fila em sequência com semana de início e fim de cada jogo.
- **Avaliação de build** (`exemplo/build.json`): DPS esperado = dano·velocidade·(1 + chance de crítico·(multiplicador−1)), bônus de conjunto (2 peças +5%, 3 +10%, 4+ +18%), redução = armadura/(armadura+100) e vida efetiva.
- **Inventário web**: mochila em grade com slots clicáveis e ficha de personagem em pergaminho, em `127.0.0.1:5380`.

## Exemplo real (demo determinística)

```console
$ ./bin/ara538 demo
ARA 538 Games Companion — demo determinística (dados fictícios locais)
Backlog: 7 jogos (2 zerados, 1 jogando, 3 no backlog, 1 abandonados)
Horas jogadas: 94h · restantes: 130h · zerados: 28.6%
Nota média dos zerados: 8.75
Jogando: Império de Sal — 18/45h (40%)

Fila sugerida (score = 2·prioridade + nota − horas/50):
  1. Império de Sal — score 18.46, faltam 27h
  2. Noite no Farol — score 16.42, faltam 9h
  3. Capitães do Vácuo — score 15.70, faltam 80h
  4. Jardim Mecânico — score 13.92, faltam 14h

Plano a 6h/semana: 22 semanas para limpar a fila
  semanas 1–5: Império de Sal (27h)
  semanas 5–6: Noite no Farol (9h)
  semanas 7–20: Capitães do Vácuo (80h)
  semanas 20–22: Jardim Mecânico (14h)

Build: Sera, Caçadora nível 42 (6 itens)
  conjunto Aurora: 4 peças → +18% de DPS
  DPS esperado: 237.9 · vida 1270 · armadura 170 (redução 63%) · vida efetiva 3429
```

![Print do inventário](assets/print.png)

![Gráfico de horas restantes por jogo](assets/grafico.svg)

O gráfico acima é gerado pelo próprio código (`./bin/ara538 grafico`), byte a byte determinístico.

## Como rodar

Requer Node 22+ (TypeScript com type stripping nativo, zero dependências, sem build).

```bash
./bin/ara538 demo                             # demonstração offline
./bin/ara538 backlog exemplo/backlog.json     # resumo + fila sugerida
./bin/ara538 plano 6 exemplo/backlog.json     # plano a 6h/semana
./bin/ara538 build exemplo/build.json         # DPS, vida efetiva, conjuntos
./bin/ara538 grafico > assets/grafico.svg     # regenera o gráfico
./bin/ara538 serve                            # inventário web local
./bin/ara538 --help
```

## Interface web e API JSON

`./bin/ara538 serve` sobe o inventário em <http://127.0.0.1:5380> (só localhost): grade de slots dos jogos com detalhe ao clicar, ficha da build e o guia de jornada que monta o plano na hora.

| Rota | Método | Resposta |
| --- | --- | --- |
| `/` | GET | inventário RPG (HTML/CSS/JS inline, sem CDN) |
| `/api/health` | GET | `{"ok":true,"agente":"ara538","porta":5380}` |
| `/api/backlog` | GET | jogos, estatísticas, fila e avaliação da build |
| `/api/plano` | POST `{"horasPorSemana":6}` | semanas totais e agenda por jogo |

## Testes

```bash
make test    # node --test tests/*.test.ts (núcleo, plano, build, servidor)
make check   # testes + gráfico byte a byte + demo
make assets  # regenera print.png/demo.gif (Python + PIL)
```

## Privacidade

Local e privado por desenho: sem nuvem, sem CDN, sem telemetria, sem chamadas de rede. O servidor escuta só em `127.0.0.1:5380` e backlog/build são arquivos JSON na sua máquina.

## Licença

MIT — veja [LICENSE](LICENSE). Copyright (c) 2026 allyxzs.
