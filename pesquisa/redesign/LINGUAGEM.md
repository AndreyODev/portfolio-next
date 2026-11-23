# Linguagem visual: DreyODev (redesign "Monumental + laranja")

Referência aprovada: hero da home em 2026-11-18 (`pesquisa/redesign/maquetes/01-hero.html` e `01-hero-mobile.html`). O Andrey pediu "DREYODEV grande igual fizemos na pousada" (abertura ALGODÃO da pousada-algodao) e escolheu preto e branco com laranja depois de recusar vinho, carvão, marinho, claro, tijolo e verde-garrafa.

## Tokens

- `preto` #0c0c0c: o chão de todas as seções. Use `#161616` como segundo tom para separar faixas vizinhas.
- `branco` #f4f4f1: nome, títulos e texto. Para texto secundário use branco a 72%, nunca cinza solto.
- `laranja` #ff7a1a: a única cor. Vai na caligrafia, no destaque de uma expressão por bloco, no botão principal, nos fios e nos arcos.
- `laranja-tinta` #170900: texto sobre o botão laranja.
- Fotos e telas em **cor natural**. A versão em P&B foi recusada porque passava sensação de luto.

## Fontes

- **Gilda Display 400** (didone): nome monumental e títulos de seção, em caixa alta ou mista, sempre em peso único (a hierarquia vem do tamanho).
- **Jost 300/400/500**: texto, navegação, rótulos e botões. Rótulos e apoio vão em caixa alta espaçada (0.22 a 0.62em).
- **Allura**: uma palavra ou expressão manuscrita em laranja por seção, por cima do título, como o "da praia". No celular, só se não cobrir rosto ou texto.

## Gestos recorrentes

1. **Nome monumental com oclusão**: DREYODEV a 372px no quadro de 1920 (19.4vw), sangrando nas duas bordas. O topo da cabeça do Andrey (recorte `trabalhando-hero-pessoa.webp`) cobre a base do "O" (no celular, de "RE"), como o telhado no ALGODÃO. Só na abertura.
2. **Rótulo com fios**: um texto curto em caixa alta espaçada, laranja, entre dois fios finos. Fica acima de um título monumental e faz parte do conjunto (não é um sobretítulo solto).
3. **Caligrafia laranja** sobreposta ao título, inclinada -4°.
4. **Arcos finos laranja**: círculos de 1.5px a 45% de opacidade, cortados. São ambiente, nunca contêm conteúdo.
5. **Círculo com seta**: o "Ver as entregas" e as chamadas de rolagem.
6. **Borda curva**: a transição entre faixas é um arco largo.

## Composição

- Grade de desktop com margem de 160px (conteúdo) e 360px (navegação centralizada), em 1920.
- O hero do celular empilha: nome em largura total, foto com a cabeça cobrindo a base do nome, apoio e o botão do WhatsApp em largura total.

## Mídia

- `trabalhando-hero.webp` (maquete: `trab-cor.jpg`): foto de trabalho em cor natural (contraste 1.08, saturação 0.92), com o fundo (cortinas e monitor) escurecido em gradiente do topo até 55% da altura, atrás do nome. O Andrey fica na luz.
- `trabalhando-hero-pessoa.webp` (maquete: `trab-cor-pessoa.png`): recorte da mesma foto (isnet limitado pela máscara humana do u2net, com o nariz preservado), alinhado pixel a pixel à foto.
- Telas reais dos sites entregues, em cor. No hover ganham a moldura laranja.

## Motion (para a implementação)

- Na abertura, as letras sobem uma a uma, a caligrafia se desenha e o apoio sobe em linhas, como na pousada, em versão curta (cerca de 1,5s).
- Com `prefers-reduced-motion`, tudo aparece pronto e parado.

## Não fazer

- Vinho/bordô, carvão quente, marinho, papel claro, tijolo, verde-garrafa: todos recusados.
- Big Shoulders, Bricolage e Bodoni recusadas. O design "Seleção de Personagem" (amarelo/azul) foi substituído por este (histórico em `pesquisa/design/LINGUAGEM.md`).
- Mais de uma cor de destaque, gradiente em texto, cinza solto.
- Página inteira em preto com fotos em P&B: passou sensação de luto. O laranja precisa ocupar pelo menos uma faixa inteira (o Contato).
- Caligrafia sobre o rosto do Andrey.

## Implementação (2026-11-19)

A home foi implementada a partir de `pesquisa/handoff-home/`. Em 1920 cada seção fica a no máximo 1px da referência. O que mudou ou foi decidido na implementação:

- **Escala do hero:** o palco de 1920×1080 escala pela largura; a altura só reduz a escala quando a tela é baixa demais (`--u = min(100cqw/1920, (100cqh + 180px)/1080, 1px)`), e o palco perde até 180px de ar no topo. Assim, num 1920×950 (navegador comum) o nome continua sangrando e a cabeça continua sobre o "O". O PROMPT pedia `min(19.4vw, 34.4svh)`, que nessa tela encolheria o nome e deixaria faixas pretas nas laterais.
- **Faixa do DropaAI:** na maquete o resumo invadia o status e o "Ver o código". A coluna do texto agora termina antes deles; com o resumo atual, a quebra de linha muda ("…Free Fire: / recrutamento, equipes e conexão entre jogadores.") e a faixa fica com os mesmos 180px. Nome longo quebra dentro da coluna de 900px.
- **Hover da 1ª linha:** a referência mostra a moldura laranja fixa; na página ela aparece com o mouse ou o foco.
- **Mínimos de leitura:** abaixo de 1920 as medidas escalam junto, mas texto e botões têm piso (ex.: apoio do hero ≥ 12px, texto ≥ 17px), o que muda quebras de linha só em telas pequenas (1024px).
- **Allura** só é carregada na home (`src/lib/fonts.ts`), para a 404 não pré-carregar uma fonte que não usa.

