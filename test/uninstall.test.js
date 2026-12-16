'use strict';
// Roda scripts/setup-gnome.sh e "Caso queira desistalar/remova.sh" de verdade, com gsettings/gnome-shell/gnome-extensions falsos.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const KB = '/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/mv-clipboard/';
const SLOT = `org.gnome.settings-daemon.plugins.media-keys.custom-keybinding:${KB}`;
const UUID = 'mv-clipboard-bridge@mv.local';
const { FAKE_GSETTINGS } = require('./helpers/fake-gsettings');

function sandbox(homeName = 'home') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mvclip-uninst-'));
  const bin = path.join(dir, 'bin');
  const home = path.join(dir, homeName);
  fs.mkdirSync(bin); fs.mkdirSync(home);
  const w = (name, body) => fs.writeFileSync(path.join(bin, name), body, { mode: 0o755 });
  w('gsettings', FAKE_GSETTINGS);
  w('gnome-shell', '#!/bin/sh\necho "GNOME Shell 46.7"\n');
  w('gnome-extensions', '#!/bin/sh\nexit 0\n');
  w('pgrep', '#!/bin/sh\nexit 1\n'); // nunca encerra processos reais durante o teste
  const env = {
    ...process.env, XDG_SESSION_TYPE: 'wayland', HOME: home, PATH: `${bin}:${process.env.PATH}`, FAKE_GS_DB: path.join(dir, 'gs.json'),
    XDG_CONFIG_HOME: path.join(home, '.config'), XDG_DATA_HOME: path.join(home, '.local/share'), XDG_STATE_HOME: path.join(home, '.local/state'),
    XDG_RUNTIME_DIR: path.join(dir, 'run'), MVCLIP_ALLOW_ROOT: '1', // o contêiner de testes pode rodar como root
  };
  delete env.XDG_CACHE_HOME;
  const db = () => JSON.parse(fs.readFileSync(env.FAKE_GS_DB, 'utf8'));
  const setup = (...args) => execFileSync('bash', [path.join(ROOT, 'scripts', 'setup-gnome.sh'), ...args], { env, encoding: 'utf8' });
  return { dir, home, env, db, setup };
}

/** Cópia mínima de um projeto com um nome de pasta qualquer, para o desinstalador poder apagá-la sem tocar no projeto real. */
function fakeProject(parent, name) {
  const p = path.join(parent, name);
  fs.mkdirSync(path.join(p, 'Caso queira desistalar'), { recursive: true });
  fs.writeFileSync(path.join(p, 'package.json'), '{ "name": "mv-clipboard" }\n');
  fs.writeFileSync(path.join(p, 'main.js'), '');
  fs.copyFileSync(path.join(ROOT, 'Caso queira desistalar', 'remova.sh'), path.join(p, 'Caso queira desistalar', 'remova.sh'));
  return p;
}
const uninstall = (s, project, input, ...args) => spawnSync('bash', [path.join(project, 'Caso queira desistalar', 'remova.sh'), ...args], {
  env: s.env, input, encoding: 'utf8',
});

test('setup-gnome guarda o valor original do Super+V uma única vez (reexecutar não sobrescreve)', () => {
  const s = sandbox();
  s.setup();
  const backup = path.join(s.home, '.config/mv-clipboard/toggle-message-tray.orig');
  assert.equal(fs.readFileSync(backup, 'utf8').trim(), "['<Super>v', '<Super>m']");
  s.setup(); // idempotente: o Super+V já está livre, o backup original permanece
  assert.equal(fs.readFileSync(backup, 'utf8').trim(), "['<Super>v', '<Super>m']");
});

test('setup-gnome: HOME com espaço gera comando com aspas no atalho do GNOME', () => {
  const s = sandbox('home com espaco');
  s.setup('--no-extension');
  assert.equal(s.db()[`${SLOT}|command`], `'${s.home}/.local/bin/mv-clipboard-ctl' toggle`);
});

