# Instruções para o Claude: projetos de animação do Cibito

Leia este arquivo antes de começar. Cada pasta é um vídeo; o mais completo e atual é `clones-das-sombras/`.
Antes de mexer num projeto, leia o `LEIA-ME.md` dele: ali estão como tudo funciona, os erros já
corrigidos e os comandos para refazer cada etapa.

## Como trabalhar comigo
- Fale sempre em **português**, de forma direta e curta.
- Salve tudo no GitHub (commit + push) ao fim de cada etapa. Não abra pull request sem eu pedir.
- Mostre o resultado: mande quadros, prévias e o vídeo pelo chat, não só a descrição.
- Antes de entregar, **revise o vídeo** (quadro a quadro nas cenas novas) e conte o que conferiu.

## Padrão dos vídeos
- **2K (2560×1440), 60 fps**, 16:9, H.264 + AAC, áudio em −14 LUFS.
- Estilo **desenho/cartoon** (não realista). Cenários 3D em estilo desenho, personagens 2D do rig.
- Siga a narração: cortes, efeitos e textos presos às palavras (`roteiro.js`).
- Entrega: o filme em **partes de até ~90 MB** (limite de 100 MB do GitHub e 500 MiB do envio no chat),
  cortadas nos quadros-chave (`exportar.sh`). O arquivo inteiro passa de 500 MiB e não vai pelo chat;
  para juntar sem perder qualidade: `./juntar.sh` ou, no celular (Termux),
  `ffmpeg -f concat -safe 0 -i lista.txt -c copy filme-completo.mp4`.

## Personagem: Cibito
- **Preserve o design**: capuz marrom com orelhas e focinho de porquinho, topete, cachos, roupa preta.
- O rig é o `rigpack.js` (esqueleto 3D projetado); poses em `cenas.js` (`ACT`), animação em `anim.js` (`MOT`).
- Animação corporal: pés plantados ao andar, respiração, peso, giros suaves; nada de pose congelada nem salto.

## Erros que já aconteceram (não repetir)
- **Pisca-pisca nas roupas**: a ordem das partes do corpo e o lado do sombreado não podem trocar a cada
  quadro. Isso já está resolvido no `rigpack.js` e no `anim.js` (ordem com memória, sombreado suave).
  Não volte a ordenar por profundidade pura.
- **Pulso do fundo**: H.264 com quadro-chave a cada 10 s, `ipratio=1.15:pbratio=1.1:aq-mode=3`, CRF 17,
  quadros intermediários em JPEG 100 (`fazer_trechos.sh`, `render.js`).
- **Deitar na cama**: pivô no quadril, atravessado e de lado para a câmera (`FLOP` em `main3.js`);
  nunca girar o corpo duro em volta dos pés.
- **Textos**: nunca vazar de balões/painéis nem cobrir rostos; medir a largura real do texto.

## Capas (thumbnails do YouTube)
- 1280×720, texto **curto** (3–5 palavras) que complemente o título, sem cobrir o rosto.
- Imagem **coerente com o texto e com o vídeo** (ex.: "vida real" → cenário do dia a dia).
- Feitas com o próprio motor do filme: exemplos em `clones-das-sombras/capa/`.
- **Não use personagens, logos ou símbolos de outras obras** (Naruto etc.): só referência de estilo.
