'use strict';

const fs = require('node:fs');
const path = require('node:path');

const raiz = __dirname;
const caminhoIndex = path.join(raiz, 'index.html');
const pastaModulos = path.join(raiz, 'src', 'sfmain');
const pastaScripts = path.join(raiz, 'scripts');

const abertura = '<script type="text/sfmain" id="sfmain">';
const fechamento = '</script>';

const modulos = [
  'dados-clubes-elencos-e-uniformes.js',
  'motor-de-partidas-e-interface-ao-vivo.js',
  'financas-carreira-e-historicos.js',
  'desafios-online-mercado-e-transferencias.js',
  'competicoes-copas-e-selecoes.js',
  'persistencia-objetivos-base-e-eventos.js',
  'clube-comissao-tecnica-ligas-e-editor.js',
  'transmissao-2d-moral-e-prelecao.js'
];

// Limites extraídos da versão original do seu GitHub.
// São divisões sequenciais: nenhuma linha será reordenada.
const limites = [1066, 1842, 2679, 3543, 4804, 5492, 7200];

function parar(mensagem) {
  console.error('\nERRO: ' + mensagem);
  process.exit(1);
}

if (!fs.existsSync(caminhoIndex)) {
  parar('Não encontrei index.html. Abra este arquivo na pasta principal do Superfoot.');
}

const html = fs.readFileSync(caminhoIndex, 'utf8');
const inicioTag = html.indexOf(abertura);

if (inicioTag === -1 || html.indexOf(abertura, inicioTag + abertura.length) !== -1) {
  parar('Não encontrei exatamente um bloco sfmain. Nenhum arquivo foi criado.');
}

const inicioCodigo = inicioTag + abertura.length;
const fimCodigo = html.indexOf(fechamento, inicioCodigo);

if (fimCodigo === -1) {
  parar('Não encontrei o fechamento do bloco sfmain.');
}

const codigoOriginal = html.slice(inicioCodigo, fimCodigo);
const quantidadeLinhas = codigoOriginal.split('\n').length;

if (quantidadeLinhas !== 7662) {
  parar(
    'A versão local do index.html não corresponde à versão analisada. ' +
    'Esperava 7.662 linhas no bloco principal e encontrei ' +
    quantidadeLinhas + '.'
  );
}

// Divide preservando exatamente as quebras de linha originais,
// inclusive quando o Windows utiliza CRLF.
const linhas = codigoOriginal.match(/[^\n]*\n|[^\n]+$/g) || [];

if (linhas.join('') !== codigoOriginal) {
  parar('Não consegui conferir a leitura integral do código original.');
}

if (limites.some((limite) => limite <= 0 || limite >= linhas.length)) {
  parar('Os limites de divisão não correspondem ao arquivo original.');
}

const arquivos = [];
let linhaInicial = 0;

for (let i = 0; i < modulos.length; i++) {
  const linhaFinal = i < limites.length ? limites[i] : linhas.length;
  const conteudo = linhas.slice(linhaInicial, linhaFinal).join('');

  arquivos.push({
    nome: modulos[i],
    conteudo
  });

  linhaInicial = linhaFinal;
}

const codigoReconstruido = arquivos.map((arquivo) => arquivo.conteudo).join('');

if (codigoReconstruido !== codigoOriginal) {
  parar('A conferência falhou: a divisão não reproduziu o código original.');
}

// Não sobrescreve arquivos existentes para proteger edições anteriores.
const caminhosNovos = [
  ...arquivos.map((arquivo) => path.join(pastaModulos, arquivo.nome)),
  path.join(pastaScripts, 'build-sfmain.js'),
  path.join(raiz, 'README-ORGANIZACAO.txt')
];

const existentes = caminhosNovos.filter((arquivo) => fs.existsSync(arquivo));

if (existentes.length > 0) {
  parar(
    'Já existem arquivos que seriam criados. Para não sobrescrever nada, parei:\n' +
    existentes.map((arquivo) => path.relative(raiz, arquivo)).join('\n')
  );
}