test('remova.sh: devolve o Super+V, remove atalho, extensão, menu, ícone e dados; preserva a pasta se responder não', () => {
  const s = sandbox();
  s.setup();
  const dirs = {
    desktop: path.join(s.home, '.local/share/applications/mv-clipboard.desktop'),
    icon: path.join(s.home, '.local/share/icons/hicolor/512x512/apps/mv-clipboard.png'),
    log: path.join(s.home, '.local/state/mv-clipboard.log'),
    autostart: path.join(s.home, '.config/autostart/mv-clipboard.desktop'),
    history: path.join(s.home, '.config/mv-clipboard/history.json'),
  };
  for (const f of [dirs.desktop, dirs.icon, dirs.log, dirs.autostart, dirs.history]) {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, 'x');
  }
  const outro = path.join(s.home, '.config/autostart/outro-app.desktop');
  fs.writeFileSync(outro, 'x');
  const project = fakeProject(s.dir, 'pasta qualquer, sem o nome do projeto');

  const r = uninstall(s, project, 'n\n', '--yes');
  assert.equal(r.status, 0, r.stderr + r.stdout);

  const db = s.db();
  assert.equal(db['org.gnome.shell.keybindings|toggle-message-tray'], "['<Super>m', '<Super>v']");
  assert.equal(db['org.gnome.settings-daemon.plugins.media-keys|custom-keybindings'], '[]');
  assert.doesNotMatch(db['org.gnome.shell|enabled-extensions'], /mv-clipboard-bridge/);
  for (const f of Object.values(dirs)) assert.ok(!fs.existsSync(f), `deveria ter sido removido: ${f}`);
  assert.ok(!fs.existsSync(path.join(s.home, '.config/mv-clipboard')));
  assert.ok(fs.existsSync(outro), 'não pode tocar em arquivos de outros apps');
  assert.ok(fs.existsSync(project), 'pasta do projeto preservada');
  assert.match(r.stdout, /Super\+V devolvido ao GNOME/);
});

test('remova.sh: apaga a pasta do projeto (qualquer nome) só com dupla confirmação', () => {
  const s = sandbox();
  const project = fakeProject(s.dir, 'area-de-transferncia-linux');

  uninstall(s, project, 's\nn\n', '--yes');         // 1ª sim, confirmação final não
  assert.ok(fs.existsSync(project));
  const r = uninstall(s, project, 's\ns\n', '--yes');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!fs.existsSync(project));
});

test('remova.sh: pasta que não é do MV Clipboard nunca é apagada', () => {
  const s = sandbox();
  const project = fakeProject(s.dir, 'outro-projeto');
  fs.writeFileSync(path.join(project, 'package.json'), '{ "name": "outra-coisa" }\n');
  const r = uninstall(s, project, 's\ns\n', '--yes');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(project));
  assert.match(r.stdout, /preservada por segurança/);
});

test('remova.sh: sem --yes, responder não cancela e não remove nada', () => {
  const s = sandbox();
  s.setup();
  const project = fakeProject(s.dir, 'mv-clipboard');
  const r = uninstall(s, project, 'n\n');
  assert.match(r.stdout, /Cancelado/);
  assert.ok(fs.existsSync(path.join(s.home, '.config/mv-clipboard/toggle-message-tray.orig')));
  assert.ok(s.db()[`${SLOT}|binding`]);
});

test('remova.sh: recusa rodar como root', { skip: process.getuid && process.getuid() !== 0 ? 'só vale como root' : false }, () => {
  const s = sandbox();
  const project = fakeProject(s.dir, 'mv-clipboard');
  delete s.env.MVCLIP_ALLOW_ROOT;
  const r = uninstall(s, project, 's\n', '--yes');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /sem sudo/);
});

test('UUID da extensão no desinstalador é o mesmo do instalador', () => {
  assert.match(fs.readFileSync(path.join(ROOT, 'Caso queira desistalar', 'remova.sh'), 'utf8'), new RegExp(UUID.replace(/\./g, '\\.')));
  assert.match(fs.readFileSync(path.join(ROOT, 'scripts', 'setup-gnome.sh'), 'utf8'), new RegExp(UUID.replace(/\./g, '\\.')));
});
