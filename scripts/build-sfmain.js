'use strict';

const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..');
const caminhoIndex = path.join(raiz, 'index.html');
const pastaModulos = path.join(raiz, 'src', 'sfmain');

const modulos = [
  'parte-01.js',
  'parte-02.js',
  'parte-03.js',
  'parte-04.js',
  'parte-05.js',
  'parte-06.js',
  'parte-07.js',
  'parte-08.js'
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
