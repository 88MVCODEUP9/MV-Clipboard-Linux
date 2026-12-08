# MV Clipboard — instalação e desinstalação

## Onde guardar o programa

Extraia a pasta do projeto em um local permanente que não seja apagado durante limpezas. Por exemplo, crie `~/Aplicativos/mv-clipboard` dentro da sua pasta pessoal e extraia o conteúdo ali. Também pode usar `/opt/mv-clipboard`, desde que tenha permissão para gravar nessa pasta.

Não execute o programa diretamente de `Downloads`, de uma pasta temporária ou de um ZIP. O instalador cria atalhos que apontam para a localização do projeto; se a pasta for movida ou apagada, esses atalhos deixarão de funcionar. “Raiz do PC” pode significar a pasta `/` do Linux: não extraia o projeto diretamente nela.

## Instalar

Abra um terminal e entre na pasta extraída. Ajuste o caminho abaixo para o local escolhido:

```bash
cd "$HOME/Aplicativos/mv-clipboard"
bash install.sh
```

O instalador configura as dependências necessárias, cria o atalho do aplicativo e habilita a inicialização com a sessão. Se o sistema pedir senha, use a senha da sua conta para as etapas administrativas. Para iniciar manualmente depois:

```bash
"$HOME/.local/bin/mv-clipboard"
```

## Desinstalar

Na pasta do projeto, execute o desinstalador:

```bash
bash 'Caso queira desistalar/remova.sh'
```

Confirme a remoção quando solicitado. O script remove os atalhos e dados locais exclusivos do MV Clipboard, mas não desinstala Node.js ou Electron compartilhados. Ele pergunta separadamente se também deve apagar a pasta do projeto; responda “não” para preservá-la. O ZIP original permanece intacto.

## Depois de mover o projeto

Se mudar a pasta do projeto, execute novamente `bash install.sh` a partir da nova localização para recriar os atalhos com o caminho correto.
