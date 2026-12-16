# Le o roteiro_pt-BR.md e gera o vozes_elevenlabs.md: um bloco de texto limpo por voz, na ordem do episodio.
# Uso: python3 tools/vozes.py   (a partir da pasta do episodio)
# Formato do roteiro (depois de <!-- INICIO DO ROTEIRO -->):
#   ## TITULO            cena (ninguem fala o titulo)
#   > ...                o que se ve/ouve (ninguem fala)
#   **NOME** _(nota)_: fala
import os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

# nome no roteiro -> (arquivo do ElevenLabs, chave usada na montagem)
VOZES = {
    'NARRADOR': ('1_narrador', 'narr'),
    'ITHAM': ('2_itham', 'itham'),
    'MARANHÃO': ('3_maranhao', 'maranhao'),      # o gato
    'GUSTAVO': ('4_gustavo', 'gustavo'),
    'SEU ZÉ': ('5_seu_ze', 'ze'),
    'JÚLIA': ('6_julia', 'julia'),               # a cabra do Seu Zé (inclui o "MÉÉÉÉ!" da batalha)
    'PAPAGAIO': ('7_papagaio', 'papagaio'),
    'PREFEITO': ('8_prefeito', 'prefeito'),
    'ELEFANTE': ('9_elefante', 'elefante'),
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
    """Divide as falas de uma voz em partes de tamanho parecido, com no maximo MAX_CHARS caracteres cada."""
    total = sum(len(t) + 2 for t in textos)
    n = -(-total // MAX_CHARS)          # numero de partes
    alvo = total / n
    out, cur, c = [], [], 0
    for t in textos:
        if cur and len(out) < n - 1 and c + (len(t) + 2) / 2 > alvo * (len(out) + 1):
            out.append(cur); cur = []
        cur.append(t); c += len(t) + 2
    if cur: out.append(cur)
    return out


CABECALHO = open(os.path.join('tools', 'vozes_cabecalho.md'), encoding='utf-8').read()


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
        titulo = nome.title()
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
