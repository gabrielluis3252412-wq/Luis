# E se você pudesse voar na vida real, igual ao Goku ou Superman? — Short animado

Short vertical **1440 × 2560 (2K), 9:16, 60 fps, ~90 s, H.264 + AAC (−14 LUFS)**. O cientista é o **Cibito** (capuz
marrom com orelhas e focinho de porquinho, topete, cachos, roupa preta) de **jaleco e óculos de proteção**, em
**cenários 3D desenhados ao vivo** (WebGL2, estilo desenho), tudo gerado por código. Personagens de outras obras
(Goku, Superman) **não aparecem**: só são citados na narração.

- **Vídeo:** `voar-na-vida-real.mp4` (ver "Conferido" no fim).
- **Narração:** gravação da ElevenLabs (voz "Will – Deep, Smooth and Affectionate", eleven v4) enviada pelo dono do
  canal: `audio/narracao-elevenlabs.mp3` (95 s). Para caber no limite de 1:30 do pedido, a voz foi **acelerada 8%
  com o rubberband R3** (motor "fine", tom preservado: `audio/narracao-1.08.wav`) e as pausas entre frases ficaram as
  naturais da gravação, limitadas a 0,1–0,25 s. Resultado: **89,7 s**, as 234 palavras casadas com o texto.
- `PESQUISA.md`: os perigos reais (temperatura −6,5 °C/km, pressão e hipóxia, subida rápida, ventos e corrente de
  jato, desorientação nas nuvens, tempestades) com as fontes (NASA, FAA, NOAA). Os equipamentos (roupa térmica,
  sistema de oxigênio, visor inteligente) são **invenções da história** e aparecem com a etiqueta
  "INVENÇÃO DA HISTÓRIA"; os dados da pesquisa aparecem como "DADO REAL".

## Planos (presos à narração)
| Trecho | O que acontece |
|---|---|
| Gancho | flash-forward: ele voando entre nuvens com o título "VOAR NA VIDA REAL?" · voo rasante sobre a cidade com linhas de velocidade e "?" |
| Laboratório | plano geral do laboratório futurista (reator com núcleo de energia, anéis, telas holográficas, tubos, bancadas) · ele no console, energia do reator subindo a 100%, luz vermelha piscando |
| BOOOOM! | clarão violeta, onda de choque, faíscas, fitas de energia, câmera tremendo |
| Ganha o poder | a energia toma o laboratório, ele levita sem querer (olhos arregalados) · a câmera corre até o rosto e gira em volta enquanto ele sobe até o teto |
| Casa da mãe | decola do telhado do laboratório (balão com a casa da mãe) · voo sobre a cidade: prédios, ruas, carros e pessoas pequenos lá embaixo |
| O frio | subindo entre as nuvens: painel de altitude e temperatura (1.000 m → 6.000 m, +8,5 → −24 °C), gelo na roupa, céu azulando · close tremendo de frio ("BRRR!") |
| −6,5 °C a cada 1.000 m | infográfico: coluna de 0 a 8.000 m com a temperatura de cada km, marcador subindo; ele subindo ao lado |
| Roupa térmica | volta ao laboratório e pousa · bancada com planta holográfica e solda · revela a roupa térmica (faixas luminosas) |
| Ar rarefeito | sobe mais (até 8.000 m) · "!" · amostras de ar: nível do mar × 8.000 m (~35% do oxigênio por respiração), visão escurecendo e embaçando, "HIPÓXIA" |
| Oxigênio | bancada (planta do capacete e do cilindro) · capacete transparente, gola e cilindro nas costas |
| Ventos | voa de novo; rajadas jogam o corpo (giro e tremor), mini-mapa com a rota planejada × a rota real, "VENTO: até 180 km/h" |
| Visor | bancada (planta do visor) · close no capacete: ALTITUDE, VELOCIDADE e DIREÇÃO (bússola) aparecem quando são ditas |
| Viagem | decola do laboratório e cruza o vale (plantações, rios, montanhas, cidades ao longe), "CASA DA MÃE: 86 km" |
| Tempestade | cumulonimbos escuros (torres com bigorna), chuva, raios e trovões; ele passa pelo corredor entre as torres desviando |
| Chegada | sai da tempestade, desce sobre os campos até a casa ("CHEGOU ✓") · pousa no quintal (grama, flores, cerca) · a mãe na janela, surpresa · "MÃE! OLHA O QUE EU CONSIGO FAZER!" de braços abertos, e a câmera recua girando em volta dele até mostrar a casa com a mãe na janela |
| Final | ele olhando para a câmera no céu azul, a pergunta em destaque, ícones (praia, montanha, outro país, espaço?) e "COMENTA AÍ!" |

## Como funciona
- **Motor** (`motor.js`, `gl3d.js`, `rigpack.js`, `anim.js`, `props.js`, `fogo.js`, `tinta.js`): o mesmo do Short das
  respirações. Novidades neste projeto:
  - `rigpack.js`: **voo deitado** (`pitch`: o corpo inteiro gira em volta do quadril e a cabeça levanta para olhar
    adiante; `roll`: inclina nas curvas e na turbulência), **jaleco** com aba e bolso, **óculos de proteção** (na
    testa ou sobre os olhos), **traje térmico** com faixas luminosas, **capacete** transparente com gola,
    **cilindro de oxigênio** com mangueira, **visor** com dados e **gelo** (cristais) na roupa.
  - `gl3d.js`: materiais de **chão de cidade** (ruas, faixas, calçadas), **fachada** (janelas em grade) e **terreno
    visto do alto** (plantações em retalhos, mata, rios, rocha e neve).
