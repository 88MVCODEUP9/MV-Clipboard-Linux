#!/usr/bin/env bash
# Desinstalador do MV Clipboard.
#   bash 'Caso queira desistalar/remova.sh'          # pergunta antes de cada etapa destrutiva
#   bash 'Caso queira desistalar/remova.sh' --yes    # não pergunta a confirmação inicial (a pasta do projeto ainda é perguntada)
set -Eeuo pipefail

if [[ ${EUID} -eq 0 && "${MVCLIP_ALLOW_ROOT:-0}" != 1 ]]; then
  echo 'Execute como usuário normal, sem sudo. (Em contêiner/CI: MVCLIP_ALLOW_ROOT=1.)' >&2
  exit 1
fi

ASSUME_YES=0
case "${1:-}" in
  --yes|-y) ASSUME_YES=1 ;;
  '') ;;
  -h|--help) sed -n '2,4p' "$0"; exit 0 ;;
  *) echo "opção desconhecida: $1" >&2; exit 2 ;;
esac

# A pasta do projeto é a pasta acima deste script: não depende do nome que ela tem nem de onde foi extraída.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
project_ok() {
  [[ -f "$PROJECT_DIR/package.json" && -f "$PROJECT_DIR/main.js" ]] \
    && grep -q '"name"[[:space:]]*:[[:space:]]*"mv-clipboard"' "$PROJECT_DIR/package.json"
}

BIN="$HOME/.local/bin"
CONFIG_HOME="${XDG_CONFIG_HOME:-$HOME/.config}"
DATA_HOME="${XDG_DATA_HOME:-$HOME/.local/share}"
STATE_HOME="${XDG_STATE_HOME:-$HOME/.local/state}"
UUID='mv-clipboard-bridge@mv.local'

# Captura a lista antes de filtrar: `gsettings list-schemas | grep -q` pode falhar ao acaso com pipefail
# (o grep sai no primeiro acerto e o gsettings leva SIGPIPE).
has_schema() {
  command -v gsettings >/dev/null 2>&1 || return 1
  local schemas; schemas="$(gsettings list-schemas 2>/dev/null || true)"
  grep -qx -- "$1" <<<"$schemas"
}

printf '\n=== Desinstalador MV Clipboard ===\n'
echo 'Remove apenas componentes identificados do MV Clipboard; não executa apt autoremove.'
if [[ "$ASSUME_YES" != 1 ]]; then
  read -r -p 'Desinstalar o MV Clipboard? [s/N] ' ok
  [[ "$ok" =~ ^[sS]([iI][mM])?$ ]] || { echo 'Cancelado.'; exit 0; }
fi

# 1) Encerra o app: primeiro pelo protocolo próprio, depois por sinal.
if [[ -x "$BIN/mv-clipboard-ctl" ]]; then "$BIN/mv-clipboard-ctl" quit 2>/dev/null || true; fi
sleep 1
# Só processos cujos argumentos apontam para este projeto (ou para o caminho instalado como mv-clipboard).
if command -v pgrep >/dev/null; then
  while IFS= read -r pid; do
    [[ "$pid" =~ ^[0-9]+$ && "$pid" != "$$" && "$pid" != "$PPID" ]] || continue
    args=$(tr '\0' ' ' < "/proc/$pid/cmdline" 2>/dev/null || true)
    if [[ "$args" == *"$PROJECT_DIR/main.js"* || "$args" == *"$PROJECT_DIR/node_modules/electron"* || "$args" == *"$PROJECT_DIR/bin/mv-clipboard"* \
       || "$args" == *'/mv-clipboard/main.js'* || "$args" == *'/mv-clipboard/node_modules/electron'* || "$args" == *'/mv-clipboard/bin/mv-clipboard'* ]]; then
      kill "$pid" 2>/dev/null || true
    fi
  done < <(pgrep -u "$(id -u)" -f 'mv-clipboard' || true)
fi

# 2) GNOME: remove o atalho do MV Clipboard e devolve o Super+V à bandeja de notificações (se o instalador o liberou).
if has_schema org.gnome.settings-daemon.plugins.media-keys; then
  CONFIG_HOME="$CONFIG_HOME" python3 - <<'PY'