## Projetos: "Código em evolução" (2026-11-20, substituída pelo Acervo)

Pedido do Andrey: mostrar os repositórios do GitHub que não estão no ar (faculdade, estudos, projetos pessoais) sem parecer trabalho inferior e sem mexer nas Entregas. Proposta aprovada com a maquete `pesquisa/redesign/maquetes/05-projetos.html`.

- **Ideia:** as Entregas provam com a tela ("Sites no ar"); os Projetos provam com o código ("Código em evolução"). Mesmo peso, prova diferente. O título repete o gesto das outras seções (rótulo com fios, Gilda e caligrafia).
- **Curadoria em três níveis:** séries (o mesmo projeto refeito, com a linha laranja ligando as versões), seleção (sumário com fio-guia, 6 abertos e o resto em "Ver mais") e cadernos de estudo (só os nomes). O resto do GitHub fica no link "Todos os repositórios".
- **Sem datas:** 14 repositórios foram criados entre 3 e 5 de setembro de 2026, enviados de uma vez; a data de criação não diz quando o projeto foi feito. A evolução aparece nas séries, não numa linha do tempo.
- **Só fatos:** cada texto saiu do README ou da árvore de arquivos do repositório. O README do `cine-movie` mostra selos de build, cobertura de 89% e CI/CD que o repositório não tem (sem testes nem workflows); essas afirmações não entram. Repositórios sem README ficam de fora até o Andrey descrever.
- **Posição:** entre a Stack e o Contato, no preto-2. O fundo alterna sem mexer nas outras faixas (a elipse do Contato passou de preto para preto-2) e "Código em evolução" leva a "Próxima fase: o seu site."
- **DropaAI** saiu das Entregas (não está publicado; o README diz "estrutura inicial") e entrou na seleção dos Projetos com o status "Em construção". As Entregas ficaram só com sites no ar; a faixa tipográfica continua no código.
- **Implementação:** a caligrafia se posiciona pelo título (`position: relative` no `h2`), como na maquete. Nome longo na seleção quebra e o fio-guia some (`minmax(0, 1fr)`), para não sobrar um tracinho.
- **`overflow: clip` na seção:** com `overflow: hidden`, a seção vira contêiner de rolagem e as animações `view()` medem a seção, que não rola, e ficam paradas. Conferido no Chromium: com `hidden` a linha do tempo fica fixa (ex.: 72,99%) em qualquer rolagem; com `clip` ela acompanha a página. Entregas, Sobre e Stack usavam `hidden` e as entradas delas nunca tocaram; passaram para `clip` no mesmo dia. As capturas com movimento reduzido ficaram idênticas pixel a pixel (1920, 1440 e 390) e, com movimento, as linhas sobem e o retrato se revela conforme a rolagem.

## Acervo (2026-11-23)

O Andrey recusou o "Código em evolução" ("sem vida, convencional, não desperta curiosidade") e pediu uma vitrine com capturas reais, modal e filtros, feita em etapas: inventário dos 65 repositórios, aprovação (51 aprovados pelo critério "tem código escrito por ele"), execução de cada projeto com 177 capturas reais (`pesquisa/acervo/`, fora do git) e só então o visual. Maquete aprovada: `pesquisa/redesign/maquetes/06-acervo.html`.

- **Ideia:** "Acervo, desde 2024". A trajetória real pela data do primeiro commit (a data de criação do repositório não serve; a do primeiro commit, sim). Anos vazados fixos na lateral, mosaico de capturas em formatos diferentes, botão "Do começo" para ler a evolução desde o primeiro site.
- **Variedade sem grade:** formatos destaque, média, compacta e retrato; as linhas se montam sozinhas para preencher 12 colunas. Um projeto sozinho na linha fica com imagem e texto lado a lado. Séries (versões ligadas pela linha laranja) e grupos (pilha de capturas) evitam a repetição com muitos projetos.
- **Curiosidade:** no hover, a captura de página inteira desce até o fim, como quem rola o site; a pilha dos grupos se abre. O modal é uma pequena página do projeto, com galeria e ficha.
- **Só fatos:** a ficha mostra apenas o que vem do README, do código ou da execução; bloco sem dado não aparece. "Aprendizados" fica vazio até o Andrey escrever (Etapa 5). As capturas que não puderam mostrar o sistema inteiro dizem isso em "Sobre as capturas".
- **Dados:** um JSON por projeto em `frontend/src/content/acervo/`, lido no build com `readFileSync` no escopo do módulo (Cache Components inclui isso na parte estática). Imagens WebP em `frontend/public/images/acervo/<slug>/` (itens de série e grupo em subpastas por repositório, para os nomes não colidirem), cada uma com `.webp.json` de procedência.
- **Pendentes (decisões do Andrey):** projetos com MongoDB (o download do MongoDB foi barrado pelo controle de permissões), telas internas do Ipitanga Justifica e do Ipitanga Books, rifa solidária, NextCent, selfie nos portfólios v1 e v2.
