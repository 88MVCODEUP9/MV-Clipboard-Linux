# Mudanças

## 2026-12-08

### Corrigido
- **Iniciar com o sistema (Configurações):** o app gravava `Icon=@ICON@` literal no arquivo de inicialização automática, e o ícone não aparecia. Agora usa o ícone do projeto (ou um ícone do tema, se faltar).
- **Instalador e desinstalador:** `gsettings list-schemas | grep -q` falhava ao acaso com `set -o pipefail` (SIGPIPE), o que podia pular a parte do GNOME sem aviso. A lista agora é capturada antes de ser filtrada (`install.sh`, `setup-gnome.sh` e `remova.sh`).
- **Desinstalador:** passou a remover também o item do menu de aplicativos, o ícone e o log, que antes ficavam para trás.
- **Desinstalador:** devolve o `Super + V` ao GNOME. O `setup-gnome.sh` guarda o valor original de `toggle-message-tray` antes de liberar o atalho.
- **Desinstalador:** descobre a pasta do projeto pela posição do script. Antes só apagava a pasta se ela se chamasse exatamente `mv-clipboard` e pedia o caminho digitado.
- **Atalho do GNOME:** o comando é gravado com aspas quando o caminho do `HOME` tem espaços.
- **Colar:** se o PNG de um item de imagem sumiu do disco, o app tira o item da lista e responde em vez de deixar a chamada falhar.
- **Configurações:** falha ao gravar o `config.json` agora vira uma mensagem na tela, em vez de erro não tratado.
- **Histórico:** ao iniciar, imagens sem arquivo saem da lista e PNGs órfãos em `images/` são apagados.
- **Testes:** `install-app.sh` usa o comando `install`, que faltava na lista de ferramentas do teste.

### Adicionado
- `package-lock.json` (instalação reproduzível) e `jsdom` nas dependências de desenvolvimento: os 22 testes da interface eram ignorados em silêncio sem ele.
- `install.sh` reinicia o app se ele já estiver em execução, para a versão nova carregar.
- `install-deps.sh` instala as bibliotecas do Electron que faltam em instalações mínimas.
- `remova.sh --yes` e `MVCLIP_ALLOW_ROOT=1` (contêiner/CI), como no instalador.
- `test/uninstall.test.js`: testes do instalador do GNOME e do desinstalador, e novos testes de autostart e do histórico. Total: 154 testes.
- Dica no botão "Limpar tudo": ele mantém os itens fixados.
- `.gitignore`, `CHANGELOG.md` e README com capturas de tela, instalação completa e referência dos scripts.