import ast, os, subprocess
base = 'org.gnome.settings-daemon.plugins.media-keys'
path = '/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/mv-clipboard/'
def gs(*args): return subprocess.check_output(['gsettings', *args], text=True).strip()
def parse(text):
    text = text.replace('@as ', '').strip()
    return ast.literal_eval(text) if text else []
try:
    paths = parse(gs('get', base, 'custom-keybindings'))
    if path in paths:
        subprocess.check_call(['gsettings', 'set', base, 'custom-keybindings', str([p for p in paths if p != path])])
        print('Atalho MV Clipboard removido.')
except Exception as e:
    print('Aviso ao remover atalho:', e)

# O setup-gnome.sh guardou o valor original de toggle-message-tray antes de liberar o Super+V.
backup = os.path.join(os.environ['CONFIG_HOME'], 'mv-clipboard', 'toggle-message-tray.orig')
try:
    if os.path.exists(backup):
        original = parse(open(backup).read())
        schema, key = 'org.gnome.shell.keybindings', 'toggle-message-tray'
        current = parse(gs('get', schema, key))
        missing = [k for k in original if k not in current]
        if missing:
            subprocess.check_call(['gsettings', 'set', schema, key, str(current + missing)])
            print('Super+V devolvido ao GNOME (bandeja de notificações).')
except Exception as e:
    print('Aviso ao restaurar o Super+V:', e)
PY
fi

# 3) GNOME: desativa e remove a extensão-ponte.
if command -v gnome-extensions >/dev/null 2>&1; then gnome-extensions disable "$UUID" 2>/dev/null || true; fi
if has_schema org.gnome.shell; then
  UUID="$UUID" python3 - <<'PY'
import ast, os, subprocess
try:
    schema, key, uuid = 'org.gnome.shell', 'enabled-extensions', os.environ['UUID']
    raw = subprocess.check_output(['gsettings', 'get', schema, key], text=True).strip().replace('@as ', '')
    items = ast.literal_eval(raw) if raw else []
    if uuid in items:
        subprocess.check_call(['gsettings', 'set', schema, key, str([x for x in items if x != uuid])])
except Exception as e:
    print('Aviso ao desativar extensão:', e)
PY
fi

# 4) Arquivos criados pelo instalador no seu usuário.
rm -f -- "$BIN/mv-clipboard" "$BIN/mv-clipboard-ctl"
rm -f -- "$CONFIG_HOME/autostart/mv-clipboard.desktop"
rm -f -- "$DATA_HOME/applications/mv-clipboard.desktop"
rm -f -- "$DATA_HOME/icons/hicolor/512x512/apps/mv-clipboard.png"
if command -v gtk-update-icon-cache >/dev/null 2>&1; then gtk-update-icon-cache -f "$DATA_HOME/icons/hicolor" >/dev/null 2>&1 || true; fi
rm -f -- "$STATE_HOME/mv-clipboard.log"
rm -rf -- "$DATA_HOME/gnome-shell/extensions/$UUID"
# Diretórios exclusivos do aplicativo (config, histórico, cache e caixas de correio).
rm -rf -- "${XDG_RUNTIME_DIR:-/tmp}/mv-clipboard" "$CONFIG_HOME/mv-clipboard" "${XDG_CACHE_HOME:-$HOME/.cache}/mv-clipboard"

# 5) A pasta do projeto só sai com confirmação explícita (sempre a última etapa).
if project_ok; then
  read -r -p "Apagar também a pasta do projeto ($PROJECT_DIR)? [s/N] " apagar
  if [[ "$apagar" =~ ^[sS]([iI][mM])?$ ]]; then
    read -r -p 'Confirmar exclusão definitiva dessa pasta? [s/N] ' confirma
    if [[ "$confirma" =~ ^[sS]([iI][mM])?$ ]]; then
      rm -rf -- "$PROJECT_DIR"
      echo 'Pasta do projeto removida.'
    else
      echo 'Pasta do projeto preservada.'
    fi
  else
    echo 'Pasta do projeto preservada.'
  fi
else
  echo "Pasta $PROJECT_DIR não parece ser a do MV Clipboard: preservada por segurança."
fi
echo 'Desinstalação concluída. O ZIP original foi preservado.'
echo 'O script não altera atalhos de outros aplicativos nem desinstala Node/Electron compartilhados.'
exit 0