const codigoMontador = String.raw`'use strict';

const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..');
const caminhoIndex = path.join(raiz, 'index.html');
const pastaModulos = path.join(raiz, 'src', 'sfmain');

const modulos = [
  'dados-clubes-elencos-e-uniformes.js',
  'motor-de-partidas-e-interface-ao-vivo.js',
  'financas-carreira-e-historicos.js',
  'desafios-online-mercado-e-transferencias.js',
  'competicoes-copas-e-selecoes.js',
  'persistencia-objetivos-base-e-eventos.js',
  'clube-comissao-tecnica-ligas-e-editor.js',
  'transmissao-2d-moral-e-prelecao.js'
];

const abertura = '<script type="text/sfmain" id="sfmain">';
const fechamento = '</script>';

if (!fs.existsSync(caminhoIndex)) {
  throw new Error('Não encontrei index.html na pasta principal.');
}

const html = fs.readFileSync(caminhoIndex, 'utf8');
const inicioTag = html.indexOf(abertura);

if (inicioTag === -1 || html.indexOf(abertura, inicioTag + abertura.length) !== -1) {
  throw new Error('O bloco sfmain não foi encontrado exatamente uma vez.');
}

const inicioCodigo = inicioTag + abertura.length;
const fimCodigo = html.indexOf(fechamento, inicioCodigo);

if (fimCodigo === -1) {
  throw new Error('O fechamento do bloco sfmain não foi encontrado.');
}

const codigoNovo = modulos.map((nome) => {
  const caminho = path.join(pastaModulos, nome);

  if (!fs.existsSync(caminho)) {
    throw new Error('Módulo ausente: ' + nome);
  }

  return fs.readFileSync(caminho, 'utf8');
}).join('');

if (!codigoNovo.trim()) {
  throw new Error('Os módulos estão vazios.');
}

const codigoAtual = html.slice(inicioCodigo, fimCodigo);

if (codigoAtual === codigoNovo) {
  console.log('O index.html já está atualizado. Nada precisou ser alterado.');
  process.exit(0);
}

const backup = caminhoIndex + '.before-modularizacao.bak';

if (!fs.existsSync(backup)) {
  fs.copyFileSync(caminhoIndex, backup);
  console.log('Backup criado: ' + path.basename(backup));
}

const htmlNovo =
  html.slice(0, inicioCodigo) +
  codigoNovo +
  html.slice(fimCodigo);

const temporario = caminhoIndex + '.modularizacao.tmp';

fs.writeFileSync(temporario, htmlNovo, 'utf8');

const conferencia = fs.readFileSync(temporario, 'utf8');
const conferenciaInicio = conferencia.indexOf(abertura) + abertura.length;
const conferenciaFim = conferencia.indexOf(fechamento, conferenciaInicio);

if (conferencia.slice(conferenciaInicio, conferenciaFim) !== codigoNovo) {
  fs.unlinkSync(temporario);
  throw new Error('A conferência falhou. O index.html original foi preservado.');
}

fs.renameSync(temporario, caminhoIndex);

console.log('index.html atualizado com sucesso.');
console.log('Os oito arquivos continuam unidos em um único bloco sfmain.');
console.log('Não foram criadas oito tags script independentes.');
`;

const readme = `SUPERFOOT — ORGANIZAÇÃO DO CÓDIGO
=================================

O QUE FOI FEITO
---------------
O código principal foi dividido em oito arquivos JavaScript.
As partes foram extraídas diretamente do index.html original, mantendo
a ordem e o conteúdo. Esta primeira etapa é uma divisão física do código,
não uma reescrita das funções.

ARQUIVOS-FONTE
--------------
O mapa completo está em MAPA_DE_FUNCIONALIDADES.txt.
O manual para iniciantes está em GUIA_DO_PROJETO_SUPERFOOT.txt.

COMO ENCONTRAR UMA FUNCIONALIDADE
---------------------------------
Use a busca do VS Code (Ctrl + Shift + F) para procurar o nome de uma
função, texto da tela ou comentário. A busca deve incluir a pasta src/sfmain.

COMO ATUALIZAR O INDEX.HTML
---------------------------
Depois de editar e salvar os arquivos, abra o terminal na pasta principal
do projeto e execute:

node scripts/build-sfmain.js

O montador reúne os oito arquivos na ordem correta e atualiza
src/sfmain.bundle.js, carregado pelo index.html.

SEGURANÇA
---------
O jogo depende de funções e variáveis compartilhadas. Por isso, os oito
arquivos NÃO devem ser carregados como oito tags script independentes.

O montador preserva um único bundle externo. Não transforme os arquivos
em várias tags script independentes.

O arquivo organizar-superfoot.js é um extrator legado para uma versão antiga
com código embutido no index.html. Não o execute nesta versão; use
scripts/build-sfmain.js para compilar.

Não apague esse backup até testar o jogo.

IMPORTANTE
----------
Não altere a ordem dos arquivos no montador.
Faça uma mudança por vez e teste o jogo depois de reconstruir o bundle.
`;

fs.mkdirSync(pastaModulos, { recursive: true });
fs.mkdirSync(pastaScripts, { recursive: true });

for (const arquivo of arquivos) {
  fs.writeFileSync(
    path.join(pastaModulos, arquivo.nome),
    arquivo.conteudo,
    'utf8'
  );
}

fs.writeFileSync(
  path.join(pastaScripts, 'build-sfmain.js'),
  codigoMontador,
  'utf8'
);

fs.writeFileSync(
  path.join(raiz, 'README-ORGANIZACAO.txt'),
  readme,
  'utf8'
);

console.log('\nORGANIZAÇÃO CONCLUÍDA!');
console.log('O index.html original NÃO foi alterado.');
console.log('Os oito arquivos foram criados em src/sfmain/:');

for (const arquivo of arquivos) {
  console.log(
    ' - ' + arquivo.nome + ' (' +
    arquivo.conteudo.length.toLocaleString('pt-BR') +
    ' caracteres)'
  );
}

console.log('\nTambém foram criados:');
console.log(' - scripts/build-sfmain.js');
console.log(' - README-ORGANIZACAO.txt');

console.log('\nA divisão foi conferida: o conteúdo dos oito arquivos');
console.log('é idêntico ao código original quando reunido na ordem correta.');