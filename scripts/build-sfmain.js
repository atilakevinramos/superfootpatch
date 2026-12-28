
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..');
const caminhoIndex = path.join(raiz, 'index.html');
const pastaModulos = path.join(raiz, 'src', 'sfmain');
const caminhoBundle = path.join(raiz, 'src', 'sfmain.bundle.js');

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

const inicioAntigo =
  "function start(){if(started)return;started=true;var s=document.getElementById('sfmain'),n=document.createElement('script');n.textContent=s.textContent;s.remove();document.body.appendChild(n)}";

const inicioNovo = `function start(){
  if(started)return;
  started=true;

  var n=document.createElement('script');
  n.src='src/sfmain.bundle.js';

  n.onerror=function(){
    started=false;

    console.error('Não foi possível carregar src/sfmain.bundle.js');

    var erro=document.getElementById('sfbundle-error');

    if(!erro){
      erro=document.createElement('div');
      erro.id='sfbundle-error';
      erro.textContent='Não foi possível carregar o código principal do Superfoot. Verifique se o arquivo src/sfmain.bundle.js existe.';
      erro.style.cssText='position:fixed;left:5%;right:5%;top:35%;z-index:999999;background:#301515;color:#fff;border:2px solid #e05252;border-radius:12px;padding:20px;font:700 15px sans-serif;text-align:center';
      (document.body||document.documentElement).appendChild(erro);
    }
  };

  document.body.appendChild(n);
}`;

function contar(texto, trecho) {
  return texto.split(trecho).length - 1;
}

function criarBackup(caminho) {
  if (!fs.existsSync(caminho)) {
    return null;
  }

  const backup =
    caminho +
    '.backup-' +
    new Date().toISOString().replace(/[:.]/g, '-');

  fs.copyFileSync(caminho, backup);

  return backup;
}

function gravarArquivo(caminho, conteudo) {
  const temporario = caminho + '.tmp';

  fs.writeFileSync(temporario, conteudo, 'utf8');
  fs.copyFileSync(temporario, caminho);
  fs.unlinkSync(temporario);
}

function conferirFontes(caminhoRaiz, codigoEsperado) {
  const codigoAtual = modulos.map((nome) => {
    const caminho = path.join(caminhoRaiz, 'src', 'sfmain', nome);

    if (!fs.existsSync(caminho)) {
      throw new Error('Arquivo-fonte não encontrado: ' + caminho);
    }

    return fs.readFileSync(caminho, 'utf8');
  }).join('');

  if (codigoAtual !== codigoEsperado) {
    throw new Error(
      'O bundle não corresponde à união ordenada das fontes. ' +
      'Nenhum arquivo foi alterado.'
    );
  }
}

