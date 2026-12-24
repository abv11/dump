# dump! studio

> um estúdio autoral para criar carrosséis contínuos e compilações de fotos para o Instagram, com identidade visual brasileira inspirada em zines e na estética Y2K.

**[abrir o dump! studio](https://github.io)**

o dump! studio transforma fotos em narrativas visuais, composições editoriais e recortes prontos para postar. a experiência reúne direção de arte, enquadramento, tipografia, mosaicos e exportação em alta resolução em uma interface rápida, sensível ao toque e feita para celular.

---

## uma experiência inteiramente sua

o projeto é uma aplicação executada inteiramente no navegador: toda a criação acontece no próprio dispositivo, sem servidor ou serviço de processamento de imagens.

- as fotos são carregadas com `ObjectURL` e desenhadas diretamente na memória do navegador;
- `Canvas` e `CanvasRenderingContext2D` cuidam da prévia, das máscaras, dos recortes e da exportação;
- o navegador recebe os arquivos sem os enviar para qualquer serviço externo;
- o projeto pode ser restaurado automaticamente no próprio dispositivo;
- o salvamento persistente usa `IndexedDB`, por meio da database `dump-studio`;
- cada alteração de projeto, foto, quadro ou ajuste pode permanecer disponível na próxima visita;
- o padrão web de armazenamento permanece simples e portável, aproveitando recursos como `localStorage` / `IndexedDB` conforme a tecnologia disponível;
- a privacidade é construída pela própria arquitetura: as fotos ficam no dispositivo, em estado local.

toda a composição visual é gerada no momento certo: prévia rápida para explorar ideias e renderização offscreen em alta resolução para entregar arquivos prontos para o instagram.

---

## os 3 modos poderosos

### 01 / estúdio de modelos

o estúdio é uma prancheta completa para montar carrosséis contínuos a partir dos modelos autorais do catálogo.

- prancheta panorâmica unificada, com várias lâminas visualizadas em sequência;
- seleção das molduras e dos pontos de cada composição;
- importação de fotos por slot;
- remoção individual de fotos sem alterar os outros espaços;
- zoom de 1× a 3× e arraste livre para enquadrar;
- rotação, espelhamento, cantos arredondados e filtro preto e branco por foto;
- gestos touch de arrastar e pinça para ajustar detalhes no celular;
- setas de precisão que movem a foto em incrementos de `2 px`;
- slider de tamanho da foto e controle independente de posição;
- edição de todos os textos do modelo, inclusive campos totalmente vazios;
- paletas de fundo e destaque, estampa de emoji monocromática e sombra ajustável nas polaroids;
- painel dos sonhos com fotos arrastáveis e reorganização por camadas;
- seleção de exportação PNG ou JPEG e geração de ZIP sem biblioteca externa;
- adição, duplicação, ocultação e remoção de textos livres;
- importação de sobreposições transparentes em `.png`;
- cor de fundo e ajustes visuais da prancheta;
- prévia de corte `3:4`, alinhada ao recorte central da grade do Instagram;
- formatos `4:5` retrato e `1:1` quadrado;
- seleção de número de lâminas para modelos livres;
- formas decorativas estrela, coração e selo;
- controles de escala e opacidade dos elementos;
- modo cor sólida ou segunda foto nos recortes cruzados;
- escolha de lâmina individual, zoom e posicionamento preciso;
- recuperação inteligente do projeto salvo no dispositivo.

### 02 / fatiador rápido

o fatiador transforma uma imagem panorâmica em várias lâminas cuidadosamente alinhadas.

- importa uma imagem panorâmica diretamente do dispositivo;
- divide em `2`, `3` ou `4` lâminas;
- trabalha em `4:5` ou `1:1`;
- exibe linhas de corte da composição;
- permite arrastar, enquadrar e aumentar a imagem;
- mantém o mesmo conteúdo visual entre as transições;
- gera uma imagem panorâmica offscreen e separa cada painel;
- exporta os PNGs individuais e um `.zip` organizado;
- entrega cada lâmina em `1080×1350 px` no formato retrato;
- entrega cada lâmina em `1080×1080 px` no formato quadrado.

### 03 / juntar fotos

a prancheta panorâmica do modo juntar fotos é perfeita para transformar um conjunto de lembranças em uma única compilação de fotos.

- importa várias fotos de uma vez;
- troca fotos selecionadas sem perder a composição;
- remove fotos e reorganiza a ordem por botões ou arraste;
- arrasta diretamente sobre o Canvas para selecionar e mover uma foto;
- ajusta tamanho, zoom, posição horizontal e posição vertical;
- controla espaçamento, margem e cantos arredondados;
- aplica fundo personalizado;
- oferece cinco layouts completos:
  - lado a lado;
  - grade;
  - editorial;
  - álbum de recortes;
  - sobrepostas.
- no álbum de recortes, a direção artística ganha sensação de recorte físico com rotação variada;
- exporta o dump final em PNG de `1080×1350 px`.

---

## catálogo dos 24 modelos

### 01 · relógio & linha do tempo

uma peça de calendário, memória e movimento. o modelo distribui 17 pontos fotográficos ao redor de um relógio, mescla meses em português, linhas temporais e composição panorâmica em 3 lâminas. é uma celebração matemática de 12 capítulos de um ano.

### 02 · recortes cruzados

duas metades se encontram em uma composição vibrante. estrelas, círculos editados ou selos vazados atravessam a imagem, enquanto a paleta e os tamanhos decorativos oferecem direção criativa completa.

### 03 · polaroids coloridas

quatro molduras intensas apresentam três momentos lado a lado. sombras suaves, fundos coloridos e proporções polaroid criam uma versão contemporânea do álbum analógico.

### 04 · quebra-cabeça

uma única imagem vira um sistema de peças precisas em 7×4 posições. a composição combina uma parte inferior contínua, peças soltas anguladas e um conjunto superior reconstruído por recortes matemáticos. as conexões das bordas têm encaixes opostos e curvos.

### 05 · grade de selos

uma galeria de nove janelinhas com contorno perfurado. o sistema combina recorte vetorial, numeração automática e uma estética de coleção postal contemporânea.

### 06 · editorial numerado

imagens assimétricas ganham hierarquia com números, códigos e respiros. o modelo usa sete quadros distribuídos em três painéis para criar uma sequência editorial forte e fácil de reconhecer.

### 07 · selo destacado

três lâminas unem fotografia colorida e um selo preto e branco com contraste elevado. texto de destaque e legenda completam uma identidade que mistura moda, memória e diário visual.

### 08 · mosaico artístico

9 blocos criam uma composição assimétrica em que proporções, alinhamentos e vazios trabalham em conjunto. é uma solução compacta, sofisticada e perfeita para montar um pequeno universo visual.

### 09 · mosaico coração

15 fotos formam uma silhueta generosa de coração construída em blocos. a geometria cria um gesto afetivo instantâneo, com cada peça ocupando o lugar exato na composição.

### 10 · livre

a tela em branco para uma identidade própria. o modelo livre permite 1 a 4 lâminas, formatos 4:5 ou 1:1, cor de fundo, título principal e numeração automática. tudo fica preparado para o seu próprio ritmo criativo.

### 11–24 · coleção ampliada

painel dos sonhos com sete fotos reposicionáveis; selo de ano-novo; constelação; polaroids em continuidade; árvore de Natal com selos; rolo da câmera; resumo oval de dezembro; diários de novembro e julho; constelação neon; estilo em preto e branco; listras e adesivos; diário com argolas; e resumo fotográfico de outubro. os textos de cada composição podem ser editados individualmente.

---

## engenharia de alta resolução

o dump! studio usa uma lógica de renderização offscreen pensada para entregar qualidade máxima:

- pranchetas panorâmicas em `1080 px` de largura por lâmina;
- formato retrato em `1080×1350 px`;
- formato quadrado em `1080×1080 px`;
- prévias renderizadas no mesmo motor Canvas da exportação;
- recortes separados por painéis offscreen;
- máscaras e formas desenhadas com caminhos vetoriais;
- sombras, gradações visuais e textos renderizados no navegador;
- exportação PNG individual sem compressão adicional pelo sistema;
- panorama inteiro em uma única imagem PNG;
- exportação fatiada uma lâmina por vez;
- empacotamento em `.zip` com implementação local sem dependências;
- nomes sequenciais de arquivos, como `dump-01.png`, `dump-02.png` e `dump-03.png`;
- revisão visual antes da exportação, com corte `3:4` e guias não incluídas no arquivo final.

os PNGs são gerados com `canvas.toBlob`, transformados em `Blob`, entregues por `ObjectURL` e preparados para download pelo navegador.

---

## pwa e uso no celular

o `manifest.json` apresenta o dump! studio como um aplicativo portátil e centrado na tela:

- nome completo e nome curto;
- idioma `pt-BR`;
- página inicial `./`;
- modo de exibição `fullscreen`;
- orientação retrato;
- cores de tema e fundo;
- ícone vetorial escalável `icon.svg`;
- suporte a ícone para toque e máscara;
- metadados para instalação como aplicativo no celular.

o layout responsivo funciona por gestos, botões grandes e controles touch. no celular, arrasto, pinça, seleção de fotos e ajustes podem acontecer diretamente na prancheta. o mesmo projeto também acompanha uma experiência nativa no desktop.

---

## arquitetura dos arquivos

```text
.
├── index.html       interface, navegação por modos e controles
├── app.js           estado, Canvas, gestos, IndexedDB e exportações
├── templates.js     catálogo-base, vetores e prévias
├── templates-expanded.js catálogo ampliado e modelos especiais
├── style.css        identidade visual responsiva zine / y2k
├── manifest.json    metadados PWA
├── icon.svg         ícone vetorial do aplicativo
├── cutouts.test.js  testes dos recortes cruzados
├── puzzle.test.js   testes das peças e conexões do quebra-cabeça
└── README.md        documentação completa do projeto
```

não há etapa de compilação nem dependências externas. os arquivos HTML, CSS e JavaScript podem ser publicados diretamente como site estático.

---

## como usar

1. abra o dump! studio no navegador;
2. escolha um dos três modos;
3. selecione um modelo ou monte um layout próprio;
4. importe fotos e ajuste zoom, posição e composição;
5. personalize textos, sobreposições, cores e elementos decorativos;
6. revise a prévia e o corte da grade do Instagram;
7. exporte lâminas separadas, o panorama inteiro ou o `.zip`.

o projeto fica salvo no dispositivo por `IndexedDB`, permitindo continuar uma criação no mesmo navegador e aproveitar o estado anterior em novas visitas.

---

## publicar no github pages

1. crie um repositório no GitHub;
2. envie `index.html`, `app.js`, `templates.js`, `style.css`, `manifest.json` e `icon.svg` para a raiz;
3. abra `Configurações → Pages`;
4. selecione a branch `main` e a pasta raiz `/ (root)`;
5. publique e compartilhe o link resultante.

o endereço do projeto pode ser apresentado em:

**https://github.io**

---

## testes

a engenharia é coberta por testes do Node.js para os sistemas vetoriais mais especiais:

- recortes cruzados;
- seleção de modo de cor;
- dois formatos de preenchimento;
- peças do quebra-cabeça;
- sinais opostos nas bordas compartilhadas;
- caminhos curvos das peças;
- prévia vetorial do quebra-cabeça.

execute:

```bash
node --test
```

---

## identidade visual

o dump! studio celebra uma linguagem brasileira de zine:

- papel claro e textura pontilhada;
- tipografia editorial serifada;
- textos compactos em sans-serif;
- rosa vibrante como cor de ação;
- lilás, vermelho, preto e combinações cromáticas de álbum;
- bordas pretas, sombras gráficas e cantos suaves;
- elementos de colagem, selo, calendário, recorte e memória;
- navegação minimalista organizada em três modos.
