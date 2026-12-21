# dump! studio

estúdio web para montar, editar e fatiar carrosséis contínuos (photo dumps) do instagram em alta resolução, direto no navegador.

## recursos

- **estúdio de modelos:** prancheta panorâmica unificada (de 1 a 4 lâminas em `4:5` ou `1:1`) com 7 layouts prontos e modo livre.
- **fatiador rápido:** sobe uma imagem larga pronta e divide em até 4 lâminas na hora, sem template.
- **camadas e ajustes:** suporte a zoom, arraste e ajuste fino por setas, importação de overlays `.png` transparentes, textos editáveis e prévia de corte `3:4` da grade do perfil.
- **qualidade máxima:** exportação em resolução nativa (`1080×1350 px` em `4:5` ou `1080×1080 px` em `1:1`) sem compressão, em arquivos `.png` separados, pacote `.zip` ou imagem panorâmica inteira.
- **privacidade total:** nenhum arquivo vai para servidores externos; o processamento e o salvamento automático acontecem localmente no seu navegador.

## modelos disponíveis

1. **relógio & linha do tempo** — capa com mostrador circular de meses e ponteiros + mural contínuo de jan. a dez.
2. **recortes coloridos** — bloco superior pastel com formas vazadas (estrelas, corações ou selos postais) revelando a foto por trás.
3. **polaroids coloridas** — molduras estilo instax em cores vibrantes cruzando as divisões das lâminas.
4. **quebra-cabeça** — grade com encaixes e peças soltas recortadas da mesma foto.
5. **grade de selos (3×3)** — nove janelas serrilhadas numeradas de `01` a `09` com título editável.
6. **editorial numerado** — composição assimétrica minimalista com legendas `(01)` a `(06)`.
7. **selo destacado** — foto colorida na base com um recorte destacado em preto e branco no topo.
8. **livre** — grade limpa para montar composições do zero.

## tecnologias

- html5 (`canvas` offscreen em alta resolução)
- css3 (layout responsivo mobile-first)
- javascript puro + [jszip](https://github.io)

## como usar e instalar

- **no navegador:** acesse o link do github pages ou abra o arquivo `index.html` localmente.
- **como app no celular (pwa):** abra o link no navegador do celular (chrome ou safari), toque no menu de opções e selecione **adicionar à tela inicial** para usar em tela cheia.