function executar() {
  console.log('');
  console.log('======================================');
  console.log(' SUPERFOOT - ORGANIZADOR DO CODIGO');
  console.log('======================================');
  console.log('');

  if (!fs.existsSync(caminhoIndex)) {
    throw new Error('Não encontrei o arquivo index.html.');
  }

  if (!fs.existsSync(pastaModulos)) {
    throw new Error('Não encontrei a pasta src/sfmain.');
  }

  console.log('1/5 - Lendo os oito arquivos principais...');

  const codigoNovo = modulos.map((nome) => {
    const caminho = path.join(pastaModulos, nome);

    if (!fs.existsSync(caminho)) {
      throw new Error('Arquivo não encontrado: ' + caminho);
    }

    return fs.readFileSync(caminho, 'utf8');
  }).join('');

  if (!codigoNovo.trim()) {
    throw new Error('Os arquivos principais estão vazios.');
  }

  if (codigoNovo.includes('</script>')) {
    throw new Error('Encontrei um fechamento </script> no código-fonte. Nenhum arquivo foi alterado.');
  }

  console.log('   Código reunido: ' + codigoNovo.length.toLocaleString('pt-BR') + ' caracteres.');

  console.log('');
  console.log('2/5 - Conferindo o index.html...');

  let html = fs.readFileSync(caminhoIndex, 'utf8');

  const quantidadeBlocos = contar(html, abertura);

  const jaMigrado =
    quantidadeBlocos === 0 &&
    html.includes("n.src='src/sfmain.bundle.js'");

  if (quantidadeBlocos === 0 && !jaMigrado) {
    throw new Error(
      'Não encontrei o bloco sfmain nem a configuração externa esperada. ' +
      'Nenhuma alteração foi feita.'
    );
  }

  if (quantidadeBlocos > 1) {
    throw new Error('Encontrei mais de um bloco sfmain. Nenhuma alteração foi feita.');
  }

  if (quantidadeBlocos === 1) {
    const inicioTag = html.indexOf(abertura);
    const inicioCodigo = inicioTag + abertura.length;
    const fimCodigo = html.indexOf(fechamento, inicioCodigo);

    if (fimCodigo === -1) {
      throw new Error('Não encontrei o fechamento do bloco sfmain.');
    }

    const codigoAtual = html.slice(inicioCodigo, fimCodigo);

    if (codigoAtual !== codigoNovo) {
      throw new Error(
        'O código dentro do index.html é diferente da união dos oito arquivos. ' +
        'Por segurança, não alterei o index.html.'
      );
    }

    if (contar(html, inicioAntigo) !== 1) {
      throw new Error(
        'Não encontrei exatamente uma função start() original. ' +
        'O index.html foi preservado.'
      );
    }

    console.log('   Código original conferido com os oito arquivos.');
  } else if (jaMigrado) {
    console.log('   O index.html já utiliza o arquivo externo.');
  } else {
    throw new Error(
      'Não encontrei o bloco sfmain nem a configuração externa esperada. ' +
      'Nenhuma alteração foi feita no index.html.'
    );
  }

  console.log('');
  console.log('3/5 - Gerando o arquivo externo...');

  if (!fs.existsSync(path.dirname(caminhoBundle))) {
    fs.mkdirSync(path.dirname(caminhoBundle), { recursive: true });
  }

  const bundleAtual = fs.existsSync(caminhoBundle)
    ? fs.readFileSync(caminhoBundle, 'utf8')
    : null;

  if (bundleAtual !== codigoNovo) {
    gravarArquivo(caminhoBundle, codigoNovo);
    console.log('   Criado/atualizado: src/sfmain.bundle.js');
  } else {
    console.log('   O arquivo externo já está atualizado.');
  }

  conferirFontes(raiz, codigoNovo);

  console.log('');
  console.log('4/5 - Reduzindo o index.html...');

  if (!jaMigrado) {
    const inicioTag = html.indexOf(abertura);
    const inicioCodigo = inicioTag + abertura.length;
    const fimCodigo = html.indexOf(fechamento, inicioCodigo);
    const fimBloco = fimCodigo + fechamento.length;

    let htmlNovo = html.slice(0, inicioTag) +
      '<!-- Código principal carregado de src/sfmain.bundle.js -->' +
      html.slice(fimBloco);

    if (contar(htmlNovo, inicioAntigo) !== 1) {
      throw new Error('A função de inicialização mudou durante a conferência.');
    }

    htmlNovo = htmlNovo.replace(inicioAntigo, inicioNovo);

    if (htmlNovo.includes("getElementById('sfmain')")) {
      throw new Error(
        'Ainda existe uma referência antiga ao bloco sfmain. ' +
        'O index.html original foi preservado.'
      );
    }

    if (!htmlNovo.includes("n.src='src/sfmain.bundle.js'")) {
      throw new Error('A referência ao arquivo externo não foi encontrada.');
    }

    console.log('   Criando backup do index.html...');

    const backupIndex = criarBackup(caminhoIndex);

    if (!backupIndex) {
      throw new Error('Não consegui criar o backup do index.html.');
    }

    console.log('   Backup: ' + path.basename(backupIndex));

    const temporario = caminhoIndex + '.tmp';

    fs.writeFileSync(temporario, htmlNovo, 'utf8');

    const conferencia = fs.readFileSync(temporario, 'utf8');

    if (
      conferencia.includes(abertura) ||
      !conferencia.includes("n.src='src/sfmain.bundle.js'")
    ) {
      fs.unlinkSync(temporario);
      throw new Error('A conferência final falhou. O index original foi preservado.');
    }

    fs.copyFileSync(temporario, caminhoIndex);
    fs.unlinkSync(temporario);

    html = htmlNovo;
  }

  console.log('');
  console.log('5/5 - Conferência final...');

  const tamanhoIndex = fs.statSync(caminhoIndex).size;
  const tamanhoBundle = fs.statSync(caminhoBundle).size;

  console.log('   index.html: ' + (tamanhoIndex / 1024 / 1024).toFixed(2) + ' MB');
  console.log('   sfmain.bundle.js: ' + (tamanhoBundle / 1024 / 1024).toFixed(2) + ' MB');

  console.log('');
  console.log('======================================');
  console.log(' ORGANIZACAO CONCLUIDA!');
  console.log('======================================');
  console.log('');
  console.log('Os oito arquivos-fonte foram preservados e reunidos na ordem configurada.');
  console.log('O código principal agora está em um único arquivo externo.');
  console.log('O carregamento dos saves continua antes da inicialização do jogo.');
  console.log('');
}

try {
  executar();
} catch (erro) {
  console.error('');
  console.error('ERRO: ' + erro.message);
  console.error('');
  console.error('Nenhuma alteração adicional será realizada.');
  process.exitCode = 1;
}
