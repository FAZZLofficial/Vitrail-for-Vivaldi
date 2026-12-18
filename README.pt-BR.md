<p align="center">
  <img src="docs/banner.png" alt="Vitrail" width="640">
</p>

<p align="center"><sub><i>Vitrail (pronuncia-se “vi-trai”) é vitral em francês. Antes se chamava FazzlKit.</i></sub></p>

<p align="center">
  <b>Vidro, movimento e botões de janela no estilo do macOS para o navegador Vivaldi.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.5.0-8b5cf6" alt="Version 1.5.0">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-2f6bff" alt="Windows">
  <img src="https://img.shields.io/badge/Vivaldi-8.3-ef3939" alt="Vivaldi 8.3">
  <img src="https://img.shields.io/badge/language-EN%20%7C%20DE%20%7C%20FR%20%7C%20ES%20%7C%20IT%20%7C%20PT-14b8a6" alt="Seis idiomas">
  <img src="https://img.shields.io/github/downloads/FAZZLofficial/Vitrail-for-Vivaldi/total" alt="Downloads">
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.it.md">Italiano</a> · <b>Português</b>
</p>

<p align="center">
  <a href="https://www.fazzl.dev"><b>fazzl.dev</b></a> · <a href="https://www.fazzl.dev/docs"><b>Documentação</b></a>
</p>

![Página inicial com o tema Vitrail](docs/start-page.png)

![Vitrail em movimento: abas, menu de contexto de vidro, sugestões, barra lateral e extensões ocultas](docs/preview.webp)

## Destaques

### Botões da janela
Cores do macOS, cinza, cor própria ou vidro. Tamanho, espaçamento e lado são ajustáveis.

<p align="center"><img src="docs/window-buttons.png" alt="Os estilos dos botões da janela" width="600"></p>

### Vidro em todo lugar

| Menu de contexto | Painel lateral | Downloads |
|:---:|:---:|:---:|
| <img src="docs/glass-menu.png" alt="Menu de contexto de vidro" width="300"> | <img src="docs/side-panel.png" alt="Painel lateral de vidro" width="300"> | <img src="docs/downloads.png" alt="Cartão de downloads" width="300"> |

### Uma única página de configurações
Uma nova entrada **Vitrail** nas configurações do Vivaldi, com uma aba para cada área e uma prévia ao vivo das animações das abas.

| Botões da janela | Abas |
|:---:|:---:|
| <img src="docs/settings.png" alt="Configurações: botões da janela" width="440"> | <img src="docs/settings-tabs.png" alt="Configurações: abas" width="440"> |

| Configurações do Vivaldi | Extensões ocultas |
|:---:|:---:|
| <img src="docs/vivaldi-settings.png" alt="As configurações do Vivaldi com o visual do Vitrail" width="440"> | <img src="docs/extensions.png" alt="Extensões ocultas abertas ao lado do botão de quebra-cabeça" width="440"> |

## Recursos

| | |
|---|---|
| **Botões da janela** | macOS, cinza, cor própria ou vidro; tamanho, espaçamento, lado; cinza quando a janela está inativa |
| **Menu de contexto** | De vidro, no navegador, em páginas da web e em campos de texto; cores do tema ou vidro neutro |
| **Animações** | Abrir e fechar abas, indicador de carregamento, páginas novas, menus, sugestões, painel lateral |
| **Página inicial** | Logotipo, relógio (24 ou 12 horas), data e saudação com o seu nome, tudo centralizado, modo discreto, novo atalho com o botão direito |
| **Downloads** | O botão de downloads do Vivaldi com um cartão, anel de progresso e marca de concluído |
| **Barra lateral** | Barra e pop-ups de vidro, marcador deslizante, barras de rolagem finas, efeitos ao passar o mouse |
| **Configurações do Vivaldi** | As páginas de configurações do Vivaldi com cartões, chaves e uma barra lateral de vidro |
| **Tema Vitrail** | Tema azul-escuro com plano de fundo próprio, instalado junto com o mod |
| **Backup** | Exporte e importe suas configurações como arquivo, em qualquer pasta |
| **Idiomas** | Inglês (padrão), alemão, francês, espanhol, italiano e português (Brasil) |

## Instalação

1. Baixe `Vitrail-<version>.zip` em **Releases** e descompacte.
2. Dê um clique duplo em `install.cmd`.
3. Responda a **Activate the Vitrail theme?** (ativar o tema? Enter = sim, `n` = só adicionar aos seus temas).
4. Reinicie o Vivaldi.

Uma tarefa agendada (`VivaldiKit Repatch`) recoloca o mod depois que o Vivaldi se atualiza.

O instalador encontra o Vivaldi sozinho. Se ele estiver em outro lugar (outra unidade, versão portátil), arraste a pasta dele para `install.cmd` ou execute `install.cmd "D:\Vivaldi"`. Se o Vivaldi estiver instalado para todos os usuários, o Windows pede uma vez permissão de administrador.

Quando o Vivaldi inicia, o Vitrail consulta as versões publicadas no GitHub e avisa se houver uma nova. Em **Vitrail → Sobre** você pode verificar manualmente e controlar a instalação automática. A tarefa agendada instala as versões verificadas ao entrar no Windows ou na verificação de hora em hora. Reinicie o Vivaldi para carregar a atualização.

## Uso

| | |
|---|---|
| Configurações | Configurações do Vivaldi → **Vitrail** |
| Idioma | no canto superior direito dessa página |
| Desligar e religar tudo | `Ctrl+Alt+Shift+K` |
| Configurações em sobreposição | `Ctrl+Alt+Shift+V` |
| Desinstalar | `uninstall.cmd` |

Ativar o tema também desliga o agendamento de temas claro e escuro do Vivaldi; você pode mudar isso quando quiser em Configurações → Temas. Ao remover o mod, o tema continua na sua lista.

## Bom saber

- Testado com o Vivaldi 8.3.4191.57 no Windows 11. Uma atualização grande do Vivaldi pode quebrar algum recurso.
- Por enquanto só Windows. Linux está previsto; macOS não é compatível.
- O mod altera dois arquivos na pasta do Vivaldi (`window.html`, `main.html`); os originais ficam ao lado como `*.vk-orig`.
- Internamente, as pastas, os arquivos e a tarefa ainda se chamam `vivaldikit`.
- As imagens mostram um perfil de demonstração com atalhos e arquivos inventados.

## Projeto e licença

O Vitrail é um projeto independente e não oficial de FAZZL. FAZZL não trabalha com a Vivaldi Technologies no Vitrail, e a Vivaldi Technologies não patrocina, endossa nem apoia o projeto.

O Vitrail exige a instalação separada do navegador Vivaldi. O pacote contém apenas o mod e seus arquivos. O nome Vivaldi identifica o navegador compatível. O nome e o logotipo do Vivaldi pertencem aos respectivos titulares.

A [licença de uso pessoal](LICENSE) de FAZZL (em inglês; só o texto original tem valor) cobre o material do Vitrail que FAZZL tem o direito de licenciar. As marcas do Vivaldi e demais materiais de terceiros continuam sujeitos aos próprios termos. O software Vivaldi é regido pelo [contrato de licença de usuário final do Vivaldi](https://vivaldi.com/privacy/vivaldi-end-user-license-agreement/).

[Funcionamento e desenvolvimento (em inglês)](DEVELOPMENT.md) · [Histórico de alterações](CHANGELOG.md) · [Site](https://www.fazzl.dev) · [Docs](https://www.fazzl.dev/docs) · [Informações legais](https://www.fazzl.dev/imprint) · [Privacidade](https://www.fazzl.dev/privacy)
