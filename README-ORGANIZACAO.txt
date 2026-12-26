SUPERFOOT — ORGANIZAÇÃO DO CÓDIGO
=================================

O QUE FOI FEITO
---------------
O código principal foi dividido em oito arquivos JavaScript.
As partes foram extraídas diretamente do index.html original, mantendo
a ordem e o conteúdo. Esta primeira etapa é uma divisão física do código,
não uma reescrita das funções.

ARQUIVOS
--------
src/sfmain/parte-01.js
src/sfmain/parte-02.js
src/sfmain/parte-03.js
src/sfmain/parte-04.js
src/sfmain/parte-05.js
src/sfmain/parte-06.js
src/sfmain/parte-07.js
src/sfmain/parte-08.js

COMO ENCONTRAR UMA FUNCIONALIDADE
---------------------------------
Use a busca do VS Code (Ctrl + Shift + F) para procurar o nome de uma
função, texto da tela ou comentário. A busca deve incluir a pasta src/sfmain.

COMO ATUALIZAR O INDEX.HTML
---------------------------
Depois de editar e salvar os arquivos, abra o terminal na pasta principal
do projeto e execute:

node scripts/build-sfmain.js

O montador reúne os oito arquivos na ordem correta e atualiza o bloco
sfmain do index.html.

SEGURANÇA
---------
O jogo depende de funções e variáveis compartilhadas. Por isso, os oito
arquivos NÃO devem ser carregados como oito tags script independentes.

O montador preserva um único bloco:
<script type="text/sfmain" id="sfmain">

Na primeira alteração efetiva do index.html, o montador cria:
index.html.before-modularizacao.bak

Não apague esse backup até testar o jogo.

IMPORTANTE
----------
Não altere a ordem dos arquivos no montador.
Faça uma mudança por vez e teste o jogo depois de reconstruir o index.html.
