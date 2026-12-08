<div align="center">

<img src="assets/icon.png" alt="Ícone do MV Clipboard" width="96" />

# MV Clipboard

**Histórico da área de transferência para Linux, no estilo do `Super + V` do Windows 11.**
Funciona em X11 e Wayland, com instalação de ponta a ponta em um único comando.

</div>

---

## Sumário

- [Visão geral](#visão-geral)
- [Capturas de tela](#capturas-de-tela)
- [Requisitos](#requisitos)
- [Instalação](#instalação)
  - [1. Onde guardar o programa](#1-onde-guardar-o-programa)
  - [2. Instalar](#2-instalar)
  - [3. O que o instalador faz](#3-o-que-o-instalador-faz)
  - [4. Opções do instalador](#4-opções-do-instalador)
  - [5. Depois de instalar](#5-depois-de-instalar)
  - [Instalação por etapas (manual)](#instalação-por-etapas-manual)
- [Como usar](#como-usar)
- [Configurações](#configurações)
- [Scripts do projeto](#scripts-do-projeto)
- [Comandos úteis](#comandos-úteis)
- [Outros desktops e Wayland fora do GNOME](#outros-desktops-e-wayland-fora-do-gnome)
- [Solução de problemas](#solução-de-problemas)
- [Desinstalar](#desinstalar)
- [Depois de mover o projeto](#depois-de-mover-o-projeto)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Desenvolvimento e testes](#desenvolvimento-e-testes)

---

## Visão geral

O MV Clipboard guarda tudo o que você copia (textos e imagens) e abre um painel flutuante com o histórico quando você pressiona **`Super + V`**. Basta clicar em um item para colá-lo no aplicativo em que você estava.

- Histórico de **textos e imagens** copiados.
- **Fixar** itens importantes para que não saiam do histórico, **excluir** itens individuais e **limpar** o histórico (os fixados são mantidos).
- Não guarda o que gerenciadores de senha marcam como sensível.
- Colar como **texto simples** pelo menu de contexto do item.
- Atalho global configurável (padrão: `Super + V`).
- **Inicia junto com a sessão** e fica em segundo plano.
- Tela de **Configurações** dentro do próprio painel (engrenagem).
- Funciona em **X11 e Wayland**; no GNOME usa uma extensão-ponte para capturar cópias de apps Wayland.
- Comando de **diagnóstico** (`npm run doctor`) que aponta o que falta e como corrigir.

## Capturas de tela

### Painel de histórico

O painel abre no canto da tela sobre qualquer aplicativo. Cada item copiado aparece em um cartão identificado pelo tipo (**TEXTO** ou **IMAGEM**), com o botão **Limpar tudo** no topo (ele mantém os itens fixados) e a engrenagem de configurações ao lado. Na captura, o painel aparece sobre um editor de notas, listando quatro textos copiados recentemente.

<p align="center">
  <img src="CAPA/Captura%20de%20tela%20de%202026-12-08%2015-42-12.png" alt="Painel de histórico da área de transferência do MV Clipboard aberto sobre outro aplicativo, listando quatro itens de texto" width="640" />
</p>

### Tela de Configurações

Ao clicar na engrenagem, o painel mostra as configurações organizadas em seções: **Atalho** (com gravação de uma nova combinação de teclas), **Inicialização** (iniciar com o sistema e mostrar a janela ao iniciar) e **Comportamento** (fechar ao clicar fora, posição da janela e quantidade de itens guardados no histórico).

<p align="center">
  <img src="CAPA/Captura%20de%20tela%20de%202026-12-08%2015-42-18.png" alt="Tela de Configurações do MV Clipboard com as seções Atalho, Inicialização e Comportamento" width="640" />
</p>

### Textos e imagens no mesmo histórico

O histórico não guarda só texto: imagens copiadas aparecem como miniaturas, com as dimensões indicadas no canto (por exemplo, `940×894`), logo acima dos textos copiados. Itens fixados ficam sinalizados e não saem da lista.

<p align="center">
  <img src="CAPA/Captura%20de%20tela%20de%202026-12-08%2015-42-41.png" alt="Painel do MV Clipboard mostrando um item de imagem com dimensões 940×894 acima de itens de texto" width="320" />
</p>

---

## Requisitos

| Item | Detalhe |
| --- | --- |
| Sistema | Zorin OS, Ubuntu ou Debian (o instalador usa `apt`) |
| Desktop | GNOME/Zorin tem suporte completo (atalho + extensão). Outros desktops funcionam registrando o atalho manualmente |
| Sessão gráfica | X11 ou Wayland (no Wayland o app roda via XWayland) |
| Node.js | **22.12 ou superior** (exigido pelo Electron 43). O instalador instala via `nvm` se faltar |
| Internet | Necessária na instalação (pacotes `apt`, `nvm`, `npm`) |
| Permissão | Usuário normal com `sudo` (a senha é pedida só nas etapas administrativas) |

> **Importante:** execute o instalador como usuário normal, **sem `sudo`** na frente do comando. O app, o atalho e a inicialização automática são por usuário.

---

## Instalação

### 1. Onde guardar o programa

Extraia o projeto em um local **permanente**. Sugestão:

```bash
mkdir -p "$HOME/Aplicativos/mv-clipboard"
# extraia o conteúdo do ZIP dentro dessa pasta
```

Também pode usar `/opt/mv-clipboard`, desde que você tenha permissão de escrita.

- **Não** execute o programa direto de `Downloads`, de uma pasta temporária ou de dentro do ZIP.
- **Não** extraia na raiz `/` do sistema.
- O instalador cria atalhos que apontam para esta pasta. Se ela for movida ou apagada, os atalhos deixam de funcionar.
- O nome da pasta pode ser qualquer um (por exemplo `mv-clipboard` ou `area-de-transferencia-linux`). O desinstalador descobre a pasta sozinho, pela posição do próprio script.

### 2. Instalar

Abra um terminal, entre na pasta do projeto e rode o instalador:

```bash
cd "$HOME/Aplicativos/mv-clipboard"
bash install.sh
```

Se o sistema pedir senha, use a senha da sua conta de usuário.

### 3. O que o instalador faz

O `install.sh` roda tudo na ordem certa, em cinco etapas:

| Etapa | O que acontece | Script responsável |
| --- | --- | --- |
| **1/5** Pacotes do sistema | Instala via `apt`: `xdotool`, `wl-clipboard`, `libglib2.0-bin`, `python3`, `curl`, `git` e as bibliotecas do Electron (`libnss3`, `libgbm1`, `libxss1`, `libasound2t64` ou `libasound2`) | `scripts/install-deps.sh` |
| **2/5** Node.js ≥ 22.12 | Se o Node estiver ausente ou antigo, instala o `nvm` e depois o Node 22, definindo-o como padrão | `scripts/ensure-node.sh` |
| **3/5** Aplicativo | `npm install`, compila o CSS, configura o `chrome-sandbox` do Electron, cria o launcher em `~/.local/bin`, o item no menu de aplicativos, o ícone e a inicialização automática | `scripts/install-app.sh` |
| **4/5** GNOME | Libera o `Super + V`, registra o atalho personalizado e instala a extensão-ponte. Em desktops que não são GNOME, só mostra o comando para você registrar o atalho | `scripts/setup-gnome.sh` |
| **5/5** Iniciar | Abre o app imediatamente (log em `~/.local/state/mv-clipboard.log`). Se o app já estiver aberto (reinstalação), ele é reiniciado para carregar a versão nova. Sem sessão gráfica no terminal, inicia no próximo login | `bin/mv-clipboard` |

### 4. Opções do instalador

```bash
bash install.sh [opções]
```

| Opção | Efeito |
| --- | --- |
| `--dry-run` | Só mostra o que seria feito, sem alterar nada |
| `--skip-deps` | Pula a etapa 1 (pacotes `apt`) |
| `--skip-gnome` | Pula a etapa 4 (atalho e extensão do GNOME) |
| `--no-start` | Não inicia o app ao final |
| `--wayland-extras` | Instala também `wtype` e `ydotool` (para Wayland fora do GNOME) |
| `-h`, `--help` | Mostra a ajuda |

Exemplos:

```bash
bash install.sh --dry-run                  # simular antes de instalar
bash install.sh --wayland-extras           # KDE, Sway, Hyprland em Wayland
bash install.sh --skip-deps --no-start     # já tenho os pacotes; não abrir agora
```

### 5. Depois de instalar

1. **Em sessão Wayland (GNOME), saia da sessão e entre de novo** para o GNOME carregar a extensão-ponte. Em sessão Xorg, basta `Alt + F2`, digitar `r` e `Enter`.
2. Pressione **`Super + V`** para abrir o painel.
3. Rode o diagnóstico para confirmar que está tudo certo:

```bash
cd "$HOME/Aplicativos/mv-clipboard"
npm run doctor
```

Para iniciar manualmente quando quiser:

```bash
"$HOME/.local/bin/mv-clipboard"
```

### Instalação por etapas (manual)

Se preferir controlar cada passo, rode os scripts individualmente, nesta ordem:

```bash
bash scripts/install-deps.sh      # 1. pacotes do sistema (+ Node, se necessário)
bash scripts/install-app.sh       # 2. dependências npm, CSS, sandbox, launcher e autostart
bash scripts/setup-gnome.sh       # 3. atalho Super+V e extensão (somente GNOME/Zorin)
"$HOME/.local/bin/mv-clipboard"   # 4. iniciar
```

---

## Como usar

| Ação | Como fazer |
| --- | --- |
| Abrir ou fechar o painel | `Super + V` |
| Colar um item | Clique no cartão do item |
| Fixar ou desafixar | Ícone de fixar no cartão (ou menu de contexto) |
| Excluir um item | Ícone de lixeira no cartão (ou menu de contexto) |
| Colar como texto simples | Menu de contexto do item |
| Limpar o histórico (mantém os fixados) | Botão **Limpar tudo**, no topo do painel |
| Apagar absolutamente tudo, inclusive os fixados | Configurações → **Apagar todo o histórico** (pede dois cliques) |
| Abrir as configurações | Ícone de engrenagem, no topo do painel |

O app fica em segundo plano depois de iniciado. O painel fecha ao clicar fora dele (configurável).

## Configurações

As opções ficam na tela de Configurações do painel e são gravadas em `~/.config/mv-clipboard/config.json`.

| Opção | Padrão | Descrição |
| --- | --- | --- |
| `hotkey` | `Super+V` | Atalho para abrir e fechar |
| `showOnStart` | `false` | Mostrar a janela assim que o app inicia |
| `closeOnBlur` | `true` | Fechar ao clicar fora |
| `position` | `bottom-right` | Posição da janela: `bottom-right` ou `cursor` (`cursor` só é confiável em X11 puro) |
| `maxItems` | `50` | Itens **não fixados** mantidos no histórico (5 a 500) |
| `opacity` | `0.88` | Opacidade do painel (0,4 a 1) |
| `accent` | `#60CDFF` | Cor de destaque (formato `#RRGGBB`) |

Opções avançadas, editáveis apenas no `config.json`:

| Opção | Padrão | Descrição |
| --- | --- | --- |
| `maxTextBytes` | `1000000` | Textos maiores que isso são ignorados (~1 MB) |
| `maxImageBytes` | `12000000` | Imagens maiores que isso são ignoradas (~12 MB) |
| `pollMs` | `600` | Intervalo de verificação do clipboard em X11/XWayland |
| `pasteDelayMs` | `140` | Espera o foco voltar antes de enviar o `Ctrl+V` |
| `blurGraceMs` | `350` | Ignora o "clicar fora" logo após abrir a janela |
| `monitor` | `auto` | Fonte de captura: `auto`, `poll`, `wl-watch` ou `bridge` |
| `paste` | `auto` | Método de colar: `auto`, `bridge`, `xdotool`, `ydotool` ou `wtype` |
| `margin` | `12` | Distância das bordas da área útil, em pixels |

Dados guardados no seu usuário: histórico em `~/.config/mv-clipboard/history.json` e imagens em `~/.config/mv-clipboard/images/`.

---

## Scripts do projeto

### Na raiz

| Arquivo | Função |
| --- | --- |
| `install.sh` | Instalador completo, de ponta a ponta |
| `Caso queira desistalar/remova.sh` | Desinstalador (veja [Desinstalar](#desinstalar)); aceita `--yes` para pular a confirmação inicial |
| `package-lock.json` | Versões exatas das dependências (instalação reproduzível) |
| `CHANGELOG.md` | Histórico de mudanças |

### Em `scripts/`

| Script | Função | Uso |
| --- | --- | --- |
| `install-deps.sh` | Instala os pacotes do sistema via `apt` e garante o Node.js | `bash scripts/install-deps.sh [--wayland-extras]` |
| `ensure-node.sh` | Garante Node.js ≥ 22.12 (instala `nvm` + Node 22 se preciso) | `bash scripts/ensure-node.sh` |
| `install-app.sh` | `npm install`, CSS, `chrome-sandbox`, launcher, ícone, item de menu e autostart | `bash scripts/install-app.sh` |
| `setup-gnome.sh` | Libera o `Super + V`, registra o atalho e instala a extensão-ponte (idempotente) | `bash scripts/setup-gnome.sh [--no-extension] [--binding '<Control><Alt>v']` |
| `autostart.sh` | Liga, desliga ou consulta a inicialização automática | `bash scripts/autostart.sh enable\|disable\|status` |

### Em `bin/`

| Executável | Função |
| --- | --- |
| `mv-clipboard` | Launcher do app. Usa o Electron direto e força X11/XWayland para dar posição, foco e transparência previsíveis também no Wayland |
| `mv-clipboard-ctl` | Envia um comando ao app que já está rodando (usado pelo atalho `Super + V`): `toggle`, `show`, `hide` ou `quit` |

### Atalhos `npm`

| Comando | Equivale a |
| --- | --- |
| `npm run install:all` | `bash install.sh` |
| `npm run setup:gnome` | `bash scripts/setup-gnome.sh` |
| `npm run autostart:enable` | `bash scripts/autostart.sh enable` |
| `npm run doctor` | Diagnóstico do ambiente |
| `npm run build:css` | Recompila o CSS (Tailwind) |
| `npm start` | Compila o CSS e abre o app em modo de desenvolvimento |
| `npm test` | Roda a suíte de testes |

---

## Comandos úteis

```bash
mv-clipboard-ctl toggle        # abrir/fechar o painel (é o que o Super+V executa)
mv-clipboard-ctl show          # abrir
mv-clipboard-ctl hide          # fechar
mv-clipboard-ctl quit          # encerrar o app

bash scripts/autostart.sh status     # ver se inicia com a sessão
bash scripts/autostart.sh disable    # desativar a inicialização automática
npm run doctor                       # diagnóstico completo
npm run doctor -- --json             # diagnóstico em JSON
```

Variáveis de ambiente do launcher:

| Variável | Quando usar |
| --- | --- |
| `MVCLIP_DISABLE_GPU=1` | Janela preta ou transparência quebrada (problema de driver de vídeo) |
| `MVCLIP_NO_SANDBOX=1` | Somente se o `chrome-sandbox` não puder ser configurado (menos seguro) |
| `MVCLIP_NATIVE_WAYLAND=1` | Não forçar XWayland (perde o posicionamento da janela) |
| `MVCLIP_FORCE_GLOBALSHORTCUT` | Força o registro de atalho global pelo próprio Electron |
| `MVCLIP_BINDING` | Atalho usado pelo `setup-gnome.sh`, no formato do GNOME (ex.: `<Control><Alt>v`) |
| `MVCLIP_ALLOW_ROOT=1` | Permite rodar o instalador e o desinstalador como root (apenas contêiner/CI) |

Exemplo: `MVCLIP_DISABLE_GPU=1 mv-clipboard`

---

## Outros desktops e Wayland fora do GNOME

Em desktops que não são GNOME (Xfce, KDE, Sway, Hyprland etc.) o `setup-gnome.sh` não se aplica. O instalador avisa e você registra o atalho manualmente, apontando para este comando:

```bash
$HOME/.local/bin/mv-clipboard-ctl toggle
```

- **Xfce:** Configurações → Teclado → Atalhos de aplicativos.
- **KDE:** Configurações do Sistema → Atalhos.

Para colar automaticamente em Wayland fora do GNOME, instale as ferramentas extras:

```bash
bash install.sh --wayland-extras
```

Isso instala `wtype` e `ydotool`. O `ydotool` dos repositórios Ubuntu/Zorin é a versão 0.1.8 (antiga) e precisa de duas coisas: o serviço `ydotoold` em execução e permissão de escrita em `/dev/uinput`. Um exemplo de permissão via `udev`:

```bash
echo 'KERNEL=="uinput", GROUP="input", MODE="0660", OPTIONS+="static_node=uinput"' | sudo tee /etc/udev/rules.d/80-uinput.rules
sudo usermod -aG input "$USER"
sudo udevadm control --reload-rules && sudo udevadm trigger
# saia e entre na sessão; depois rode: npm run doctor
```

Sem `ydotool` ou `wtype`, o colar automático só funciona em janelas XWayland (via `xdotool`).

---

## Solução de problemas

Comece sempre por `npm run doctor`: ele indica o que falta e como corrigir.

| Sintoma | O que fazer |
| --- | --- |
| `Super + V` abre a bandeja de notificações do GNOME | Rode `bash scripts/setup-gnome.sh` para liberar o atalho |
| O atalho não abre o painel | Confira com `npm run doctor` e teste `mv-clipboard-ctl toggle` no terminal |
| Em Wayland, cópias de alguns apps não aparecem | Saia e entre na sessão para a extensão-ponte carregar. Verifique com `gnome-extensions info mv-clipboard-bridge@mv.local` |
| Erro `The SUID sandbox helper binary was found, but is not configured correctly` | Rode `bash scripts/install-app.sh` de novo (configura o `chrome-sandbox` com `sudo`) ou use `MVCLIP_NO_SANDBOX=1 mv-clipboard` |
| Janela preta ou sem transparência | `MVCLIP_DISABLE_GPU=1 mv-clipboard` |
| `Node.js é antigo demais` | `bash scripts/ensure-node.sh` |
| Faltam bibliotecas do Electron (`not found`) | Instale com `apt` os pacotes indicados (ex.: `libnss3`, `libgbm1`, `libasound2t64`) |
| App não abre depois de mover a pasta | Rode `bash install.sh` de novo a partir da nova localização |
| O app não iniciou | Leia o log em `~/.local/state/mv-clipboard.log` |

---

## Desinstalar

Na pasta do projeto, execute:

```bash
bash 'Caso queira desistalar/remova.sh'
```

O desinstalador pede confirmação e, em seguida:

- encerra o app em execução;
- remove o atalho `Super + V` e a extensão-ponte do GNOME e **devolve o `Super + V` ao GNOME** (bandeja de notificações), que o instalador havia liberado;
- remove o launcher (`~/.local/bin/mv-clipboard` e `mv-clipboard-ctl`), a inicialização automática, o item do menu de aplicativos e o ícone;
- apaga os dados locais (`~/.config/mv-clipboard`, que inclui o histórico, além do cache, do log e da pasta temporária de execução).

Ele **não** desinstala Node.js, `nvm`, Electron compartilhados nem os pacotes `apt`, e não altera atalhos de outros aplicativos.

Por fim, pergunta separadamente se deve apagar a pasta do projeto, mostrando o caminho encontrado, e pede uma segunda confirmação. Responda **não** para preservá-la. O nome da pasta não importa: ela é identificada pelo `package.json` e pelo `main.js` do MV Clipboard e, se não for reconhecida, é preservada por segurança. O ZIP original nunca é alterado.

Execute como usuário normal, sem `sudo`.

---

## Depois de mover o projeto

Se mudar a pasta do projeto de lugar, rode novamente, a partir da nova localização:

```bash
bash install.sh
```

Isso recria os atalhos com o caminho correto.

---

## Estrutura do projeto

```text
mv-clipboard/
├── install.sh                  # instalador de ponta a ponta
├── Caso queira desistalar/
│   └── remova.sh               # desinstalador
├── main.js                     # processo principal do Electron
├── package.json
├── package-lock.json           # versões exatas das dependências
├── CHANGELOG.md
├── bin/                        # mv-clipboard (launcher) e mv-clipboard-ctl (controle)
├── scripts/                    # install-deps, ensure-node, install-app, setup-gnome, autostart
├── src/                        # lógica do app (monitor, store, paste, hotkey, doctor...)
├── renderer/                   # interface do painel (HTML, JS e CSS/Tailwind)
├── gnome-extension/            # extensão-ponte do GNOME Shell (esm e legacy)
├── packaging/                  # modelo do arquivo .desktop
├── assets/                     # ícones do aplicativo
├── CAPA/                       # imagens de divulgação (usadas neste README)
└── test/                       # testes automatizados
```

## Desenvolvimento e testes

```bash
npm install          # dependências (Electron, Tailwind e jsdom); com o package-lock.json, as mesmas versões sempre
npm start            # compila o CSS e abre o app
npm test             # suíte de testes: lógica, scripts de instalação/desinstalação e a interface (via jsdom)
npm run doctor       # diagnóstico do ambiente
```
