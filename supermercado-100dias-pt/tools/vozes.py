# Le o roteiro_pt-BR.md e gera o vozes_elevenlabs.md: um bloco de texto limpo por voz, na ordem do episodio.
# Uso: python3 tools/vozes.py   (a partir da pasta do episodio)
# Formato do roteiro (depois de <!-- INICIO DO ROTEIRO -->):
#   ## TITULO            cena (os DIAS aparecem na tela)
#   > ...                o que se ve/ouve (ninguem fala)
#   **NOME** _(nota)_: fala
import os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

# nome no roteiro -> (arquivo do ElevenLabs, chave usada na montagem)
VOZES = {
    'NARRADOR': ('1_narrador', 'narr'),
    'ITHAM': ('2_itham', 'itham'),
    'GUSTAVO': ('3_gustavo', 'gustavo'),
    'SEU ZÉ': ('4_seu_ze', 'ze'),
    'RÁDIO': ('5_radio', 'radio'),
    'AGENTE': ('6_agente', 'agente'),
}
MAX_CHARS = 2500   # acima disso o bloco da voz e dividido em partes (limite por geracao em alguns modelos)
FALA = re.compile(r'^\*\*([^*]+)\*\*(?:\s*_\((.*?)\)_)?\s*:\s*(.+)$')


def ler_roteiro(path='roteiro_pt-BR.md'):
    """Devolve a lista de falas na ordem: (cena, nome, nota, texto)."""
    txt = open(path, encoding='utf-8').read()
    if '<!-- INICIO DO ROTEIRO -->' not in txt:
        sys.exit('marcador <!-- INICIO DO ROTEIRO --> nao encontrado')
    cena, falas = '', []
    for ln in txt.split('<!-- INICIO DO ROTEIRO -->', 1)[1].splitlines():
        ln = ln.strip()
        if ln.startswith('## '):
            cena = ln[3:].strip()
        m = FALA.match(ln)
        if m:
            nome = m.group(1).strip()
            if nome not in VOZES:
                sys.exit(f'personagem desconhecido: {nome}')
            falas.append((cena, nome, m.group(2) or '', m.group(3).strip()))
    return falas


def partes(textos):
    """Divide as falas de uma voz em partes de no maximo MAX_CHARS caracteres."""
    out, cur, n = [], [], 0
    for t in textos:
        if cur and n + len(t) + 2 > MAX_CHARS:
            out.append(cur); cur, n = [], 0
        cur.append(t); n += len(t) + 2
    if cur: out.append(cur)
    return out