- **Cenários** (`cenas.js`): laboratório, cidade (quarteirões, ~2.400 prédios, 520 carros e 420 pessoas animados, o
  prédio do laboratório com cúpula e antena), céu em altitude (camadas de nuvens que repetem também na vertical),
  vale e tempestade, casa da mãe com quintal e vizinhança.
- **Planos** (`planos.js`): cada plano preso às palavras (`T(frase,'palavra')`). Nos planos aéreos a câmera enxerga
  até 3–8 km (o padrão era 600 m e cortava os raios e o terreno).
- **Transições** (`motor.js`, `trans`): chicotes laterais/verticais com desfoque de movimento; a escala é calculada
  para o quadro deslocado e girado **sempre cobrir a tela** (antes apareciam faixas pretas nas bordas).
- **Nuvens sem engolir a câmera** (`cenas.js`, `sky` e `vale`): toda nuvem que cairia perto da câmera é empurrada
  para fora de uma "bolha" em volta dela (antes a câmera atravessava nuvens e a tela escurecia).
- **Sombra da casa**: o mapa de sombra do plano da janela usa um recorte pequeno em volta da janela (`shc`/`shr`),
  para a sombra do beiral sair lisa, sem serrilhado.
- **Áudio** (`audio.py`): trilha original sintetizada (mistério no laboratório, explosão, tema do voo, frio, oficinas,
  tensão, viagem épica, tempestade, chegada triunfal, final com piano) e efeitos presos às palavras (zumbido do
  reator, alarme, BOOOOM, energia, decolagens, vento crescente com a altitude, gelo, solda, vedação do capacete,
  bipes do visor, trovões, chuva, pouso). A voz tem prioridade (efeitos ≥ 8 dB e música ≥ 10 dB abaixo durante a
  fala; nas pausas, nada passa do volume médio da narração).

## Como refazer
```
python3 alinhar.py audio/narracao-1.08.wav /pasta/modelos   # (PMAX=.25) tempos das palavras -> roteiro.js
python3 audio.py                         # trilha, efeitos e mixagem -> audio/mix_final.wav (-14 LUFS)
node build.js                            # monta story.html
node pvt.js 12.5 40 75                   # prévia de quadros -> pvt.jpg (--hd = 2K)
node render.js 3                         # quadros 1440x2560 em frames/
python3 verificar.py && python3 blocos.py   # flashes/saltos e retângulos pretos
./exportar.sh                            # MP4 final
```
A voz acelerada (motor R3 do rubberband, `apt install rubberband-cli`):
```
ffmpeg -i audio/narracao-elevenlabs.mp3 -ac 1 -ar 48000 -c:a pcm_f32le /tmp/orig.wav
rubberband -3 -T 1.08 /tmp/orig.wav /tmp/voz-r3.wav
python3 remontar.py /tmp/voz-r3.wav      # mesmos cortes e pausas: tempos das palavras e video nao mudam
python3 audio.py && SOAUDIO=1 ./exportar.sh   # so troca o audio do MP4
```
**Voz robótica (corrigido):** a primeira versão acelerava com o filtro `rubberband` do ffmpeg 6.1, que só tem o motor
antigo (R2, vocoder de fase); com `transients=smooth` ele borra a fase e a voz fica metálica/robótica. Medido contra
a gravação original: harmonicidade (HNR) 11,1 dB no original, 8,9 dB no R2 e 11,3 dB no R3; distância espectral média
3,5 dB no R2 e 2,1 dB no R3 (PSOLA do Praat 2,2 dB, WSOLA saía do tempo). O `remontar.py` acha de onde cada frase
da narração foi copiada (correlação normalizada > 0,98) e copia os mesmos trechos da voz nova, com o atraso dela
acertado frase a frase (±9 ms): as palavras ficam no mesmo lugar (0 ms de diferença), sem refazer o render.

## Conferido
- **Arquivo final** `voar-na-vida-real.mp4`: 1440 × 2560, 60 fps, H.264 High, AAC 48 kHz, **89,7 s**, 5.382 quadros,
  92,4 MB (cabe num arquivo só, abaixo do limite de 100 MB do GitHub). Decodificação completa sem erro; áudio
  em **−14,1 LUFS** (LRA 3,8 LU).
- `verificar.py`: nenhum quadro faltando; os únicos clarões são o alarme e a explosão do reator (7,7–9 s) e os
  dois raios da tempestade (69 s e 71,4 s), que acendem num quadro e apagam devagar. `blocos.py`: nenhum bloco escuro.
- Revisão quadro a quadro (folhas de 24 em 24 quadros do filme inteiro e closes em 2K das cenas novas). Na revisão
  foram corrigidos:
  - faixas pretas nas bordas durante os chicotes → escala que sempre cobre a tela;
  - cabeça cortada no gancho do laboratório, "BOOOOM!" encostando nas bordas, personagem saindo do quadro ao levitar,
    personagem minúsculo na decolagem → câmeras e tamanhos refeitos;
  - câmera atravessando nuvens (tela escura em 22,7 s e 29 s) → bolha sem nuvens em volta da câmera;
  - planta holográfica cobrindo o rosto nas bancadas; "VUUUSH!" e legenda sobre o capacete; painel DIREÇÃO no queixo;
    nuvem gigante na frente da viagem → reenquadrados;
  - no "MÃE!" a câmera recuava para dentro da parede → agora gira em volta dele e mostra a mãe na janela; a sombra
    da mãe (elipse na parede) e o serrilhado da sombra do beiral foram tirados.
