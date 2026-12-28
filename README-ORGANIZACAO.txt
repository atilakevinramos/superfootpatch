SUPERFOOT — ORGANIZAÇÃO DO CÓDIGO
=================================

O código principal continua em oito arquivos JavaScript-fonte, agora com
nomes que descrevem os temas predominantes. O montador os concatena em uma
ordem fixa para preservar variáveis compartilhadas e integrações existentes.

COMECE POR AQUI
---------------
GUIA_DO_PROJETO_SUPERFOOT.txt  Manual para iniciantes.
MAPA_DE_FUNCIONALIDADES.txt   Índice dos sistemas, arquivos e dependências.

COMPILAÇÃO
----------
Edite os arquivos dentro de src/sfmain/ e execute na pasta principal:

npm run build

O mesmo processo pode ser executado com node scripts/build-sfmain.js.
Ele gera src/sfmain.bundle.js, que já é carregado pelo index.html.
Não edite o bundle manualmente.

SEGURANÇA
---------
Não altere a ordem configurada em scripts/build-sfmain.js e não carregue
cada fonte como uma tag script separada. O projeto depende de funções e
variáveis compartilhadas e de integrações executadas em sequência.

organizar-superfoot.js é um extrator legado de uma versão anterior do
projeto; não o execute para compilar a versão atual.

Faça uma mudança por vez, confira o resultado no Git e teste o jogo e os
saves antes de considerar a alteração concluída.
