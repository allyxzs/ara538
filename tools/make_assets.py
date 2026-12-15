#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) — inventário RPG do ARA 538."""
from PIL import Image, ImageDraw, ImageFont
import os

ROOT = os.path.join(os.path.dirname(__file__), "..")
W, H = 820, 460

def fonte(tam, bold=False):
    nomes = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for n in nomes:
        if os.path.exists(n):
            return ImageFont.truetype(n, tam)
    return ImageFont.load_default()

JOGOS = [
    ("Vale das\nCinzas", "60h", True), ("Kart de\nPapelão", "12h", True),
    ("Império\nde Sal", "18h", False), ("Noite no\nFarol", "0h", False),
    ("Jardim\nMecânico", "0h", False), ("Capitães\ndo Vácuo", "0h", False),
    ("Fazenda\nLunar", "4h", True), ("", "", False),
]

def quadro(i):
    img = Image.new("RGB", (W, H), (20, 16, 12))
    d = ImageDraw.Draw(img)
    d.text((30, 20), "Games Companion", font=fonte(32, True), fill=(201, 162, 39))
    d.text((30, 60), "ARA 538 · mochila, backlog e ficha de build — local", font=fonte(15), fill=(184, 168, 136))
    # mochila em grade
    d.rounded_rectangle([30, 92, 500, 392], 10, fill=(36, 27, 18), outline=(107, 83, 32), width=3)
    d.text((46, 104), "MOCHILA — SEUS JOGOS", font=fonte(13, True), fill=(201, 162, 39))
    sel = i % 6
    for j, (nome, qtd, apagado) in enumerate(JOGOS):
        x = 46 + (j % 4) * 112
        y = 132 + (j // 4) * 124
        borda = (255, 215, 94) if j == sel else (87, 69, 30)
        d.rounded_rectangle([x, y, x + 104, y + 112], 6, fill=(25, 20, 16), outline=borda, width=3 if j == sel else 2)
        if nome:
            cor = (120, 108, 84) if apagado else (232, 220, 192)
            d.ellipse([x + 37, y + 10, x + 67, y + 40], fill=(107, 83, 32))
            d.polygon([(x+52,y+16),(x+58,y+25),(x+52,y+34),(x+46,y+25)], fill=(255, 233, 168))
            for n, linha in enumerate(nome.split("\n")):
                d.text((x + 52, y + 52 + n * 17), linha, font=fonte(13), fill=cor, anchor="ma")
            d.text((x + 96, y + 92), qtd, font=fonte(13, True), fill=(201, 162, 39), anchor="ra")
    # ficha de personagem
    d.rounded_rectangle([524, 92, 790, 392], 6, fill=(239, 227, 194))
    d.text((657, 108), "Sera", font=fonte(24, True), fill=(58, 44, 20), anchor="ma")
    d.text((657, 140), "Caçadora · nível 42", font=fonte(14), fill=(90, 70, 40), anchor="ma")
    d.text((544, 172), "Vida 1270", font=fonte(13), fill=(58, 44, 20))
    d.rounded_rectangle([544, 192, 770, 206], 6, fill=(203, 185, 141))
    d.rounded_rectangle([544, 192, 770, 206], 6, fill=(122, 31, 31))
    d.text((544, 216), "DPS esperado 237.9", font=fonte(13), fill=(58, 44, 20))
    d.rounded_rectangle([544, 236, 770, 250], 6, fill=(203, 185, 141))
    largura = 544 + int(226 * min(1, (i + 1) / 12))
    d.rounded_rectangle([544, 236, max(largura, 558), 250], 6, fill=(77, 107, 47))
    linhas = [("Armadura", "170 (−63%)"), ("Vida efetiva", "3429"),
              ("Conj. Aurora", "4 peças +18%"), ("Itens equipados", "6")]
    for n, (k, v) in enumerate(linhas):
        y = 268 + n * 28
        d.text((544, y), k, font=fonte(14), fill=(58, 44, 20))
        d.text((770, y), v, font=fonte(14, True), fill=(58, 44, 20), anchor="ra")
        for x in range(544, 770, 8):
            d.point((x, y + 21), fill=(138, 116, 74))
    d.text((30, 408), "7 jogos · 130h restantes · plano a 6h/semana: 22 semanas", font=fonte(16), fill=(232, 220, 192))
    d.text((30, 434), "127.0.0.1:5380 · TypeScript só stdlib · nada sai da máquina", font=fonte(13), fill=(160, 140, 102))
    return img

if __name__ == "__main__":
    os.makedirs(os.path.join(ROOT, "assets"), exist_ok=True)
    quadro(5).save(os.path.join(ROOT, "assets", "print.png"))
    quadros = [quadro(i) for i in range(12)]
    quadros[0].save(os.path.join(ROOT, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=150, loop=0)
    print("assets/print.png e assets/demo.gif gerados (820x460, 12 quadros)")