CABECALHO = '''# Vozes para o ElevenLabs: "Você sobreviveria 100 dias em um supermercado com seu amigo apaixonado por você?"

Arquivo gerado por `python3 tools/vozes.py` a partir do `roteiro_pt-BR.md`. Não edite aqui: mude o roteiro e gere de
novo.

## Como gerar

1. **Um arquivo por voz.** Cole o bloco inteiro de cada personagem no ElevenLabs e baixe o MP3 com o nome indicado. As
   falas já estão na ordem do episódio; a montagem na ordem certa é feita depois, reconhecendo cada frase.
2. O texto não tem nomes, títulos nem notas. **A linha em branco entre as falas vira uma pausa**, que depois é cortada.
3. **Se uma fala sair ruim**, gere só ela de novo e mande como arquivo extra (ex.: `3_gustavo_extra1.mp3`). A
   montagem usa a versão nova.
4. Mande os MP3 aqui no chat. Eles vão para `audio/vozes/`.

## As vozes

| Arquivo | Personagem | Voz sugerida |
|---|---|---|
| `1_narrador.mp3` | Narrador | masculina, séria e cinematográfica, de documentário. A seriedade deixa as piadas mais engraçadas. Pode ser a mesma dos episódios anteriores (Will). |
| `2_itham.mp3` | Itham | masculina jovem, natural, com tom sarcástico e impaciente. Grita bastante: confira se os gritos não estouram. |
| `3_gustavo.mp3` | Gustavo | masculina jovem, mais aguda, melódica e teatral, que estica as vogais ("Aaain", "xuxuuu"). É a voz mais importante da comédia. |
| `4_seu_ze.mp3` | Seu Zé | masculina mais velha, rouca, de comerciante experiente e um pouco rabugento. |
| `5_radio.mp3` | Rádio do governo | qualquer voz neutra e oficial. O chiado de rádio entra depois, na mixagem. |
| `6_agente.mp3` | Agente do resgate | masculina, firme, de policial. Pode ser a mesma voz do rádio. |

**Ajustes no ElevenLabs:**

- Para o Gustavo, use a **estabilidade mais baixa** (mais emoção e variação) e o **estilo mais alto**.
- Para o narrador e o rádio, use a estabilidade mais alta (voz mais constante).
- O Itham e o Seu Zé ficam no meio-termo.

**Cuidados:**

- **Pronúncia de "Itham":** ouça as primeiras falas. Se a voz não falar do jeito que você quer (por exemplo, "Ítan"),
  troque "Itham" por "Ítan" só no texto colado no ElevenLabs. A montagem continua funcionando.
- **Risadas ("Hahahaha"):** se a voz ler as letras em vez de rir, troque por "Rá rá rá rá!". Nos modelos que aceitam
  marcações entre colchetes (como o Eleven v3), também dá para escrever `[laughs]` antes da fala.
- **Sussurros:** "Vocês ouviram isso?", "Deve ser algum infectado tentando entrar", "Só abre por fora... Interessante" e
  "Bob... agora. Late!" são sussurrados. Se o modelo aceitar marcações, ponha `[whispers]` antes delas. Se não aceitar,
  deixe como está: eu abaixo o volume e trato o som depois.
- **Palavras em MAIÚSCULAS** são gritos. Se alguma for soletrada, escreva em minúsculas e deixe só o ponto de
  exclamação.

## Efeitos que o ElevenLabs faz melhor que eu (opcional)

Os latidos do Bob e os gemidos dos infectados ficam muito melhores feitos no gerador de **efeitos sonoros** do
ElevenLabs do que sintetizados. Se puder, gere estes efeitos e mande junto, com estes nomes (texto em inglês, que o
gerador entende melhor):

| Arquivo | Texto para o gerador de efeitos |
|---|---|
| `bob_latido_alegre.mp3` | small dog barking happily, two short barks |
| `bob_latido_alerta.mp3` | medium dog barking loudly and urgently, warning barks |
| `bob_rosnado.mp3` | medium dog growling low, protective |
| `bob_choro.mp3` | dog whimpering softly |
| `zumbis_multidao.mp3` | crowd of zombies groaning outside, muffled through glass |
| `zumbis_batendo.mp3` | zombies banging on wooden boards and glass door, aggressive |

Sem esses arquivos, eu faço os efeitos na mixagem, como nos episódios anteriores.
'''


def main():
    falas = ler_roteiro()
    out = [CABECALHO]
    os.makedirs('textos_elevenlabs', exist_ok=True)   # um .txt por arquivo de voz, para importar no ElevenLabs
    print(f'{len(falas)} falas no roteiro\n')
    tot_w = tot_c = 0
    for nome, (arq, _) in VOZES.items():
        tx = [t for _, n, _, t in falas if n == nome]
        if not tx: continue
        ch = sum(len(t) for t in tx); w = sum(len(t.split()) for t in tx)
        tot_w += w; tot_c += ch
        print(f'{arq:12s} {len(tx):3d} falas  {w:5d} palavras  {ch:6d} caracteres')
        ps = partes(tx)
        titulo = nome.title().replace('Ze', 'Zé').replace('Radio', 'Rádio')
        for k, p in enumerate(ps):
            nome_arq = arq if len(ps) == 1 else f'{arq}_parte{k + 1}'
            suf = '' if len(ps) == 1 else f' (parte {k + 1} de {len(ps)})'
            out.append(f'\n## {titulo}{suf}: `{nome_arq}.mp3`\n')
            if len(ps) > 1 and k == 0:
                out.append(f'O texto desta voz é longo e foi dividido em {len(ps)} partes. Gere cada parte separadamente.\n')
            out.append('```\n' + '\n\n'.join(p) + '\n```\n')
            open(f'textos_elevenlabs/{nome_arq}.txt', 'w', encoding='utf-8').write('\n\n'.join(p) + '\n')
    # estimativa: ~2,6 palavras/s faladas e ~0,35 s de respiro entre as falas
    voz = tot_w / 2.6 + len(falas) * .35
    print(f'\ntotal: {tot_w} palavras, {tot_c} caracteres; voz estimada {voz / 60:.1f} min')
    open('vozes_elevenlabs.md', 'w', encoding='utf-8').write('\n'.join(out))
    print('vozes_elevenlabs.md gerado')


if __name__ == '__main__':
    main()
