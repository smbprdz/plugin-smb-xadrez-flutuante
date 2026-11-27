<p align="center"><img src="icons/chess-128.png" width="72" height="72" alt=""></p>
<h1 align="center">SMB Xadrez Flutuante</h1>
<p align="center">Abra o tabuleiro do Chess.com em uma janela compacta com um clique no Chrome.</p>
<p align="center">
  <strong><a href="https://github.com/smbprdz/plugin-smb-xadrez-flutuante/releases/latest">Baixar para Chrome</a></strong> ·
  <a href="#como-jogar">Como jogar</a> ·
  <a href="README.en.md">English</a>
</p>

![Janela compacta com o tabuleiro, os relógios, a busca e o alfinete](docs/janela.png)

## Instalação no Chrome

1. Baixe o ZIP em **Assets** na [release mais recente](https://github.com/smbprdz/plugin-smb-xadrez-flutuante/releases/latest) e extraia os arquivos.
2. Abra `chrome://extensions` e ative **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione a pasta extraída que contém `manifest.json`.
4. Fixe o ícone de xadrez na barra do Chrome pelo menu de extensões.

Para atualizar, extraia os arquivos novos na mesma pasta e clique em **Recarregar** em `chrome://extensions`.

## Como jogar

- Entre no Chess.com normalmente no perfil do Chrome em que você instalou a extensão. Depois disso, o ícone abre a mesa sem exigir uma aba do site aberta.
- O tabuleiro acompanha o tamanho da janela. O botão de baixo acompanha a partida e mostra **Buscar partida**, **Cancelar busca** ou **Desistir**. A desistência pede confirmação.
- O alfinete ativa o modo **Sempre no topo** do Chrome. Fechar o Picture-in-Picture devolve o jogo à janela compacta.
- Tema, peças, sessão e preferências salvas vêm do próprio Chess.com. Com a mesa fechada, você também pode trazer uma configuração ainda aberta em **Jogar Online**. Clique no ícone a partir dessa aba com outra aba aberta na mesma janela.

O adaptador de controles cobre Chess.com em português e inglês. Esta versão foi validada no Chrome desktop para Windows. A compatibilidade pode mudar se o site alterar os controles.

## Código

| Arquivo | Função |
| --- | --- |
| [manifest.json](manifest.json) | Descreve a extensão Manifest V3 e as permissões no Chrome. |
| [background.js](background.js) | Abre e gerencia a janela compacta. |
| [floating.js](floating.js) | Enquadra o tabuleiro e conecta os botões aos controles do Chess.com. |

Projeto independente sob [licença MIT](LICENSE). Veja a [política de privacidade](PRIVACY.md) e os [créditos](NOTICE.md).
