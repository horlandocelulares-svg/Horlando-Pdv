let db = carregarBanco();
let carrinho = [];

if (!db.categorias) db.categorias = ["Celulares", "Acessórios", "Peças", "Eletrônicos"];
if (!db.subcategorias) db.subcategorias = ["Smartphones", "Capas", "Películas", "Carregadores", "Telas/Baterias"];
if (!db.fornecedores) db.fornecedores = ["Fornecedor Padrão"];
if (!db.camposExtras) db.camposExtras = { produtos: [], clientes: [], os: [], vendas: [], carnes: [] };
['produtos', 'clientes', 'os', 'vendas', 'carnes'].forEach(m => { if (!db.camposExtras[m]) db.camposExtras[m] = []; });
if (!db.configCampos) db.configCampos = {};

const NOMES_MODULOS = {
  clientes: '👥 Clientes',
  produtos: '📦 Produtos',
  os: '🔧 Assistência (O.S.)',
  vendas: '🛒 PDV / Vendas',
  carnes: '📑 Carnês'
};
const CAMPOS_PADRAO = [
  { modulo: 'produtos', key: 'foto', label: 'Foto / Vídeo', labelId: 'lbl-prod-foto', inputId: 'prod-foto', tipo: 'Imagem/Link', visivel: true },
  { modulo: 'produtos', key: 'nome', label: 'Produto / Cód.', labelId: 'lbl-prod-nome', inputId: 'prod-nome', tipo: 'Texto', visivel: true },
  { modulo: 'produtos', key: 'barras', label: 'Código de Barras', labelId: 'lbl-prod-barras', inputId: 'prod-barras', tipo: 'Texto', visivel: true },
  { modulo: 'produtos', key: 'categoria', label: 'Cat. / Subcat.', labelId: 'lbl-prod-categoria', inputId: 'prod-categoria', tipo: 'Lista', visivel: true },
  { modulo: 'produtos', key: 'fornecedor', label: 'Fornecedor', labelId: 'lbl-prod-fornecedor', inputId: 'prod-fornecedor', tipo: 'Lista', visivel: true },
  { modulo: 'produtos', key: 'preco', label: 'Venda', labelId: 'lbl-prod-preco', inputId: 'prod-preco', tipo: 'Moeda', visivel: true },
  { modulo: 'produtos', key: 'carne', label: 'Carnê (Ent. 50%)', labelId: 'lbl-prod-carne', inputId: 'prod-carne', tipo: 'Moeda', visivel: true },
  { modulo: 'produtos', key: 'lucro', label: 'Lucro Un.', labelId: '', inputId: '', tipo: 'Calculado', visivel: true },
  { modulo: 'produtos', key: 'estoque', label: 'Est. Atual/Mín', labelId: 'lbl-prod-estoque', inputId: 'prod-estoque', tipo: 'Número', visivel: true },
  { modulo: 'produtos', key: 'comprar', label: 'Comprar', labelId: '', inputId: '', tipo: 'Calculado', visivel: true },
  { modulo: 'produtos', key: 'vendidos', label: 'Vendidos', labelId: '', inputId: '', tipo: 'Calculado', visivel: true },
  { modulo: 'produtos', key: 'totalVendido', label: 'Total Vendido', labelId: '', inputId: '', tipo: 'Calculado', visivel: true },
  { modulo: 'produtos', key: 'lucroTotal', label: 'Lucro Total', labelId: '', inputId: '', tipo: 'Calculado', visivel: true },
  { modulo: 'produtos', key: 'detalhes', label: 'Detalhes / Obs.', labelId: 'lbl-prod-detalhes', inputId: 'prod-detalhes', tipo: 'Texto', visivel: false }
];
CAMPOS_PADRAO.push(
  { modulo: 'clientes', key: 'id', label: 'ID', labelId: '', inputId: '', tipo: 'Auto', visivel: true },
  { modulo: 'clientes', key: 'foto', label: 'Foto', labelId: 'lbl-cli-foto', inputId: 'cli-foto', tipo: 'Imagem', visivel: true },
  { modulo: 'clientes', key: 'nome', label: 'Nome / Apelido', labelId: 'lbl-cli-nome', inputId: 'cli-nome', tipo: 'Texto', visivel: true },
  { modulo: 'clientes', key: 'contatos', label: 'Contatos / Insta', labelId: 'lbl-cli-whats1', inputId: 'cli-whats1', tipo: 'Links', visivel: true },
  { modulo: 'clientes', key: 'docs', label: 'CPF / RG / Nasc.', labelId: 'lbl-cli-cpf', inputId: 'cli-cpf', tipo: 'Texto/Data', visivel: true },
  { modulo: 'clientes', key: 'endereco', label: 'Endereço / Cidade', labelId: 'lbl-cli-endereco', inputId: 'cli-endereco', tipo: 'Texto', visivel: true },
  { modulo: 'clientes', key: 'profissao', label: 'Profissão / Salário', labelId: 'lbl-cli-profissao', inputId: 'cli-profissao', tipo: 'Texto/Moeda', visivel: true },
  { modulo: 'clientes', key: 'limite', label: 'Limite', labelId: 'lbl-cli-limite', inputId: 'cli-limite', tipo: 'Moeda', visivel: true },
  { modulo: 'clientes', key: 'historico', label: 'Produtos Comprados', labelId: '', inputId: '', tipo: 'Histórico', visivel: true },
  { modulo: 'clientes', key: 'totalInvestido', label: 'Total Investido', labelId: '', inputId: '', tipo: 'Calculado', visivel: true },
  { modulo: 'clientes', key: 'lucroTotal', label: 'Lucro Total', labelId: '', inputId: '', tipo: 'Calculado', visivel: true },
  { modulo: 'clientes', key: 'obs', label: 'Observações', labelId: 'lbl-cli-obs', inputId: 'cli-obs', tipo: 'Texto', visivel: false }
);
CAMPOS_PADRAO.push(
  { modulo: 'os', key: 'id', label: 'O.S.', labelId: '', inputId: '', tipo: 'Auto', visivel: true },
  { modulo: 'os', key: 'cliente', label: 'Cliente', labelId: '', inputId: '', tipo: 'Lista', visivel: true },
  { modulo: 'os', key: 'aparelho', label: 'Aparelho', labelId: 'lbl-os-aparelho', inputId: 'os-aparelho', tipo: 'Texto', visivel: true },
  { modulo: 'os', key: 'defeito', label: 'Defeito', labelId: 'lbl-os-defeito', inputId: 'os-defeito', tipo: 'Texto', visivel: true },
  { modulo: 'os', key: 'valor', label: 'Valor', labelId: 'lbl-os-valor', inputId: 'os-valor', tipo: 'Moeda', visivel: true },
  { modulo: 'os', key: 'status', label: 'Status', labelId: '', inputId: '', tipo: 'Lista', visivel: true },
  { modulo: 'vendas', key: 'data', label: 'Data', labelId: '', inputId: '', tipo: 'Data', visivel: true },
  { modulo: 'vendas', key: 'cliente', label: 'Cliente', labelId: '', inputId: '', tipo: 'Lista', visivel: true },
  { modulo: 'vendas', key: 'itens', label: 'Itens Vendidos', labelId: '', inputId: '', tipo: 'Texto', visivel: true },
  { modulo: 'vendas', key: 'pagamento', label: 'Pagamento', labelId: '', inputId: '', tipo: 'Lista', visivel: true },
  { modulo: 'vendas', key: 'total', label: 'Total', labelId: '', inputId: '', tipo: 'Moeda', visivel: true },
  { modulo: 'vendas', key: 'lucro', label: 'Lucro', labelId: '', inputId: '', tipo: 'Moeda', visivel: true },
  { modulo: 'carnes', key: 'cliente', label: 'Cliente', labelId: '', inputId: '', tipo: 'Texto', visivel: true },
  { modulo: 'carnes', key: 'parcela', label: 'Parcela', labelId: '', inputId: '', tipo: 'Texto', visivel: true },
  { modulo: 'carnes', key: 'vencimento', label: 'Vencimento', labelId: '', inputId: '', tipo: 'Data', visivel: true },
  { modulo: 'carnes', key: 'valor', label: 'Valor', labelId: '', inputId: '', tipo: 'Moeda', visivel: true },
  { modulo: 'carnes', key: 'status', label: 'Status', labelId: '', inputId: '', tipo: 'Status', visivel: true }
);
const TEXTOS_AJUDA = {
  dashboard: "📊 <strong>Dashboard:</strong> Resumo financeiro em tempo real: faturamento, lucro estimado, carnês a receber, O.S. abertas, últimas vendas e estoque baixo.",
  pdv: "🛒 <strong>PDV / Vendas:</strong> Adicione itens ao carrinho, escolha o cliente (mostrando ranking de pagamentos e dívidas) e a forma de pagamento.",
  os: "🔧 <strong>Assistência (O.S.):</strong> Cadastre aparelhos para conserto, veja a situação financeira do cliente, mude o status e imprima o comprovante.",
  carne: "📑 <strong>Carnês:</strong> Controle das parcelas do crediário. Clique em Receber para dar baixa nas parcelas pagas.",
  produtos: "📦 <strong>Produtos:</strong> Cadastre produtos com foto, vídeo, código de barras, preços à vista/carnê, estoque mínimo e lucro automático.",
  clientes: "👥 <strong>Clientes:</strong> Veja no topo quem mais paga, quem menos paga e quem está devendo no carnê, além do selo de dívida ao lado de cada cliente.",
  catalogo: "🌐 <strong>Catálogo Online:</strong> Vitrine rápida dos produtos disponíveis em estoque para mostrar ao cliente ou enviar no WhatsApp.",
  editor: "🛠️ <strong>Editor de Programa & IA:</strong> Dê comandos para a IA ou use os controles manuais para criar campos/colunas em qualquer tela, renomear campos, mudar cores ou fazer backup."
};

window.onload = () => {
  if (db.temaCor) aplicarTemaSistema(db.temaCor);
  atualizarTudo();
};

function mostrarAjuda(tela) {
  const modal = document.getElementById('modal-ajuda');
  document.getElementById('ajuda-titulo').innerText = "❓ Guia Rápido da Ferramenta";
  document.getElementById('ajuda-texto').innerHTML = TEXTOS_AJUDA[tela] || "";
  modal.style.display = 'block';
  modal.scrollIntoView({ behavior: 'smooth' });
}

function fecharAjuda() {
  document.getElementById('modal-ajuda').style.display = 'none';
}
function mudarTela(nomeTela, btn) {
  fecharAjuda();
  document.querySelectorAll('.tela').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const telaAlvo = document.getElementById('tela-' + nomeTela);
  if (telaAlvo) telaAlvo.classList.add('active');
  if (btn) btn.classList.add('active');
  atualizarTudo();
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function lerImagem(inputElement, fotoAtual = null) {
  return new Promise((resolve) => {
    const arquivo = inputElement.files[0];
    if (!arquivo) {
      resolve(fotoAtual || "https://flaticon.com");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.readAsDataURL(arquivo);
  });
}

function gerenciarLista(tipo, acao) {
  const mapaSelect = { categorias: 'prod-categoria', subcategorias: 'prod-subcategoria', fornecedores: 'prod-fornecedor' };
  const mapaNome = { categorias: 'Categoria', subcategorias: 'Subcategoria', fornecedores: 'Fornecedor' };
  const select = document.getElementById(mapaSelect[tipo]);
  const lista = db[tipo];

  if (acao === 'add') {
    const novo = prompt(`Digite o nome do(a) novo(a) ${mapaNome[tipo]}:`);
    if (novo && novo.trim()) {
      lista.push(novo.trim());
      salvarBanco(db);
      atualizarTudo();
      select.value = novo.trim();
    }
  } else if (acao === 'edit') {
    const atual = select.value;
    if (!atual) return;
    const editado = prompt(`Editar ${mapaNome[tipo]}:`, atual);
    if (editado && editado.trim()) {
      const idx = lista.indexOf(atual);
      if (idx !== -1) lista[idx] = editado.trim();
      salvarBanco(db);
      atualizarTudo();
      select.value = editado.trim();
    }
  }
}
function getConfigPadrao(modulo, key) {
  const padrao = CAMPOS_PADRAO.find(c => c.modulo === modulo && c.key === key);
  const salvo = db.configCampos[`${modulo}_${key}`] || {};
  return {
    ...padrao,
    label: salvo.label || padrao.label,
    dica: salvo.dica !== undefined ? salvo.dica : '',
    visivel: salvo.visivel !== undefined ? salvo.visivel : padrao.visivel
  };
}

function aplicarConfiguracoesCampos() {
  CAMPOS_PADRAO.forEach(c => {
    const cfg = getConfigPadrao(c.modulo, c.key);
    if (cfg.labelId) {
      const lbl = document.getElementById(cfg.labelId);
      if (lbl) lbl.innerText = cfg.label + ':';
    }
    if (cfg.inputId && cfg.dica) {
      const inp = document.getElementById(cfg.inputId);
      if (inp) inp.placeholder = cfg.dica;
    }
  });

  ['produtos', 'clientes', 'os', 'vendas'].forEach(modulo => {
    const container = document.getElementById(`campos-dinamicos-${modulo}`);
    if (!container) return;
    const valoresAtuais = {};
    container.querySelectorAll('input').forEach(inp => { valoresAtuais[inp.id] = inp.value; });

    const extras = db.camposExtras[modulo] || [];
    container.innerHTML = extras.map(ext => {
      const inputType = ext.tipo === 'moeda' ? 'number' : ext.tipo;
      const stepAttr = ext.tipo === 'moeda' ? 'step="0.01"' : '';
      const idCampo = `extra-${modulo}-${ext.id}`;
      return `<div><label>${ext.label}:</label><input type="${inputType}" ${stepAttr} id="${idCampo}" placeholder="${ext.dica || ''}" value="${valoresAtuais[idCampo] || ''}"></div>`;
    }).join('');
  });
}
function criarCampoNoEditor() {
  const modulo = document.getElementById('ed-novo-modulo').value;
  const label = document.getElementById('ed-novo-nome').value.trim();
  const tipo = document.getElementById('ed-novo-tipo').value;
  const dica = document.getElementById('ed-novo-dica').value.trim();

  if (!label) {
    alert("Digite o nome do novo campo / coluna!");
    return;
  }

  db.camposExtras[modulo].push({ id: 'c_' + Date.now(), label, tipo, dica, visivel: true });
  document.getElementById('ed-novo-nome').value = '';
  document.getElementById('ed-novo-dica').value = '';
  salvarBanco(db);
  atualizarTudo();
  alert(`Campo "${label}" criado com sucesso em ${NOMES_MODULOS[modulo]}!`);
}

function editarCampoNoEditor(modulo, keyOuId, isExtra) {
  if (isExtra) {
    const campo = db.camposExtras[modulo].find(c => c.id === keyOuId);
    if (!campo) return;
    const novoNome = prompt("Novo nome para o campo/coluna:", campo.label);
    if (novoNome && novoNome.trim()) campo.label = novoNome.trim();
    const novaDica = prompt("Texto de dica dentro do campo:", campo.dica || '');
    if (novaDica !== null) campo.dica = novaDica.trim();
  } else {
    const cfg = getConfigPadrao(modulo, keyOuId);
    const novoNome = prompt("Novo nome para o campo/coluna:", cfg.label);
    if (novoNome && novoNome.trim()) db.configCampos[`${modulo}_${keyOuId}`] = { ...cfg, label: novoNome.trim() };
    if (cfg.inputId) {
      const atualDica = document.getElementById(cfg.inputId)?.placeholder || '';
      const novaDica = prompt("Texto de dica dentro do campo:", atualDica);
      if (novaDica !== null) {
        const atualObj = db.configCampos[`${modulo}_${keyOuId}`] || cfg;
        db.configCampos[`${modulo}_${keyOuId}`] = { ...atualObj, dica: novaDica.trim() };
      }
    }
  }
  salvarBanco(db);
  atualizarTudo();
}
function alternarVisibilidadeColuna(modulo, keyOuId, isExtra) {
  if (isExtra) {
    const campo = db.camposExtras[modulo].find(c => c.id === keyOuId);
    if (campo) campo.visivel = !campo.visivel;
  } else {
    const cfg = getConfigPadrao(modulo, keyOuId);
    db.configCampos[`${modulo}_${keyOuId}`] = { ...cfg, visivel: !cfg.visivel };
  }
  salvarBanco(db);
  atualizarTudo();
}

function excluirCampoExtra(modulo, id) {
  if (confirm("Deseja excluir este campo personalizado?")) {
    db.camposExtras[modulo] = db.camposExtras[modulo].filter(c => c.id !== id);
    salvarBanco(db);
    atualizarTudo();
  }
}

function editarValorExtraTabela(modulo, registroId, campoId, labelCampo) {
  const mapaLista = { clientes: db.clientes, produtos: db.produtos, os: db.ordensServico, vendas: db.vendas, carnes: db.carnes };
  const item = (mapaLista[modulo] || []).find(r => r.id === registroId);
  if (!item) return;
  if (!item.extras) item.extras = {};
  const novoVal = prompt(`Editar "${labelCampo}":`, item.extras[campoId] || '');
  if (novoVal !== null) {
    item.extras[campoId] = novoVal;
    salvarBanco(db);
    atualizarTudo();
  }
}
function renderizarEditor() {
  const tbody = document.getElementById('tabela-editor-campos');
  if (!tbody) return;
  const filtroMod = document.getElementById('ed-filtro-modulo')?.value || '';
  const busca = normalizarTexto(document.getElementById('ed-busca')?.value || '');

  let todos = [];
  CAMPOS_PADRAO.forEach(c => {
    const cfg = getConfigPadrao(c.modulo, c.key);
    todos.push({ modulo: c.modulo, id: c.key, label: cfg.label, tipo: c.tipo, visivel: cfg.visivel, isExtra: false });
  });
  Object.keys(NOMES_MODULOS).forEach(mod => {
    (db.camposExtras[mod] || []).forEach(ext => {
      const nomesTipo = { text: 'Texto', number: 'Número', moeda: 'Moeda (R$)', date: 'Data' };
      todos.push({ modulo: mod, id: ext.id, label: ext.label, tipo: nomesTipo[ext.tipo] || ext.tipo, visivel: ext.visivel !== false, isExtra: true });
    });
  });

  const filtrados = todos.filter(item => {
    if (filtroMod && item.modulo !== filtroMod) return false;
    if (busca && !normalizarTexto(item.label + ' ' + NOMES_MODULOS[item.modulo]).includes(busca)) return false;
    return true;
  });

  tbody.innerHTML = filtrados.map(item => `<tr>
    <td><strong>${NOMES_MODULOS[item.modulo]}</strong></td>
    <td><strong>${item.label}</strong></td>
    <td>${item.tipo}</td>
    <td>${item.isExtra ? '<span style="color:#16a34a;font-weight:bold;">Personalizado</span>' : '<span style="color:#64748b;">Padrão</span>'}</td>
    <td><button class="btn-pequeno" onclick="alternarVisibilidadeColuna('${item.modulo}', '${item.id}', ${item.isExtra})">${item.visivel ? '👁️ Visível' : '🚫 Oculta'}</button></td>
    <td style="white-space:nowrap;">
      <button class="btn-pequeno" onclick="editarCampoNoEditor('${item.modulo}', '${item.id}', ${item.isExtra})">✏️ Editar</button>
      ${item.isExtra ? `<button class="btn-pequeno" onclick="excluirCampoExtra('${item.modulo}', '${item.id}')" style="background:#fee2e2;color:#dc2626;">🗑️</button>` : ''}
    </td>
  </tr>`).join('') || '<tr><td colspan="6" style="text-align:center;">Nenhum campo encontrado.</td></tr>';
}
function calcularCamposProduto(alterouCarne = false) {
  const custo = parseFloat(document.getElementById('prod-custo').value) || 0;
  const venda = parseFloat(document.getElementById('prod-preco').value) || 0;
  const valorCarne = parseFloat(document.getElementById('prod-carne').value) || 0;
  const estAtual = parseInt(document.getElementById('prod-estoque').value) || 0;
  const estMin = parseInt(document.getElementById('prod-estoque-min').value) || 0;

  if (alterouCarne) document.getElementById('prod-entrada-carne').value = (valorCarne / 2).toFixed(2);
  document.getElementById('prod-lucro-previa').value = formatarMoeda(venda - custo);
  document.getElementById('prod-qtd-comprar').value = estMin > estAtual ? (estMin - estAtual) : 0;
}

function abrirFormProduto(produtoEdit = null) {
  aplicarConfiguracoesCampos();
  const box = document.getElementById('box-form-produto');
  box.style.display = 'block';
  const extras = db.camposExtras.produtos || [];

  if (produtoEdit) {
    document.getElementById('titulo-form-produto').innerText = "Editar Produto: " + produtoEdit.nome;
    document.getElementById('prod-edit-id').value = produtoEdit.id;
    document.getElementById('prod-video').value = produtoEdit.video || '';
    document.getElementById('prod-nome').value = produtoEdit.nome || '';
    document.getElementById('prod-barras').value = produtoEdit.barras || '';
    document.getElementById('prod-categoria').value = produtoEdit.categoria || db.categorias[0];
    document.getElementById('prod-subcategoria').value = produtoEdit.subcategoria || db.subcategorias[0];
    document.getElementById('prod-fornecedor').value = produtoEdit.fornecedor || db.fornecedores[0];
    document.getElementById('prod-custo').value = produtoEdit.custo || 0;
    document.getElementById('prod-preco').value = produtoEdit.preco || 0;
    document.getElementById('prod-carne').value = produtoEdit.carne || produtoEdit.preco || 0;
    document.getElementById('prod-entrada-carne').value = produtoEdit.entradaCarne || 0;
    document.getElementById('prod-estoque').value = produtoEdit.estoque || 0;
    document.getElementById('prod-estoque-min').value = produtoEdit.estoqueMin || 2;
    document.getElementById('prod-detalhes').value = produtoEdit.detalhes || '';
    extras.forEach(ext => {
      const el = document.getElementById(`extra-produtos-${ext.id}`);
      if (el) el.value = (produtoEdit.extras && produtoEdit.extras[ext.id]) || '';
    });
  } else {
    document.getElementById('titulo-form-produto').innerText = "Novo Produto";
    document.getElementById('prod-edit-id').value = '';
    ['prod-nome','prod-video','prod-barras','prod-custo','prod-preco','prod-carne','prod-detalhes','prod-foto'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('prod-entrada-carne').value = 0;
    document.getElementById('prod-estoque').value = 1;
    document.getElementById('prod-estoque-min').value = 2;
    extras.forEach(ext => {
      const el = document.getElementById(`extra-produtos-${ext.id}`);
      if (el) el.value = '';
    });
  }
  calcularCamposProduto(false);
  box.scrollIntoView({ behavior: 'smooth' });
}
function fecharFormProduto() {
  document.getElementById('box-form-produto').style.display = 'none';
  document.getElementById('prod-edit-id').value = '';
}

function editarProduto(id) {
  const prod = db.produtos.find(p => p.id === id);
  if (prod) abrirFormProduto(prod);
}

function excluirProduto(id) {
  if (confirm("Tem certeza que deseja excluir este produto?")) {
    db.produtos = db.produtos.filter(p => p.id !== id);
    salvarBanco(db);
    atualizarTudo();
  }
}

async function salvarProduto() {
  const editId = document.getElementById('prod-edit-id').value;
  const nome = document.getElementById('prod-nome').value.trim();
  const video = document.getElementById('prod-video').value.trim();
  const barras = document.getElementById('prod-barras').value.trim();
  const categoria = document.getElementById('prod-categoria').value;
  const subcategoria = document.getElementById('prod-subcategoria').value;
  const fornecedor = document.getElementById('prod-fornecedor').value;
  const custo = parseFloat(document.getElementById('prod-custo').value) || 0;
  const preco = parseFloat(document.getElementById('prod-preco').value) || 0;
  const carne = parseFloat(document.getElementById('prod-carne').value) || preco;
  const entradaCarne = parseFloat(document.getElementById('prod-entrada-carne').value) || (carne / 2);
  const estoque = parseInt(document.getElementById('prod-estoque').value) || 0;
  const estoqueMin = parseInt(document.getElementById('prod-estoque-min').value) || 0;
  const detalhes = document.getElementById('prod-detalhes').value.trim();

  if (!nome || preco <= 0) {
    alert("Preencha o Nome e o Valor de Venda!");
    return;
  }

  const extrasObj = {};
  (db.camposExtras.produtos || []).forEach(ext => {
    const el = document.getElementById(`extra-produtos-${ext.id}`);
    if (el) extrasObj[ext.id] = el.value;
  });

  if (editId) {
    const prod = db.produtos.find(p => p.id === Number(editId));
    if (prod) {
      const foto = await lerImagem(document.getElementById('prod-foto'), prod.foto);
      Object.assign(prod, { nome, video, barras, categoria, subcategoria, fornecedor, custo, preco, carne, entradaCarne, estoque, estoqueMin, detalhes, foto, extras: { ...(prod.extras || {}), ...extrasObj } });
    }
    alert("Produto atualizado com sucesso!");
  } else {
    const foto = await lerImagem(document.getElementById('prod-foto'));
    db.produtos.push({ id: Date.now(), nome, video, barras, categoria, subcategoria, fornecedor, custo, preco, carne, entradaCarne, estoque, estoqueMin, detalhes, foto, extras: extrasObj, qtdVendidas: 0, totalVendidoGeral: 0, lucroTotalQuantidades: 0 });
    alert("Produto cadastrado com sucesso!");
  }

  salvarBanco(db);
  fecharFormProduto();
  atualizarTudo();
}
function abrirFormCliente(clienteEdit = null) {
  aplicarConfiguracoesCampos();
  const box = document.getElementById('box-form-cliente');
  box.style.display = 'block';
  const extras = db.camposExtras.clientes || [];

  if (clienteEdit) {
    document.getElementById('titulo-form-cliente').innerText = "Editar Cliente: " + clienteEdit.nome;
    document.getElementById('cli-edit-id').value = clienteEdit.id;
    document.getElementById('cli-id-display').value = clienteEdit.id;
    document.getElementById('cli-nome').value = clienteEdit.nome || '';
    document.getElementById('cli-whats1').value = clienteEdit.whats1 || clienteEdit.telefone || '';
    document.getElementById('cli-whats2').value = clienteEdit.whats2 || '';
    document.getElementById('cli-instagram').value = clienteEdit.instagram || '';
    document.getElementById('cli-cpf').value = clienteEdit.cpf || '';
    document.getElementById('cli-rg').value = clienteEdit.rg || '';
    document.getElementById('cli-nascimento').value = clienteEdit.nascimento || '';
    document.getElementById('cli-endereco').value = clienteEdit.endereco || '';
    document.getElementById('cli-cidade').value = clienteEdit.cidade || '';
    document.getElementById('cli-profissao').value = clienteEdit.profissao || '';
    document.getElementById('cli-salario').value = clienteEdit.salario || 0;
    document.getElementById('cli-limite').value = clienteEdit.limite || 0;
    document.getElementById('cli-obs').value = clienteEdit.obs || '';
    extras.forEach(ext => {
      const el = document.getElementById(`extra-clientes-${ext.id}`);
      if (el) el.value = (clienteEdit.extras && clienteEdit.extras[ext.id]) || '';
    });
  } else {
    document.getElementById('titulo-form-cliente').innerText = "Novo Cliente";
    document.getElementById('cli-edit-id').value = '';
    const proximoId = db.clientes.length > 0 ? Math.max(...db.clientes.map(c => c.id)) + 1 : 1;
    document.getElementById('cli-id-display').value = proximoId;
    ['cli-nome','cli-whats1','cli-whats2','cli-instagram','cli-cpf','cli-rg','cli-nascimento','cli-endereco','cli-cidade','cli-profissao','cli-obs','cli-foto'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('cli-salario').value = 0;
    document.getElementById('cli-limite').value = 0;
    extras.forEach(ext => {
      const el = document.getElementById(`extra-clientes-${ext.id}`);
      if (el) el.value = '';
    });
  }
  box.scrollIntoView({ behavior: 'smooth' });
}
function fecharFormCliente() {
  document.getElementById('box-form-cliente').style.display = 'none';
  document.getElementById('cli-edit-id').value = '';
}

function editarCliente(id) {
  const cli = db.clientes.find(c => c.id === id);
  if (cli) abrirFormCliente(cli);
}

function excluirCliente(id) {
  if (confirm("Tem certeza que deseja excluir este cliente?")) {
    db.clientes = db.clientes.filter(c => c.id !== id);
    salvarBanco(db);
    atualizarTudo();
  }
}

async function salvarCliente() {
  const editId = document.getElementById('cli-edit-id').value;
  const nome = document.getElementById('cli-nome').value.trim();
  const whats1 = document.getElementById('cli-whats1').value.trim();
  const whats2 = document.getElementById('cli-whats2').value.trim();
  const instagram = document.getElementById('cli-instagram').value.trim();
  const cpf = document.getElementById('cli-cpf').value.trim();
  const rg = document.getElementById('cli-rg').value.trim();
  const nascimento = document.getElementById('cli-nascimento').value;
  const endereco = document.getElementById('cli-endereco').value.trim();
  const cidade = document.getElementById('cli-cidade').value.trim();
  const profissao = document.getElementById('cli-profissao').value.trim();
  const salario = parseFloat(document.getElementById('cli-salario').value) || 0;
  const limite = parseFloat(document.getElementById('cli-limite').value) || 0;
  const obs = document.getElementById('cli-obs').value.trim();

  if (!nome) {
    alert("Informe o Nome / Apelido do cliente!");
    return;
  }

  const extrasObj = {};
  (db.camposExtras.clientes || []).forEach(ext => {
    const el = document.getElementById(`extra-clientes-${ext.id}`);
    if (el) extrasObj[ext.id] = el.value;
  });

  if (editId) {
    const cli = db.clientes.find(c => c.id === Number(editId));
    if (cli) {
      const foto = await lerImagem(document.getElementById('cli-foto'), cli.foto);
      Object.assign(cli, { nome, telefone: whats1, whats1, whats2, instagram, cpf, rg, nascimento, endereco, cidade, profissao, salario, limite, obs, foto, extras: { ...(cli.extras || {}), ...extrasObj } });
    }
    alert("Cliente atualizado com sucesso!");
  } else {
    const foto = await lerImagem(document.getElementById('cli-foto'));
    const proximoId = db.clientes.length > 0 ? Math.max(...db.clientes.map(c => c.id)) + 1 : 1;
    db.clientes.push({ id: proximoId, nome, telefone: whats1, whats1, whats2, instagram, cpf, rg, nascimento, endereco, cidade, profissao, salario, limite, obs, foto, extras: extrasObj, totalInvestido: 0, lucroEmpresa: 0, comprasPeriodo: 0, historicoProdutos: [] });
    alert("Cliente cadastrado com sucesso!");
  }

  salvarBanco(db);
  fecharFormCliente();
  atualizarTudo();
}

function toggleParcelas() {
  const forma = document.getElementById('pdv-pagamento').value;
  document.getElementById('box-parcelas').style.display = (forma === 'Carnê') ? 'block' : 'none';
}

function adicionarAoCarrinho() {
  const prodId = Number(document.getElementById('pdv-produto').value);
  const qtd = Number(document.getElementById('pdv-qtd').value);
  const produto = db.produtos.find(p => p.id === prodId);
  if (!produto || qtd <= 0) return;
  if (produto.estoque < qtd) {
    alert("Estoque insuficiente! Disponível: " + produto.estoque);
    return;
  }
  carrinho.push({
    produtoId: produto.id, nome: produto.nome, custo: produto.custo, preco: produto.preco,
    carne: produto.carne || produto.preco,
    entradaCarne: produto.entradaCarne || ((produto.carne || produto.preco) / 2), qtd
  });
  renderizarCarrinho();
}

function removerDoCarrinho(index) {
  carrinho.splice(index, 1);
  renderizarCarrinho();
}

function renderizarCarrinho() {
  const tbody = document.getElementById('pdv-carrinho');
  tbody.innerHTML = '';
  let total = 0;
  carrinho.forEach((item, index) => {
    const sub = item.preco * item.qtd;
    total += sub;
    tbody.innerHTML += `<tr><td>${item.nome}</td><td>${item.qtd}</td><td>${formatarMoeda(sub)}</td><td><button class="btn-pequeno" onclick="removerDoCarrinho(${index})">X</button></td></tr>`;
  });
  document.getElementById('pdv-total').innerText = formatarMoeda(total);
}

function finalizarVenda() {
  if (carrinho.length === 0) {
    alert("Adicione itens ao carrinho!");
    return;
  }
  const clienteId = Number(document.getElementById('pdv-cliente').value);
  const cliente = db.clientes.find(c => c.id === clienteId);
  const pagamento = document.getElementById('pdv-pagamento').value;
  const parcelas = Number(document.getElementById('pdv-parcelas').value);

  const extrasVenda = {};
  (db.camposExtras.vendas || []).forEach(ext => {
    const el = document.getElementById(`extra-vendas-${ext.id}`);
    if (el) { extrasVenda[ext.id] = el.value; el.value = ''; }
  });

  let totalVenda = 0, totalCarne = 0, totalEntrada = 0, custoTotal = 0, resumoItens = [];
  carrinho.forEach(item => {
    totalVenda += item.preco * item.qtd;
    totalCarne += (item.carne || item.preco) * item.qtd;
    totalEntrada += (item.entradaCarne || ((item.carne || item.preco) / 2)) * item.qtd;
    custoTotal += item.custo * item.qtd;
    resumoItens.push(`${item.qtd}x ${item.nome}`);
  });

  const valorFinal = (pagamento === 'Carnê') ? totalCarne : totalVenda;
  if (pagamento === 'Carnê' && cliente && cliente.limite > 0 && valorFinal > cliente.limite) {
    if (!confirm(`Valor (${formatarMoeda(valorFinal)}) ultrapassa o limite (${formatarMoeda(cliente.limite)}). Continuar?`)) return;
  }

  if (cliente && !cliente.historicoProdutos) cliente.historicoProdutos = [];

  carrinho.forEach(item => {
    const unitarioAplicado = (pagamento === 'Carnê') ? (item.carne || item.preco) : item.preco;
    const subTotal = unitarioAplicado * item.qtd;
    const subLucro = (unitarioAplicado - item.custo) * item.qtd;
    const prod = db.produtos.find(p => p.id === item.produtoId);

    if (prod) {
      prod.estoque -= item.qtd;
      prod.qtdVendidas = (prod.qtdVendidas || 0) + item.qtd;
      prod.totalVendidoGeral = (prod.totalVendidoGeral || 0) + subTotal;
      prod.lucroTotalQuantidades = (prod.lucroTotalQuantidades || 0) + subLucro;
    }

    if (cliente) {
      let regProd = cliente.historicoProdutos.find(h => h.produtoId === item.produtoId);
      if (regProd) {
        regProd.qtd += item.qtd;
        regProd.totalInvestido += subTotal;
        regProd.lucroGerado += subLucro;
        regProd.valorUnitario = unitarioAplicado;
        if (prod && prod.foto) regProd.foto = prod.foto;
      } else {
        cliente.historicoProdutos.push({
          produtoId: item.produtoId, nome: item.nome,
          foto: prod ? prod.foto : "https://flaticon.com",
          valorUnitario: unitarioAplicado, qtd: item.qtd, totalInvestido: subTotal, lucroGerado: subLucro
        });
      }
    }
  });

  const lucroVenda = valorFinal - custoTotal;
  if (cliente) {
    cliente.totalInvestido = (cliente.totalInvestido || 0) + valorFinal;
    cliente.lucroEmpresa = (cliente.lucroEmpresa || 0) + lucroVenda;
    cliente.comprasPeriodo = (cliente.comprasPeriodo || 0) + 1;
  }

  const vendaId = Date.now();
  db.vendas.push({
    id: vendaId, data: new Date().toLocaleDateString('pt-BR'),
    clienteNome: cliente ? cliente.nome : "Cliente Balcão",
    itensTexto: resumoItens.join(', '), total: valorFinal, lucro: lucroVenda, pagamento, extras: extrasVenda
  });

  if (pagamento === 'Carnê') {
    const saldoRestante = valorFinal - totalEntrada;
    const valorParcela = saldoRestante / parcelas;
    if (totalEntrada > 0) {
      db.carnes.push({
        id: vendaId, clienteNome: cliente ? cliente.nome : "Cliente Balcão",
        parcela: 'Entrada (50%)', vencimento: new Date().toLocaleDateString('pt-BR'),
        valor: totalEntrada, pago: true, extras: {}
      });
    }
    for (let i = 1; i <= parcelas; i++) {
      const venc = new Date();
      venc.setMonth(venc.getMonth() + i);
      db.carnes.push({
        id: vendaId + i, clienteNome: cliente ? cliente.nome : "Cliente Balcão",
        parcela: `${i}/${parcelas}`, vencimento: venc.toLocaleDateString('pt-BR'),
        valor: valorParcela, pago: false, extras: {}
      });
    }
  }

  carrinho = [];
  salvarBanco(db);
  renderizarCarrinho();
  atualizarTudo();
  alert("Venda realizada com sucesso!");
}

function baixarParcela(id) {
  const parcela = db.carnes.find(c => c.id === id);
  if (parcela) {
    parcela.pago = true;
    salvarBanco(db);
    atualizarTudo();
  }
}

function salvarOS() {
  const clienteId = Number(document.getElementById('os-cliente').value);
  const cliente = db.clientes.find(c => c.id === clienteId);
  const aparelho = document.getElementById('os-aparelho').value.trim();
  const defeito = document.getElementById('os-defeito').value.trim();
  const valor = parseFloat(document.getElementById('os-valor').value) || 0;
  if (!aparelho || !defeito) {
    alert("Preencha o aparelho e o defeito!");
    return;
  }

  const extrasOS = {};
  (db.camposExtras.os || []).forEach(ext => {
    const el = document.getElementById(`extra-os-${ext.id}`);
    if (el) { extrasOS[ext.id] = el.value; el.value = ''; }
  });

  db.ordensServico.push({
    id: Math.floor(1000 + Math.random() * 9000),
    clienteNome: cliente ? cliente.nome : "Cliente Balcão",
    aparelho, defeito, valor, status: "Em Análise", extras: extrasOS
  });
  salvarBanco(db);
  document.getElementById('os-aparelho').value = '';
  document.getElementById('os-defeito').value = '';
  document.getElementById('os-valor').value = '';
  atualizarTudo();
}

function mudarStatusOS(id, novoStatus) {
  const os = db.ordensServico.find(o => o.id === id);
  if (os) {
    os.status = novoStatus;
    salvarBanco(db);
    atualizarTudo();
  }
}

function imprimirOS(id) {
  const os = db.ordensServico.find(o => o.id === id);
  if (!os) return;
  const extrasHtml = (db.camposExtras.os || []).map(ext => {
    const val = os.extras && os.extras[ext.id];
    return val ? `<p><strong>${ext.label}:</strong> ${formatarValorExtra(val, ext.tipo)}</p>` : '';
  }).join('');
  const janela = window.open('', '', 'width=400,height=500');
  janela.document.write(`<h2>HORLANDO CELULARES - O.S. #${os.id}</h2><hr><p><strong>Cliente:</strong> ${os.clienteNome}</p><p><strong>Aparelho:</strong> ${os.aparelho}</p><p><strong>Defeito:</strong> ${os.defeito}</p>${extrasHtml}<p><strong>Valor:</strong> ${formatarMoeda(os.valor)}</p><p><strong>Status:</strong> ${os.status}</p><hr><p>Assinatura: _________________________</p>`);
  janela.print();
}

function formatarLinkWhats(numero) {
  if (!numero) return '-';
  if (numero.startsWith('http')) return `<a href="${numero}" target="_blank" style="color:#16a34a;font-weight:bold;text-decoration:none;">💬 Abrir WhatsApp</a>`;
  const limpo = numero.replace(/\D/g, '');
  if (!limpo) return numero;
  const comDDI = limpo.length <= 11 ? '55' + limpo : limpo;
  return `<a href="https://wa.me{comDDI}" target="_blank" style="color:#16a34a;font-weight:bold;text-decoration:none;">💬 ${numero}</a>`;
}

function formatarLinkInsta(insta) {
  if (!insta) return '-';
  const limpo = insta.trim();
  const url = limpo.startsWith('http') ? limpo : `https://instagram.com{limpo.replace('@', '')}`;
  return `<a href="${url}" target="_blank" style="color:#e1306c;font-weight:bold;text-decoration:none;">📸 ${limpo}</a>`;
}

function formatarLinkVideo(link) {
  if (!link) return '';
  const url = link.startsWith('http') ? link : `https://${link}`;
  return `<br><a href="${url}" target="_blank" style="display:inline-block;margin-top:4px;background:#ef4444;color:#fff;padding:2px 6px;border-radius:4px;font-size:11px;text-decoration:none;font-weight:bold;">▶️ Vídeo</a>`;
}

function normalizarTexto(txt) {
  return String(txt || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

function formatarValorExtra(valor, tipo) {
  if (valor === undefined || valor === null || valor === '') return '-';
  if (tipo === 'moeda') return formatarMoeda(valor);
  if (tipo === 'date' && String(valor).includes('-')) return valor.split('-').reverse().join('/');
  return valor;
}

function renderizarCelulaExtra(modulo, registroId, ext, valAtual) {
  const exibicao = formatarValorExtra(valAtual, ext.tipo);
  const lblLimpo = ext.label.replace(/'/g, '');
  return `<td onclick="editarValorExtraTabela('${modulo}', ${registroId}, '${ext.id}', '${lblLimpo}')" title="Clique para editar" style="cursor:pointer;">${exibicao} ✏️</td>`;
}

function filtrarProdutos() {
  const termo = normalizarTexto(document.getElementById('busca-produtos')?.value);
  const catFiltro = document.getElementById('filtro-prod-categoria')?.value || '';
  const subFiltro = document.getElementById('filtro-prod-subcategoria')?.value || '';

  return db.produtos.filter(p => {
    if (catFiltro && p.categoria !== catFiltro) return false;
    if (subFiltro && p.subcategoria !== subFiltro) return false;
    if (!termo) return true;
    const extrasStr = p.extras ? Object.values(p.extras).join(' ') : '';
    const dados = [p.nome, p.barras, p.id, p.categoria, p.subcategoria, p.detalhes, extrasStr].join(' ');
    return normalizarTexto(dados).includes(termo);
  });
}

function filtrarClientes() {
  const raw = (document.getElementById('busca-clientes')?.value || '').trim();
  const termo = normalizarTexto(raw);
  if (!termo) return db.clientes;
  const num = raw.replace(/\D/g, '');
  return db.clientes.filter(c => {
    const cpfLimpo = (c.cpf || '').replace(/\D/g, '');
    const extrasStr = c.extras ? Object.values(c.extras).join(' ') : '';
    const dados = [c.id, '#' + c.id, c.nome, c.cpf, cpfLimpo, c.obs, extrasStr].join(' ');
    const okTxt = normalizarTexto(dados).includes(termo);
    const okNum = num.length > 0 && (cpfLimpo.includes(num) || String(c.id) === num);
    return okTxt || okNum;
  });
}

function calcularDividaCliente(clienteNome) {
  const nomeNorm = normalizarTexto(clienteNome);
  return (db.carnes || [])
    .filter(c => !c.pago && normalizarTexto(c.clienteNome) === nomeNorm)
    .reduce((acc, c) => acc + Number(c.valor || 0), 0);
}

function obterResumoFinanceiroClientes() {
  return db.clientes.map(c => {
    const nomeNorm = normalizarTexto(c.nome);
    const parcelasCliente = (db.carnes || []).filter(
      car => normalizarTexto(car.clienteNome) === nomeNorm
    );
    const temCarne = parcelasCliente.length > 0;
    const totalPagoCarne = parcelasCliente
      .filter(car => car.pago)
      .reduce((acc, car) => acc + Number(car.valor || 0), 0);
    const divida = parcelasCliente
      .filter(car => !car.pago)
      .reduce((acc, car) => acc + Number(car.valor || 0), 0);

    return {
      ...c,
      temCarne,
      divida,
      totalPago: totalPagoCarne
    };
  });
}

function atualizarPainelRankingClientes() {
  const ulMais = document.getElementById('lista-clientes-mais-pagam');
  const ulMenos = document.getElementById('lista-clientes-menos-pagam');
  const ulDev = document.getElementById('lista-clientes-devendo');
  if (!ulMais || !ulMenos || !ulDev) return;

  const listaCarne = obterResumoFinanceiroClientes().filter(c => c.temCarne);

  const maisPagam = [...listaCarne]
    .sort((a, b) => b.totalPago - a.totalPago)
    .slice(0, 5);
  ulMais.innerHTML = maisPagam.map((c, idx) => `
    <li style="display:flex; justify-content:space-between; align-items:center;">
      <span><strong>${idx + 1}º ${c.nome}</strong></span>
      <span style="color:#16a34a; font-weight:bold;">${formatarMoeda(c.totalPago)}</span>
    </li>
  `).join('') || '<li>Nenhum cliente com carnê ainda.</li>';

  const menosPagam = [...listaCarne]
    .sort((a, b) => a.totalPago - b.totalPago)
    .slice(0, 5);
  ulMenos.innerHTML = menosPagam.map((c, idx) => `
    <li style="display:flex; justify-content:space-between; align-items:center;">
      <span><strong>${idx + 1}º ${c.nome}</strong></span>
      <span style="color:#64748b; font-weight:bold;">${formatarMoeda(c.totalPago)}</span>
    </li>
  `).join('') || '<li>Nenhum cliente com carnê ainda.</li>';

  const devendo = listaCarne
    .filter(c => c.divida > 0)
    .sort((a, b) => b.divida - a.divida);
  ulDev.innerHTML = devendo.map(c => `
    <li style="display:flex; justify-content:space-between; align-items:center;">
      <span><strong>${c.nome}</strong></span>
      <span style="background:#fee2e2; color:#dc2626; padding:2px 8px; border-radius:6px; font-weight:bold;">
        Deve: ${formatarMoeda(c.divida)}
      </span>
    </li>
  `).join('') || '<li style="color:#16a34a;">✅ Nenhum cliente devendo no carnê!</li>';
}


function mostrarResumoClienteSelecionado(tela) {
  const selectEl = document.getElementById(tela === 'pdv' ? 'pdv-cliente' : 'os-cliente');
  const boxEl = document.getElementById(tela === 'pdv' ? 'resumo-cliente-pdv' : 'resumo-cliente-os');
  if (!selectEl || !boxEl) return;

  const clienteId = Number(selectEl.value);
  const lista = obterResumoFinanceiroClientes().sort((a, b) => b.totalPago - a.totalPago);
  const idx = lista.findIndex(c => c.id === clienteId);
  const cli = lista[idx];

  if (!cli) { boxEl.innerHTML = ''; return; }

  const posicao = idx + 1;
  const totalClientes = lista.length;
  const tagRanking = posicao === 1
    ? '🏆 1º que mais paga'
    : (posicao === totalClientes && totalClientes > 1 ? `📉 ${posicao}º (menos paga)` : `📊 ${posicao}º pagador`);

  const corBorda = cli.divida > 0 ? '#dc2626' : '#16a34a';
  const fundo = cli.divida > 0 ? '#fef2f2' : '#f0fdf4';
  const statusDivida = cli.divida > 0
    ? `<span style="color:#dc2626; font-weight:bold;">🚨 Devendo: ${formatarMoeda(cli.divida)}</span>`
    : `<span style="color:#16a34a; font-weight:bold;">✅ Em dia (Sem dívidas)</span>`;

  boxEl.innerHTML = `
    <div style="background:${fundo}; border-left:4px solid ${corBorda}; padding:8px 10px; border-radius:6px; font-size:12px; line-height:1.5;">
      <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
        <strong>${tagRanking}</strong>
        <span>${statusDivida}</span>
      </div>
      <div style="color:#334155; margin-top:2px;">
        Já pagou: <strong style="color:#16a34a;">${formatarMoeda(cli.totalPago)}</strong> | 
        Limite: <strong>${formatarMoeda(cli.limite || 0)}</strong>
      </div>
    </div>
  `;
}

function renderizarSecaoProdutosEVendas() {
  const preencherSelect = (id, lista, textoPadrao = '') => {
    const el = document.getElementById(id);
    if (!el) return;
    const selecionado = el.value;
    const opcoes = textoPadrao ? [`<option value="">${textoPadrao}</option>`] : [];
    el.innerHTML = opcoes.concat(lista.map(item => `<option value="${item}">${item}</option>`)).join('');
    if (lista.includes(selecionado)) el.value = selecionado;
  };

  preencherSelect('prod-categoria', db.categorias);
  preencherSelect('prod-subcategoria', db.subcategorias);
  preencherSelect('prod-fornecedor', db.fornecedores);
  preencherSelect('filtro-prod-categoria', db.categorias, 'Todas Categorias');
  preencherSelect('filtro-prod-subcategoria', db.subcategorias, 'Todas Subcategorias');

  const selProd = document.getElementById('pdv-produto');
  if (selProd) {
    selProd.innerHTML = db.produtos
      .map(p => `<option value="${p.id}">${p.nome} (${formatarMoeda(p.preco)} | Est: ${p.estoque})</option>`)
      .join('');
  }

  const listaResumo = obterResumoFinanceiroClientes().sort((a, b) => b.totalPago - a.totalPago);
  const opcoesClientes = listaResumo.map((c, idx) => {
    const infoDivida = c.divida > 0 ? `🚨 Deve ${formatarMoeda(c.divida)}` : '✅ Em dia';
    return `<option value="${c.id}">${idx + 1}º ${c.nome} | Pago: ${formatarMoeda(c.totalPago)} | ${infoDivida}</option>`;
  }).join('');

  ['pdv-cliente', 'os-cliente'].forEach(idSel => {
    const sel = document.getElementById(idSel);
    if (sel) {
      const valAtual = sel.value;
      sel.innerHTML = opcoesClientes;
      if (valAtual) sel.value = valAtual;
    }
  });

  mostrarResumoClienteSelecionado('pdv');
  mostrarResumoClienteSelecionado('os');

  const colsPadraoVen = CAMPOS_PADRAO.filter(c => c.modulo === 'vendas' && getConfigPadrao('vendas', c.key).visivel);
  const colsExtrasVen = (db.camposExtras.vendas || []).filter(e => e.visivel !== false);
  const theadVen = document.getElementById('thead-vendas');
  if (theadVen) {
    const thV1 = colsPadraoVen.map(c => `<th>${getConfigPadrao('vendas', c.key).label}</th>`).join('');
    const thV2 = colsExtrasVen.map(e => `<th>${e.label}</th>`).join('');
    theadVen.innerHTML = `<tr>${thV1}${thV2}</tr>`;
  }
  const tbodyVendas = document.getElementById('tabela-vendas-pdv');
  if (tbodyVendas) {
    tbodyVendas.innerHTML = db.vendas.slice().reverse().map(v => {
      const celVen = {
        data: `<td>${v.data}</td>`, cliente: `<td><strong>${v.clienteNome}</strong></td>`,
        itens: `<td><small>${v.itensTexto || 'Venda registrada'}</small></td>`, pagamento: `<td>${v.pagamento}</td>`,
        total: `<td style="color:#16a34a;font-weight:bold;">${formatarMoeda(v.total)}</td>`,
        lucro: `<td style="color:#2563eb;font-weight:bold;">${formatarMoeda(v.lucro)}</td>`
      };
      const tdV1 = colsPadraoVen.map(c => celVen[c.key] || '').join('');
      const tdV2 = colsExtrasVen.map(e => renderizarCelulaExtra('vendas', v.id, e, v.extras && v.extras[e.id])).join('');
      return `<tr>${tdV1}${tdV2}</tr>`;
    }).join('') || `<tr><td colspan="${colsPadraoVen.length + colsExtrasVen.length}">Nenhuma venda realizada ainda.</td></tr>`;
  }

  const colsPadraoProd = CAMPOS_PADRAO.filter(c => c.modulo === 'produtos' && c.key !== 'barras' && getConfigPadrao('produtos', c.key).visivel);
  const colsExtrasProd = (db.camposExtras.produtos || []).filter(e => e.visivel !== false);
  const theadProd = document.getElementById('thead-produtos');
  if (theadProd) {
    const thP1 = colsPadraoProd.map(c => `<th>${getConfigPadrao('produtos', c.key).label}</th>`).join('');
    const thP2 = colsExtrasProd.map(e => `<th>${e.label}</th>`).join('');
    theadProd.innerHTML = `<tr>${thP1}${thP2}<th>Ações</th></tr>`;
  }
  document.getElementById('tabela-produtos').innerHTML = filtrarProdutos().map(p => {
    const lucroUn = (p.preco || 0) - (p.custo || 0);
    const estMin = p.estoqueMin || 0;
    const qtdComprar = estMin > p.estoque ? (estMin - p.estoque) : 0;
    const valCarne = p.carne || p.preco;
    const entCarne = p.entradaCarne || (valCarne / 2);

    const celProd = {
      foto: `<td><img src="${p.foto}" class="thumb">${formatarLinkVideo(p.video)}</td>`,
      nome: `<td><strong>${p.nome}</strong><br><small style="color:#64748b">Cód: ${p.barras || '-'}</small></td>`,
      categoria: `<td>${p.categoria}<br><small>${p.subcategoria || ''}</small></td>`,
      fornecedor: `<td>${p.fornecedor || '-'}</td>`,
      preco: `<td><strong>${formatarMoeda(p.preco)}</strong></td>`,
      carne: `<td>${formatarMoeda(valCarne)}<br><small style="color:#ea580c">Ent: ${formatarMoeda(entCarne)}</small></td>`,
      lucro: `<td style="color:#16a34a;font-weight:bold;">${formatarMoeda(lucroUn)}</td>`,
      estoque: `<td>${p.estoque} / <small>${estMin}</small></td>`,
      comprar: `<td style="color:${qtdComprar > 0 ? '#ea580c' : '#64748b'};font-weight:bold;">${qtdComprar} un.</td>`,
      vendidos: `<td>${p.qtdVendidas || 0}</td>`,
      totalVendido: `<td>${formatarMoeda(p.totalVendidoGeral || 0)}</td>`,
      lucroTotal: `<td style="color:#2563eb;font-weight:bold;">${formatarMoeda(p.lucroTotalQuantidades || 0)}</td>`,
      detalhes: `<td><small>${p.detalhes || '-'}</small></td>`
    };
    const tdP1 = colsPadraoProd.map(c => celProd[c.key] || '').join('');
    const tdP2 = colsExtrasProd.map(e => renderizarCelulaExtra('produtos', p.id, e, p.extras && p.extras[e.id])).join('');
    return `<tr>
      ${tdP1}${tdP2}
      <td style="white-space:nowrap;">
        <button class="btn-p onclick="editarProduto(${p.id})" title="Editar">✏️</button>
        <button class="btn-pequeno" onclick="excluirProduto(${p.id})" title="Excluir" style="background:#fee2e2;color:#dc2626;">🗑️</button>
      </td>
    </tr>`;
  }).join('') || `<tr><td colspan="${colsPadraoProd.length + colsExtrasProd.length + 1}" style="text-align:center;color:#64748b;">Nenhum produto encontrado.</td></tr>`;
}

function renderizarSecaoClientes() {
  atualizarPainelRankingClientes();

  const colsPadraoCli = CAMPOS_PADRAO.filter(c => c.modulo === 'clientes' && getConfigPadrao('clientes', c.key).visivel);
  const colsExtrasCli = (db.camposExtras.clientes || []).filter(e => e.visivel !== false);
  const theadCli = document.getElementById('thead-clientes');
  if (theadCli) {
    const thC1 = colsPadraoCli.map(c => `<th>${getConfigPadrao('clientes', c.key).label}</th>`).join('');
    const thC2 = colsExtrasCli.map(e => `<th>${e.label}</th>`).join('');
    theadCli.innerHTML = `<tr>${thC1}<th>Situação / Dívida</th>${thC2}<th>Ações</th></tr>`;
  }

  const ordemFiltro = document.getElementById('filtro-cli-status')?.value || 'todos';
  let listaCliFiltrada = filtrarClientes().map(c => {
    const divida = calcularDividaCliente(c.nome);
    const totalPago = Math.max(0, Number(c.totalInvestido || 0) - divida);
    return { ...c, divida, totalPago };
  });

  if (ordemFiltro === 'devendo') listaCliFiltrada = listaCliFiltrada.filter(c => c.divida > 0).sort((a, b) => b.divida - a.divida);
  if (ordemFiltro === 'mais_pagam') listaCliFiltrada.sort((a, b) => b.totalPago - a.totalPago);
  if (ordemFiltro === 'menos_pagam') listaCliFiltrada.sort((a, b) => a.totalPago - b.totalPago);

  document.getElementById('tabela-clientes').innerHTML = listaCliFiltrada.map(c => {
    const listaProdutosHtml = (c.historicoProdutos && c.historicoProdutos.length > 0)
      ? c.historicoProdutos.map(h => `
          <div style="display:flex; align-items:center; gap:8px; background:#f8fafc; padding:6px; border-radius:6px; margin-bottom:5px; border:1px solid #e2e8f0; min-width:240px;">
            <img src="${h.foto}" class="thumb" style="width:36px; height:36px;">
            <div style="font-size:12px; line-height:1.3;">
              <strong>${h.nome}</strong> (${formatarMoeda(h.valorUnitario)})<br>
              Qtd: <strong>${h.qtd} un.</strong> | Invest.: <span style="color:#16a34a;font-weight:bold;">${formatarMoeda(h.totalInvestido)}</span><br>
              Lucro Prod.: <span style="color:#2563eb;font-weight:bold;">${formatarMoeda(h.lucroGerado)}</span>
            </div>
          </div>
        `).join('')
      : '<small style="color:#94a3b8;">Nenhuma compra ainda</small>';

    const badgeDivida = c.divida > 0
      ? `<span style="display:inline-block; background:#fee2e2; color:#dc2626; padding:4px 8px; border-radius:6px; font-weight:bold; white-space:nowrap;">🚨 Devendo ${formatarMoeda(c.divida)}</span><br><small style="color:#16a34a;">Já pagou: ${formatarMoeda(c.totalPago)}</small>`
      : `<span style="display:inline-block; background:#dcfce7; color:#16a34a; padding:4px 8px; border-radius:6px; font-weight:bold; white-space:nowrap;">✅ Em dia</span><br><small style="color:#64748b;">Pago: ${formatarMoeda(c.totalPago)}</small>`;

    const celCli = {
      id: `<td><strong>#${c.id}</strong></td>`,
      foto: `<td><img src="${c.foto}" class="thumb"></td>`,
      nome: `<td><strong>${c.nome}</strong></td>`,
      contatos: `<td>W1: ${formatarLinkWhats(c.whats1 || c.telefone)}<br><small>W2: ${formatarLinkWhats(c.whats2)} | ${formatarLinkInsta(c.instagram)}</small></td>`,
      docs: `<td>CPF: ${c.cpf || '-'}<br><small>RG: ${c.rg || '-'} | Nasc: ${c.nascimento || '-'}</small></td>`,
      endereco: `<td>${c.endereco || '-'}<br><small>${c.cidade || ''}</small></td>`,
      profissao: `<td>${c.profissao || '-'}<br><small>Salário: ${formatarMoeda(c.salario || 0)}</small></td>`,
      limite: `<td style="color:#ea580c;font-weight:bold;">${formatarMoeda(c.limite || 0)}</td>`,
      historico: `<td>${listaProdutosHtml}</td>`,
      totalInvestido: `<td style="color:#16a34a;font-weight:bold;font-size:15px;">${formatarMoeda(c.totalInvestido || 0)}</td>`,
      lucroTotal: `<td style="color:#2563eb;font-weight:bold;font-size:15px;">${formatarMoeda(c.lucroEmpresa || 0)}</td>`,
      obs: `<td><small>${c.obs || '-'}</small></td>`
    };
    const tdC1 = colsPadraoCli.map(col => celCli[col.key] || '').join('');
    const tdC2 = colsExtrasCli.map(e => renderizarCelulaExtra('clientes', c.id, e, c.extras && c.extras[e.id])).join('');
    return `<tr>
      ${tdC1}<td>${badgeDivida}</td>${tdC2}
      <td style="white-space:nowrap;">
        <button class="btn-pequeno" onclick="editarCliente(${c.id})" title="Editar">✏️</button>
        <button class="btn-pequeno" onclick="excluirCliente(${c.id})" title="Excluir" style="background:#fee2e2;color:#dc2626;">🗑️</button>
      </td>
    </tr>`;
  }).join('') || `<tr><td colspan="${colsPadraoCli.length + colsExtrasCli.length + 2}" style="text-align:center;color:#64748b;">Nenhum cliente encontrado.</td></tr>`;
}

function renderizarSecaoCarnesEOS() {
  const colsPadraoCar = CAMPOS_PADRAO.filter(c => c.modulo === 'carnes' && getConfigPadrao('carnes', c.key).visivel);
  const colsExtrasCar = (db.camposExtras.carnes || []).filter(e => e.visivel !== false);
  const theadCar = document.getElementById('thead-carnes');
  if (theadCar) {
    const thCa1 = colsPadraoCar.map(c => `<th>${getConfigPadrao('carnes', c.key).label}</th>`).join('');
    const thCa2 = colsExtrasCar.map(e => `<th>${e.label}</th>`).join('');
    theadCar.innerHTML = `<tr>${thCa1}${thCa2}<th>Ação</th></tr>`;
  }
  document.getElementById('tabela-carnes').innerHTML = db.carnes.map(c => {
    const celCar = {
      cliente: `<td>${c.clienteNome}</td>`, parcela: `<td>${c.parcela}</td>`,
      vencimento: `<td>${c.vencimento}</td>`, valor: `<td>${formatarMoeda(c.valor)}</td>`,
      status: `<td>${c.pago ? '✅ Pago' : '⏳ Pendente'}</td>`
    };
    const tdCa1 = colsPadraoCar.map(col => celCar[col.key] || '').join('');
    const tdCa2 = colsExtrasCar.map(e => renderizarCelulaExtra('carnes', c.id, e, c.extras && c.extras[e.id])).join('');
    return `<tr>${tdCa1}${tdCa2}<td>${!c.pago ? `<button class="btn-pagar" onclick="baixarParcela(${c.id})">Receber</button>` : '-'}</td></tr>`;
  }).join('');

  const colsPadraoOS = CAMPOS_PADRAO.filter(c => c.modulo === 'os' && getConfigPadrao('os', c.key).visivel);
  const colsExtrasOS = (db.camposExtras.os || []).filter(e => e.visivel !== false);
  const theadOS = document.getElementById('thead-os');
  if (theadOS) {
    const thO1 = colsPadraoOS.map(c => `<th>${getConfigPadrao('os', c.key).label}</th>`).join('');
    const thO2 = colsExtrasOS.map(e => `<th>${e.label}</th>`).join('');
    theadOS.innerHTML = `<tr>${thO1}${thO2}<th>Ações</th></tr>`;
  }
  document.getElementById('tabela-os').innerHTML = db.ordensServico.map(os => {
    const celOS = {
      id: `<td>#${os.id}</td>`, cliente: `<td>${os.clienteNome}</td>`,
      aparelho: `<td>${os.aparelho}</td>`, defeito: `<td>${os.defeito}</td>`,
      valor: `<td>${formatarMoeda(os.valor)}</td>`,
      status: `<td><select onchange="mudarStatusOS(${os.id}, this.value)">
        <option ${os.status === 'Em Análise' ? 'selected' : ''}>Em Análise</option>
        <option ${os.status === 'Pronto' ? 'selected' : ''}>Pronto</option>
        <option ${os.status === 'Entregue' ? 'selected' : ''}>Entregue</option>
      </select></td>`
    };
    const tdO1 = colsPadraoOS.map(col => celOS[col.key] || '').join('');
    const tdO2 = colsExtrasOS.map(e => renderizarCelulaExtra('os', os.id, e, os.extras && os.extras[e.id])).join('');
    return `<tr>${tdO1}${tdO2}<td><button class="btn-pequeno" onclick="imprimirOS(${os.id})">🖨️ Imprimir</button></td></tr>`;
  }).join('');
}

function atualizarTudo() {
  aplicarConfiguracoesCampos();
  renderizarSecaoProdutosEVendas();
  renderizarSecaoClientes();
  renderizarSecaoCarnesEOS();
  atualizarDashboard();
  renderizarCatalogo();
  renderizarEditor();
}

function atualizarDashboard() {
  const faturamentoVendas = db.vendas.reduce((acc, v) => acc + v.total, 0);
  const faturamentoOS = db.ordensServico.filter(o => o.status === 'Entregue').reduce((acc, o) => acc + o.valor, 0);
  const lucroVendas = db.vendas.reduce((acc, v) => acc + v.lucro, 0) + faturamentoOS;
  const totalCarnePendente = db.carnes.filter(c => !c.pago).reduce((acc, c) => acc + c.valor, 0);
  const osAbertas = db.ordensServico.filter(o => o.status !== 'Entregue').length;

  document.getElementById('dash-faturamento').innerText = formatarMoeda(faturamentoVendas + faturamentoOS);
  document.getElementById('dash-lucro').innerText = formatarMoeda(lucroVendas);
  document.getElementById('dash-carne').innerText = formatarMoeda(totalCarnePendente);
  document.getElementById('dash-os').innerText = osAbertas;

  document.getElementById('lista-ultimas-vendas').innerHTML = db.vendas.slice(-5).reverse().map(v => `
    <li><strong>${v.data}</strong> - ${v.clienteNome} (${v.pagamento}): <strong>${formatarMoeda(v.total)}</strong></li>
  `).join('') || '<li>Nenhuma venda registrada ainda.</li>';

  document.getElementById('lista-estoque-baixo').innerHTML = db.produtos
    .filter(p => p.estoque <= (p.estoqueMin || 3))
    .map(p => `<li>⚠️ ${p.nome} - Atual: <strong>${p.estoque}</strong> (Mín: ${p.estoqueMin || 3})</li>`)
    .join('') || '<li>Estoque em dia!</li>';
}

function renderizarCatalogo() {
  const campoBusca = document.getElementById('busca-catalogo');
  const termo = (campoBusca ? campoBusca.value : '').toLowerCase();
  const filtrados = db.produtos.filter(p => p.nome.toLowerCase().includes(termo) && p.estoque > 0);

  document.getElementById('grid-catalogo').innerHTML = filtrados.map(p => {
    const textoWhats = encodeURIComponent('Olá! Tenho interesse no produto: ' + p.nome + ' - ' + formatarMoeda(p.preco));
    return `
      <div class="produto-card">
        <img src="${p.foto}" alt="${p.nome}">
        <div class="produto-info">
          <div>
            <small style="color:#64748b">${p.categoria} ${p.subcategoria ? '• ' + p.subcategoria : ''}</small>
            <h4>${p.nome}</h4>
            <small style="color:#475569">${p.detalhes || ''}</small>
          </div>
          <div>
            <div class="produto-preco">${formatarMoeda(p.preco)}</div>
            <a class="btn-whats" target="_blank" href="https://wa.me{textoWhats}">Pedir no WhatsApp</a>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function usarExemploIA(texto) {
  const inp = document.getElementById('ia-comando-input');
  if (inp) { inp.value = texto; executarComandoIA(); }
}

function registrarLogIA(usuarioTxt, respostaIA) {
  const box = document.getElementById('ia-historico-box');
  if (!box) return;
  box.innerHTML = `<div style="margin-bottom:6px; padding-bottom:6px; border-bottom:1px solid #f1f5f9;"><div style="color:#475569;">👤 <strong>Você:</strong> ${usuarioTxt}</div><div style="color:#5b21b6;">🤖 <strong>IA:</strong> ${respostaIA}</div></div>` + box.innerHTML;
}

function aplicarTemaSistema(corNome) {
  const temas = { azul: { bg: '#1e293b', btn: '#2563eb' }, verde: { bg: '#064e3b', btn: '#16a34a' }, roxo: { bg: '#3b0764', btn: '#7c3aed' }, laranja: { bg: '#7c2d12', btn: '#ea580c' }, vermelho: { bg: '#7f1d1d', btn: '#dc2626' }, escuro: { bg: '#09090b', btn: '#3f3f46' } };
  const escolhido = temas[corNome];
  if (!escolhido) return false;
  db.temaCor = corNome;
  const sidebar = document.querySelector('.sidebar');
  if (sidebar) sidebar.style.background = escolhido.bg;
  document.querySelectorAll('.btn-primario').forEach(b => { if (!b.style.background) b.style.background = escolhido.btn; });
  return true;
}

function detectarModuloIA(textoNorm) {
  if (textoNorm.includes('cliente')) return 'clientes';
  if (textoNorm.includes('produto')) return 'produtos';
  if (textoNorm.includes('os') || textoNorm.includes('ordem') || textoNorm.includes('assistencia')) return 'os';
  if (textoNorm.includes('venda') || textoNorm.includes('pdv')) return 'vendas';
  if (textoNorm.includes('carne') || textoNorm.includes('crediario')) return 'carnes';
  return null;
}

function fazerBackupSistema() {
  const dadosStr = JSON.stringify(db, null, 2);
  const blob = new Blob([dadosStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-horlando-celulares-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function executarComandoIA() {
  const inp = document.getElementById('ia-comando-input');
  const original = (inp?.value || '').trim();
  if (!original) return;
  inp.value = '';
  const norm = normalizarTexto(original);

  if (norm.includes('backup') || norm.includes('exportar')) {
    fazerBackupSistema();
    registrarLogIA(original, 'Backup gerado e baixado com sucesso! 💾');
    return;
  }

  if (norm.includes('cor') || norm.includes('tema')) {
    const corAchada = ['azul', 'verde', 'roxo', 'laranja', 'vermelho', 'escuro'].find(c => norm.includes(c));
    if (corAchada && aplicarTemaSistema(corAchada)) {
      salvarBanco(db);
      registrarLogIA(original, `Tema alterado para <strong>${corAchada.toUpperCase()}</strong>! 🎨`);
      return;
    }
    registrarLogIA(original, 'Cores disponíveis: <strong>azul, verde, roxo, laranja, vermelho ou escuro</strong>.');
    return;
  }

  const matchLista = original.match(/(?:criar|adicionar)\s+(categoria|subcategoria|fornecedor)\s+(.+)/i);
  if (matchLista) {
    const tipoSing = normalizarTexto(matchLista[1]);
    const nomeItem = matchLista[2].trim();
    const mapa = { categoria: 'categorias', subcategoria: 'subcategorias', fornecedor: 'fornecedores' };
    const chave = mapa[tipoSing];
    if (chave && nomeItem) {
      if (!db[chave].includes(nomeItem)) db[chave].push(nomeItem);
      salvarBanco(db);
      atualizarTudo();
      registrarLogIA(original, `Adicionado <strong>"${nomeItem}"</strong> em ${chave}! ✅`);
      return;
    }
  }

  const matchCriar = original.match(/(?:criar|adicionar|novo)\s+(?:campo|coluna)\s+(.+?)\s+(?:em|na|no)\s+(.+)/i);
  if (matchCriar) {
    let nomeCampo = matchCriar[1].trim();
    const mod = detectarModuloIA(normalizarTexto(matchCriar[2]));
    let tipo = 'text';
    if (/\bmoeda\b|\bvalor\b|\bdinheiro\b/i.test(nomeCampo)) { tipo = 'moeda'; nomeCampo = nomeCampo.replace(/\b(tipo\s+)?(moeda|valor|dinheiro)\b/gi, '').trim(); }
    else if (/\bdata\b/i.test(nomeCampo)) { tipo = 'date'; nomeCampo = nomeCampo.replace(/\b(tipo\s+)?data\b/gi, '').trim(); }
    else if (/\bnumero\b/i.test(nomeCampo)) { tipo = 'number'; nomeCampo = nomeCampo.replace(/\b(tipo\s+)?numero\b/gi, '').trim(); }

    if (mod && nomeCampo) {
      db.camposExtras[mod].push({ id: 'c_' + Date.now(), label: nomeCampo, tipo, dica: '', visivel: true });
      salvarBanco(db);
      atualizarTudo();
      registrarLogIA(original, `Campo <strong>"${nomeCampo}"</strong> criado em <strong>${NOMES_MODULOS[mod]}</strong>! ✅`);
      return;
    }
  }

  const matchRenomear = original.match(/(?:mudar|alterar|renomear)\s+(?:nome\s+(?:de|do|da)\s+)?(.+?)\s+para\s+(.+?)(?:\s+(?:em|na|no)\s+(.+))?$/i);
  if (matchRenomear) {
    const antigo = normalizarTexto(matchRenomear[1]);
    const novo = matchRenomear[2].trim();
    const modFiltro = matchRenomear[3] ? detectarModuloIA(normalizarTexto(matchRenomear[3])) : null;
    let achou = false;
    Object.keys(NOMES_MODULOS).forEach(mod => {
      if (modFiltro && mod !== modFiltro) return;
      (db.camposExtras[mod] || []).forEach(ext => { if (normalizarTexto(ext.label).includes(antigo)) { ext.label = novo; achou = true; } });
      CAMPOS_PADRAO.filter(c => c.modulo === mod).forEach(c => {
        const cfg = getConfigPadrao(mod, c.key);
        if (normalizarTexto(cfg.label).includes(antigo)) { db.configCampos[`${mod}_${c.key}`] = { ...cfg, label: novo }; achou = true; }
      });
    });
    if (achou) { salvarBanco(db); atualizarTudo(); registrarLogIA(original, `Campo renomeado para <strong>"${novo}"</strong>! ✏️`); return; }
  }

  const matchVis = original.match(/(ocultar|esconder|mostrar|exibir)\s+(?:coluna|campo)\s+(.+?)(?:\s+(?:em|na|no)\s+(.+))?$/i);
  if (matchVis) {
    const mostrar = /mostrar|exibir/i.test(matchVis[1]);
    const alvo = normalizarTexto(matchVis[2]);
    const modFiltro = matchVis[3] ? detectarModuloIA(normalizarTexto(matchVis[3])) : null;
    let achou = false;
    Object.keys(NOMES_MODULOS).forEach(mod => {
      if (modFiltro && mod !== modFiltro) return;
      (db.camposExtras[mod] || []).forEach(ext => { if (normalizarTexto(ext.label).includes(alvo)) { ext.visivel = mostrar; achou = true; } });
      CAMPOS_PADRAO.filter(c => c.modulo === mod).forEach(c => {
        const cfg = getConfigPadrao(mod, c.key);
        if (normalizarTexto(cfg.label).includes(alvo)) { db.configCampos[`${mod}_${c.key}`] = { ...cfg, visivel: mostrar }; achou = true; }
      });
    });
    if (achou) { salvarBanco(db); atualizarTudo(); registrarLogIA(original, `Coluna <strong>${mostrar ? 'exibida' : 'ocultada'}</strong>! 👁️`); return; }
  }

  const matchDel = original.match(/(?:excluir|apagar|remover)\s+(?:campo|coluna)\s+(.+?)(?:\s+(?:em|na|no)\s+(.+))?$/i);
  if (matchDel) {
    const alvo = normalizarTexto(matchDel[1]);
    const modFiltro = matchDel[2] ? detectarModuloIA(normalizarTexto(matchDel[2])) : null;
    let achou = false;
    Object.keys(NOMES_MODULOS).forEach(mod => {
      if (modFiltro && mod !== modFiltro) return;
      const antes = db.camposExtras[mod].length;
      db.camposExtras[mod] = db.camposExtras[mod].filter(ext => !normalizarTexto(ext.label).includes(alvo));
      if (db.camposExtras[mod].length < antes) achou = true;
    });
    if (achou) { salvarBanco(db); atualizarTudo(); registrarLogIA(original, `Campo removido com sucesso! 🗑️`); return; }
  }

  registrarLogIA(original, 'Não entendi. Tente: <em>"Criar campo IMEI em Produtos"</em>, <em>"Mudar nome de Detalhes para Garantia em Produtos"</em>, <em>"Ocultar coluna Fornecedor em Produtos"</em> ou <em>"Mudar cor para verde"</em>.');
}
let modoEditorVisualAtivo = false;
let elementoVisualAtual = null;
let chaveVisualAtual = '';
let degradeSelecionadoAtual = '';

if (!db.customizacoesVisuais) db.customizacoesVisuais = {};

const DEGRADES_PREMIUM = [
  { nome: 'Azul Royal', css: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)', texto: '#ffffff' },
  { nome: 'Verde Esmeralda', css: 'linear-gradient(135deg, #065f46 0%, #10b981 100%)', texto: '#ffffff' },
  { nome: 'Roxo Galaxy', css: 'linear-gradient(135deg, #4c1d95 0%, #8b5cf6 100%)', texto: '#ffffff' },
  { nome: 'Laranja Fogo', css: 'linear-gradient(135deg, #9a3412 0%, #f97316 100%)', texto: '#ffffff' },
  { nome: 'Dourado Luxo', css: 'linear-gradient(135deg, #92400e 0%, #f59e0b 100%)', texto: '#ffffff' },
  { nome: 'Vermelho Rubi', css: 'linear-gradient(135deg, #7f1d1d 0%, #ef4444 100%)', texto: '#ffffff' },
  { nome: 'Rosa Neon', css: 'linear-gradient(135deg, #831843 0%, #ec4899 100%)', texto: '#ffffff' },
  { nome: 'Preto Executivo', css: 'linear-gradient(135deg, #09090b 0%, #27272a 100%)', texto: '#f8fafc' },
  { nome: 'Turquesa Ocean', css: 'linear-gradient(135deg, #155e75 0%, #06b6d4 100%)', texto: '#ffffff' },
  { nome: 'Suave Gelo', css: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)', texto: '#1e3a8a' }
];
const ICONES_PREMIUM_SVG = {
  celular: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
  dinheiro: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
  cartao: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>',
  carrinho: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
  cliente: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  equipe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>',
  produto: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>',
  ferramenta: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  grafico: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
  carne: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" style="vertical-align:-3px;margin-right:5px;"><polyline points="20 6 9 17 4 12"/></svg>',
  alerta: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  estrela: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  trofeu: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/><path d="M4 22h16"/></svg>',
  escudo: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  telefone: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  local: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  raio: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-3px;margin-right:5px;"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
};
const EMOJIS_PESQUISAVEIS = [
  { ico: '📱', tags: 'celular smartphone iphone samsung' },
  { ico: '📲', tags: 'celular whatsapp mensagem' },
  { ico: '🔋', tags: 'bateria carga energia' },
  { ico: '🔌', tags: 'carregador cabo fonte' },
  { ico: '🎧', tags: 'fone ouvido bluetooth' },
  { ico: '📷', tags: 'camera foto imagem' },
  { ico: '💻', tags: 'computador notebook sistema' },
  { ico: '🖨️', tags: 'imprimir impressora nota' },
  { ico: '💰', tags: 'dinheiro lucro valor preco' },
  { ico: '💵', tags: 'dinheiro cedula pagamento' },
  { ico: '💳', tags: 'cartao credito debito' },
  { ico: '🧾', tags: 'recibo carne parcela nota' },
  { ico: '📈', tags: 'grafico alta lucro crescimento' },
  { ico: '📉', tags: 'grafico queda menos' },
  { ico: '📊', tags: 'dashboard relatorio estatistica' },
  { ico: '🛒', tags: 'carrinho venda pdv loja' },
  { ico: '🛍️', tags: 'sacola catalogo compras' },
  { ico: '📦', tags: 'produto estoque caixa' },
  { ico: '🏷️', tags: 'etiqueta preco oferta' },
  { ico: '👤', tags: 'cliente pessoa usuario' },
  { ico: '👥', tags: 'clientes equipe grupo' },
  { ico: '🏠', tags: 'endereco casa cidade' },
  { ico: '📍', tags: 'local mapa endereco' },
  { ico: '🔧', tags: 'assistencia os conserto ferramenta' },
  { ico: '🛠️', tags: 'editor configuracao manutencao' },
  { ico: '✅', tags: 'ok pago certo em dia' },
  { ico: '🚨', tags: 'alerta devendo divida urgente' },
  { ico: '⚠️', tags: 'aviso atencao estoque baixo' },
  { ico: '🏆', tags: 'trofeu campeao top mais paga' },
  { ico: '👑', tags: 'coroa vip premium' },
  { ico: '💎', tags: 'diamante luxo premium' },
  { ico: '⭐', tags: 'estrela favorito destaque' },
  { ico: '🔥', tags: 'fogo promocao quente' },
  { ico: '⚡', tags: 'raio rapido turbo' },
  { ico: '💬', tags: 'whatsapp chat conversa' },
  { ico: '📸', tags: 'instagram rede social' }
];

function renderizarIconeSalvo(valorIcone) {
  if (!valorIcone) return '';
  if (valorIcone.startsWith('svg:')) {
    const chave = valorIcone.replace('svg:', '');
    return ICONES_PREMIUM_SVG[chave] || '';
  }
  return valorIcone + ' ';
}
function filtrarGaleriaIcones() {
  const box = document.getElementById('galeria-icones-inspetor');
  if (!box) return;
  const termo = normalizarTexto(document.getElementById('insp-busca-icone')?.value || '');

  const svgsFiltrados = Object.keys(ICONES_PREMIUM_SVG).filter(k => !termo || normalizarTexto(k).includes(termo));
  const emojisFiltrados = EMOJIS_PESQUISAVEIS.filter(e => !termo || normalizarTexto(e.tags + ' ' + e.ico).includes(termo));

  const htmlSvg = svgsFiltrados.map(chave =>
    `<button type="button" onclick="selecionarIconeInspetor('svg:${chave}')" title="${chave}" style="padding:6px 8px; border:1px solid #cbd5e1; background:#ffffff; color:#1e40af; border-radius:6px; cursor:pointer; display:inline-flex; align-items:center;">${ICONES_PREMIUM_SVG[chave].replace('margin-right:5px;', 'margin-right:0;')}</button>`
  ).join('');

  const htmlEmoji = emojisFiltrados.map(item =>
    `<button type="button" onclick="selecionarIconeInspetor('${item.ico}')" title="${item.tags}" style="font-size:17px; padding:4px 7px; border:1px solid #e2e8f0; background:#fff; border-radius:6px; cursor:pointer;">${item.ico}</button>`
  ).join('');

  box.innerHTML = (htmlSvg ? `<div style="width:100%;font-size:10px;font-weight:bold;color:#1e40af;">✨ PREMIUM SVG:</div>${htmlSvg}` : '') +
    (htmlEmoji ? `<div style="width:100%;font-size:10px;font-weight:bold;color:#475569;margin-top:4px;">🎨 COLORIDOS:</div>${htmlEmoji}` : '') ||
    '<small style="color:#64748b;">Nenhum ícone encontrado.</small>';
}

function montarGaleriaDegrades() {
  const box = document.getElementById('galeria-degrades-inspetor');
  if (!box || box.innerHTML.trim() !== '') return;
  box.innerHTML = DEGRADES_PREMIUM.map((d, idx) =>
    `<button type="button" onclick="selecionarDegradeInspetor(${idx})" title="${d.nome}" style="height:28px; border-radius:6px; border:1px solid #cbd5e1; background:${d.css}; cursor:pointer;"></button>`
  ).join('');
}

function selecionarDegradeInspetor(idx) {
  const deg = DEGRADES_PREMIUM[idx];
  if (!deg) return;
  degradeSelecionadoAtual = deg.css;
  document.getElementById('insp-usar-fundo').checked = true;
  document.getElementById('insp-cor-texto').value = deg.texto;
  aplicarPreviewVisual();
}

function selecionarFundoSolidoInspetor() {
  degradeSelecionadoAtual = '';
  document.getElementById('insp-usar-fundo').checked = true;
  aplicarPreviewVisual();
}

function alternarModoEditorVisual() {
  modoEditorVisualAtivo = !modoEditorVisualAtivo;
  filtrarGaleriaIcones();
  montarGaleriaDegrades();
  const btn = document.getElementById('btn-toggle-editor-visual');
  if (modoEditorVisualAtivo) {
    btn.innerText = '✏️ Modo Editor: ON (Clique em algo)';
    btn.style.background = 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)';
    btn.style.color = '#ffffff';
    document.body.style.cursor = 'crosshair';
  } else {
    btn.innerText = '✏️ Modo Editor: OFF';
    btn.style.background = '#0f172a';
    btn.style.color = '#38bdf8';
    document.body.style.cursor = 'default';
    fecharInspetorVisual();
  }
}

function fecharInspetorVisual() {
  const painel = document.getElementById('painel-inspetor-appsheet');
  if (painel) painel.style.display = 'none';
  if (elementoVisualAtual) {
    elementoVisualAtual.style.outline = '';
    elementoVisualAtual = null;
  }
}

function encontrarAlvoEditavel(target) {
  if (!target || target === document.body || target === document.documentElement) return null;
  if (target.closest('#painel-inspetor-appsheet') || target.id === 'btn-toggle-editor-visual') return null;
  if (target.closest('svg')) return target.closest('button, .nav-btn, label, h1, h2, h3, h4, th, td, span, a');
  if (target.classList.contains('layout') || target.classList.contains('content') || target.tagName === 'MAIN') return null;
  return target;
}

function gerarChaveElementoVisual(el) {
  if (el.id) return 'id_' + el.id;
  const tela = el.closest('.tela')?.id || 'global';
  const paiId = el.parentElement?.id || '';
  const filhos = el.parentElement ? Array.from(el.parentElement.children) : [];
  const idx = filhos.indexOf(el);
  const txtBase = (el.dataset.textoOriginal || el.placeholder || el.innerText || '').trim().slice(0, 25);
  return `${tela}_${el.tagName}_${paiId}_${idx}_${txtBase}`;
}

function rgbParaHex(rgb) {
  if (!rgb || rgb === 'transparent' || rgb === 'rgba(0, 0, 0, 0)') return '#ffffff';
  if (rgb.startsWith('#')) return rgb;
  const nums = rgb.match(/\d+/g);
  if (!nums || nums.length < 3) return '#1e293b';
  return '#' + nums.slice(0, 3).map(n => Number(n).toString(16).padStart(2, '0')).join('');
}
document.addEventListener('mouseover', function (e) {
  if (!modoEditorVisualAtivo) return;
  const alvo = encontrarAlvoEditavel(e.target);
  if (alvo && alvo !== elementoVisualAtual) {
    alvo.dataset.prevOutline = alvo.style.outline;
    alvo.style.outline = '2px dashed #2563eb';
  }
});

document.addEventListener('mouseout', function (e) {
  if (!modoEditorVisualAtivo) return;
  const alvo = encontrarAlvoEditavel(e.target);
  if (alvo && alvo !== elementoVisualAtual) {
    alvo.style.outline = alvo.dataset.prevOutline || '';
  }
});

document.addEventListener('click', function (e) {
  if (!modoEditorVisualAtivo) return;
  const alvo = encontrarAlvoEditavel(e.target);
  if (!alvo) return;

  e.preventDefault();
  e.stopPropagation();
  filtrarGaleriaIcones();
  montarGaleriaDegrades();

  if (elementoVisualAtual) elementoVisualAtual.style.outline = '';
  elementoVisualAtual = alvo;
  alvo.style.outline = '3px solid #2563eb';

  const isInput = alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA';
  const temFilhosComplexos = !isInput && alvo.children.length > 0 && !['SPAN', 'STRONG', 'SMALL', 'A', 'BUTTON', 'LABEL', 'H1', 'H2', 'H3', 'H4', 'TH', 'LI', 'P'].includes(alvo.tagName);

  if (!alvo.dataset.textoOriginal) {
    alvo.dataset.textoOriginal = isInput ? (alvo.placeholder || '') : (temFilhosComplexos ? '' : alvo.innerText.trim());
  }

  chaveVisualAtual = gerarChaveElementoVisual(alvo);
  const salvo = db.customizacoesVisuais[chaveVisualAtual] || {};

  document.getElementById('insp-tag-info').innerText = `${alvo.tagName} ${alvo.id ? '#' + alvo.id : ''}`;
  document.getElementById('lbl-insp-texto').innerText = isInput ? '📝 Dica dentro do Campo:' : '📝 Nome / Texto:';
  document.getElementById('insp-texto').disabled = temFilhosComplexos;
  document.getElementById('insp-texto').value = salvo.texto !== undefined ? salvo.texto : alvo.dataset.textoOriginal;
  document.getElementById('insp-icone').value = salvo.icone || '';

  const estiloComp = window.getComputedStyle(alvo);
  document.getElementById('insp-cor-texto').value = salvo.corTexto || rgbParaHex(estiloComp.color);
  document.getElementById('insp-cor-fundo').value = salvo.corFundo || rgbParaHex(estiloComp.backgroundColor);
  degradeSelecionadoAtual = salvo.degrade || '';
  document.getElementById('insp-usar-fundo').checked = Boolean(salvo.corFundo || salvo.degrade);
  document.getElementById('insp-tamanho').value = salvo.tamanho || '';
  document.getElementById('insp-ocultar').checked = Boolean(salvo.ocultar);

  document.getElementById('painel-inspetor-appsheet').style.display = 'block';
}, true);

function selecionarIconeInspetor(icone) {
  document.getElementById('insp-icone').value = icone;
  aplicarPreviewVisual();
}

function aplicarPreviewVisual() {
  if (!elementoVisualAtual) return;
  const texto = document.getElementById('insp-texto').value;
  const icone = document.getElementById('insp-icone').value.trim();
  const corTexto = document.getElementById('insp-cor-texto').value;
  const usarFundo = document.getElementById('insp-usar-fundo').checked;
  const corFundo = document.getElementById('insp-cor-fundo').value;
  const tamanho = document.getElementById('insp-tamanho').value;
  const ocultar = document.getElementById('insp-ocultar').checked;

  const isInput = elementoVisualAtual.tagName === 'INPUT' || elementoVisualAtual.tagName === 'TEXTAREA';

  if (isInput) {
    const iconeTxt = icone.startsWith('svg:') ? '' : (icone ? icone + ' ' : '');
    elementoVisualAtual.placeholder = iconeTxt + texto;
  } else if (!document.getElementById('insp-texto').disabled) {
    elementoVisualAtual.innerHTML = renderizarIconeSalvo(icone) + texto;
  }

  elementoVisualAtual.style.color = corTexto;
  if (usarFundo) {
    elementoVisualAtual.style.background = degradeSelecionadoAtual || corFundo;
  } else {
    elementoVisualAtual.style.background = '';
  }
  elementoVisualAtual.style.fontSize = tamanho || '';
  elementoVisualAtual.style.display = ocultar ? 'none' : '';
}

function salvarEdicaoVisual() {
  if (!elementoVisualAtual || !chaveVisualAtual) return;
  const texto = document.getElementById('insp-texto').value;
  const icone = document.getElementById('insp-icone').value.trim();
  const corTexto = document.getElementById('insp-cor-texto').value;
  const usarFundo = document.getElementById('insp-usar-fundo').checked;
  const corFundo = (usarFundo && !degradeSelecionadoAtual) ? document.getElementById('insp-cor-fundo').value : '';
  const degrade = usarFundo ? degradeSelecionadoAtual : '';
  const tamanho = document.getElementById('insp-tamanho').value;
  const ocultar = document.getElementById('insp-ocultar').checked;

  db.customizacoesVisuais[chaveVisualAtual] = {
    texto, icone, corTexto, corFundo, degrade, tamanho, ocultar,
    semTexto: document.getElementById('insp-texto').disabled
  };
  salvarBanco(db);
  fecharInspetorVisual();
  alert("Alteração Premium salva com sucesso! ✅");
}

function resetarElementoVisual() {
  if (!elementoVisualAtual || !chaveVisualAtual) return;
  delete db.customizacoesVisuais[chaveVisualAtual];
  const isInput = elementoVisualAtual.tagName === 'INPUT' || elementoVisualAtual.tagName === 'TEXTAREA';
  if (isInput) elementoVisualAtual.placeholder = elementoVisualAtual.dataset.textoOriginal || '';
  else if (elementoVisualAtual.dataset.textoOriginal) elementoVisualAtual.innerText = elementoVisualAtual.dataset.textoOriginal;
  elementoVisualAtual.style.color = '';
  elementoVisualAtual.style.background = '';
  elementoVisualAtual.style.fontSize = '';
  elementoVisualAtual.style.display = '';
  salvarBanco(db);
  fecharInspetorVisual();
}

function mostrarTodosOcultosVisuais() {
  Object.keys(db.customizacoesVisuais).forEach(k => { db.customizacoesVisuais[k].ocultar = false; });
  salvarBanco(db);
  atualizarTudo();
  alert("Todos os itens ocultos voltaram a aparecer! 👁️");
}

function reaplicarCustomizacoesVisuais() {
  if (!db.customizacoesVisuais) return;
  document.querySelectorAll('.sidebar, .box, .card, label, h1, h2, h3, h4, th, td, button, input, select, span, p, li, a').forEach(el => {
    if (!encontrarAlvoEditavel(el)) return;
    const isInput = el.tagName === 'INPUT' || el.tagName === 'TEXTAREA';
    const temFilhosComplexos = !isInput && el.children.length > 0 && !['SPAN', 'STRONG', 'SMALL', 'A', 'BUTTON', 'LABEL', 'H1', 'H2', 'H3', 'H4', 'TH', 'LI', 'P'].includes(el.tagName);
    if (!el.dataset.textoOriginal) {
      el.dataset.textoOriginal = isInput ? (el.placeholder || '') : (temFilhosComplexos ? '' : el.innerText.trim());
    }
    const chave = gerarChaveElementoVisual(el);
    const cfg = db.customizacoesVisuais[chave];
    if (cfg) {
      if (isInput) {
        const iconeTxt = (cfg.icone && !cfg.icone.startsWith('svg:')) ? cfg.icone + ' ' : '';
        el.placeholder = iconeTxt + cfg.texto;
      } else if (!cfg.semTexto) {
        el.innerHTML = renderizarIconeSalvo(cfg.icone) + cfg.texto;
      }
      if (cfg.corTexto) el.style.color = cfg.corTexto;
      if (cfg.degrade) el.style.background = cfg.degrade;
      else if (cfg.corFundo) el.style.background = cfg.corFundo;
      if (cfg.tamanho) el.style.fontSize = cfg.tamanho;
      if (cfg.ocultar) el.style.display = 'none';
    }
  });
}

const atualizarTudoComVisual = atualizarTudo;
atualizarTudo = function () {
  atualizarTudoComVisual();
  reaplicarCustomizacoesVisuais();
};

const TEMAS_LUXO_10 = {
  ouro_imperial: {
    nome: '👑 Ouro Imperial',
    sidebar: 'linear-gradient(180deg, #09090b 0%, #1c1917 100%)',
    btn: 'linear-gradient(135deg, #b45309 0%, #f59e0b 100%)',
    fundo: '#fafaf9',
    bordaCard: '#f59e0b'
  },
  safira_real: {
    nome: '💎 Safira Real',
    sidebar: 'linear-gradient(180deg, #0f172a 0%, #1e3a8a 100%)',
    btn: 'linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)',
    fundo: '#f1f5f9',
    bordaCard: '#2563eb'
  },
  esmeralda_elite: {
    nome: '🌿 Esmeralda Elite',
    sidebar: 'linear-gradient(180deg, #022c22 0%, #065f46 100%)',
    btn: 'linear-gradient(135deg, #047857 0%, #10b981 100%)',
    fundo: '#f0fdf4',
    bordaCard: '#10b981'
  },
  ametista_vip: {
    nome: '🔮 Ametista VIP',
    sidebar: 'linear-gradient(180deg, #1e1b4b 0%, #4c1d95 100%)',
    btn: 'linear-gradient(135deg, #6d28d9 0%, #8b5cf6 100%)',
    fundo: '#f5f3ff',
    bordaCard: '#8b5cf6'
  },
  obsidiana_carbon: {
    nome: '🖤 Obsidiana Carbon',
    sidebar: 'linear-gradient(180deg, #000000 0%, #18181b 100%)',
    btn: 'linear-gradient(135deg, #27272a 0%, #52525b 100%)',
    fundo: '#e4e4e7',
    bordaCard: '#18181b'
  },
  rubi_imperial: {
    nome: '🌹 Rubi Imperial',
    sidebar: 'linear-gradient(180deg, #450a0a 0%, #7f1d1d 100%)',
    btn: 'linear-gradient(135deg, #b91c1c 0%, #ef4444 100%)',
    fundo: '#fef2f2',
    bordaCard: '#dc2626'
  },
  oceano_profundo: {
    nome: '🌊 Oceano Profundo',
    sidebar: 'linear-gradient(180deg, #083344 0%, #155e75 100%)',
    btn: 'linear-gradient(135deg, #0e7490 0%, #06b6d4 100%)',
    fundo: '#ecfeff',
    bordaCard: '#06b6d4'
  },
  bronze_executivo: {
    nome: '🔥 Bronze Executivo',
    sidebar: 'linear-gradient(180deg, #27130a 0%, #7c2d12 100%)',
    btn: 'linear-gradient(135deg, #c2410c 0%, #f97316 100%)',
    fundo: '#fff7ed',
    bordaCard: '#ea580c'
  },
  quartzo_rose: {
    nome: '🌸 Quartzo Rose',
    sidebar: 'linear-gradient(180deg, #3b0724 0%, #831843 100%)',
    btn: 'linear-gradient(135deg, #be185d 0%, #ec4899 100%)',
    fundo: '#fdf2f8',
    bordaCard: '#ec4899'
  },
  platina_clean: {
    nome: '❄️ Platina Clean',
    sidebar: '#1e293b',
    btn: '#2563eb',
    fundo: '#f1f5f9',
    bordaCard: '#cbd5e1'
  }
};

function aplicarTemaLuxo(chaveTema, salvar = true) {
  const tema = TEMAS_LUXO_10[chaveTema];
  if (!tema) return;

  db.temaLuxoAtivo = chaveTema;
  const sidebar = document.querySelector('.sidebar');
  if (sidebar) sidebar.style.background = tema.sidebar;

  const content = document.querySelector('.content');
  if (content) content.style.background = tema.fundo;

  document.querySelectorAll('.btn-primario').forEach(btn => {
    if (!btn.closest('#painel-inspetor-appsheet')) {
      btn.style.background = tema.btn;
    }
  });

  document.querySelectorAll('.card').forEach(card => {
    card.style.borderTop = `4px solid ${tema.bordaCard}`;
  });

  if (salvar) {
    salvarBanco(db);
    renderizarGaleriaTemasLuxo();
  }
}

function renderizarGaleriaTemasLuxo() {
  const box = document.getElementById('galeria-temas-luxo');
  if (!box) return;
  const ativo = db.temaLuxoAtivo || 'platina_clean';

  box.innerHTML = Object.keys(TEMAS_LUXO_10).map(chave => {
    const t = TEMAS_LUXO_10[chave];
    const selecionado = chave === ativo;
    return `
      <button type="button" onclick="aplicarTemaLuxo('${chave}')" style="text-align:left; padding:10px; border-radius:8px; border:${selecionado ? '3px solid #f59e0b' : '1px solid #cbd5e1'}; background:#ffffff; cursor:pointer; box-shadow:0 2px 6px rgba(0,0,0,0.06);">
        <div style="height:26px; border-radius:6px; background:${t.sidebar}; margin-bottom:6px; display:flex; align-items:center; justify-content:flex-end; padding-right:6px;">
          <span style="width:14px; height:14px; border-radius:50%; background:${t.btn}; display:inline-block; border:1px solid #fff;"></span>
        </div>
        <div style="font-size:13px; font-weight:bold; color:#1e293b;">${t.nome}</div>
        <div style="font-size:11px; color:${selecionado ? '#d97706' : '#64748b'};">${selecionado ? '✅ Tema Ativo' : 'Clique para ativar'}</div>
      </button>
    `;
  }).join('');
}

const atualizarTudoComTemasLuxo = atualizarTudo;
atualizarTudo = function () {
  atualizarTudoComTemasLuxo();
  renderizarGaleriaTemasLuxo();
  if (db.temaLuxoAtivo) aplicarTemaLuxo(db.temaLuxoAtivo, false);
};

function renderizarGraficosERP() {
  const boxRosca = document.getElementById('grafico-rosca-erp');
  const boxBarras = document.getElementById('grafico-barras-erp');
  if (!boxRosca || !boxBarras) return;

  const vendasVista = db.vendas
    .filter(v => v.pagamento !== 'Carnê')
    .reduce((acc, v) => acc + Number(v.total || 0), 0);
  const vendasCarne = db.vendas
    .filter(v => v.pagamento === 'Carnê')
    .reduce((acc, v) => acc + Number(v.total || 0), 0);
  const servicosOS = db.ordensServico
    .filter(o => o.status === 'Entregue')
    .reduce((acc, o) => acc + Number(o.valor || 0), 0);

  const totalGeral = vendasVista + vendasCarne + servicosOS;
  const pVista = totalGeral > 0 ? Math.round((vendasVista / totalGeral) * 100) : 34;
  const pCarne = totalGeral > 0 ? Math.round((vendasCarne / totalGeral) * 100) : 33;
  const pOS = totalGeral > 0 ? Math.max(0, 100 - pVista - pCarne) : 33;

  const r = 52;
  const circ = 2 * Math.PI * r;
  const dashVista = (pVista / 100) * circ;
  const dashCarne = (pCarne / 100) * circ;
  const dashOS = (pOS / 100) * circ;

  boxRosca.innerHTML = `
    <svg width="140" height="140" viewBox="0 0 140 140">
      <circle cx="70" cy="70" r="${r}" fill="transparent" stroke="#e2e8f0" stroke-width="20"/>
      <circle cx="70" cy="70" r="${r}" fill="transparent" stroke="#0d9488" stroke-width="20" stroke-dasharray="${dashVista} ${circ}" transform="rotate(-90 70 70)"/>
      <circle cx="70" cy="70" r="${r}" fill="transparent" stroke="#4f46e5" stroke-width="20" stroke-dasharray="${dashCarne} ${circ}" stroke-dashoffset="${-dashVista}" transform="rotate(-90 70 70)"/>
      <circle cx="70" cy="70" r="${r}" fill="transparent" stroke="#f59e0b" stroke-width="20" stroke-dasharray="${dashOS} ${circ}" stroke-dashoffset="${-(dashVista + dashCarne)}" transform="rotate(-90 70 70)"/>
      <text x="70" y="74" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e293b">${totalGeral > 0 ? '100%' : '0%'}</text>
    </svg>
    <div style="font-size:13px; line-height:1.9;">
      <div><span style="display:inline-block;width:11px;height:11px;background:#0d9488;border-radius:3px;margin-right:6px;"></span>À Vista / Cartão: <strong>${formatarMoeda(vendasVista)}</strong> (${pVista}%)</div>
      <div><span style="display:inline-block;width:11px;height:11px;background:#4f46e5;border-radius:3px;margin-right:6px;"></span>Crediário / Carnê: <strong>${formatarMoeda(vendasCarne)}</strong> (${pCarne}%)</div>
      <div><span style="display:inline-block;width:11px;height:11px;background:#f59e0b;border-radius:3px;margin-right:6px;"></span>Assistência (O.S.): <strong>${formatarMoeda(servicosOS)}</strong> (${pOS}%)</div>
    </div>
  `;

  const lucroTotal = db.vendas.reduce((acc, v) => acc + Number(v.lucro || 0), 0) + servicosOS;
  const carnePendente = db.carnes.filter(c => !c.pago).reduce((acc, c) => acc + Number(c.valor || 0), 0);
  const maiorVal = Math.max(totalGeral, lucroTotal, carnePendente, 1);

  const montarBarra = (titulo, valor, cor) => {
    const pct = Math.min(100, Math.round((valor / maiorVal) * 100));
    return `
      <div style="margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:4px;">
          <span>${titulo}</span><strong>${formatarMoeda(valor)}</strong>
        </div>
        <div style="background:#e2e8f0; height:12px; border-radius:8px; overflow:hidden;">
          <div style="width:${pct}%; height:100%; background:${cor}; border-radius:8px; transition:width 0.4s;"></div>
        </div>
      </div>
    `;
  };

  boxBarras.innerHTML =
    montarBarra('Faturamento Bruto', totalGeral, 'linear-gradient(90deg, #0d9488, #14b8a6)') +
    montarBarra('Lucro Líquido Estimado', lucroTotal, 'linear-gradient(90deg, #4f46e5, #6366f1)') +
    montarBarra('A Receber no Carnê', carnePendente, 'linear-gradient(90deg, #d97706, #f59e0b)');
}

const atualizarTudoComGraficosERP = atualizarTudo;
atualizarTudo = function () {
  atualizarTudoComGraficosERP();
  renderizarGraficosERP();
};

window.addEventListener('DOMContentLoaded', () => {
  if (!db.temaLuxoAtivo) {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) sidebar.style.background = 'linear-gradient(180deg, #1e1b4b 0%, #115e59 100%)';
  }
  renderizarGraficosERP();
});

if (!db.contasPagar) db.contasPagar = [];
if (db.totalCanceladoMes === undefined) db.totalCanceladoMes = 0;

const finalizarVendaSoftcom = finalizarVenda;
finalizarVenda = function () {
  const antes = db.vendas.length;
  finalizarVendaSoftcom();
  if (db.vendas.length > antes) {
    const ultima = db.vendas[db.vendas.length - 1];
    const agora = new Date();
    ultima.hora = agora.getHours();
    ultima.diaSemana = agora.getDay();
    ultima.isoData = agora.toISOString().slice(0, 10);
    salvarBanco(db);
    atualizarTudo();
  }
};

const excluirVendaSoftcom = excluirVenda;
excluirVenda = function (id) {
  const venda = db.vendas.find(v => v.id === id);
  const valorAntes = venda ? Number(venda.total || 0) : 0;
  const qtdAntes = db.vendas.length;
  excluirVendaSoftcom(id);
  if (db.vendas.length < qtdAntes) {
    db.totalCanceladoMes = Number(db.totalCanceladoMes || 0) + valorAntes;
    salvarBanco(db);
    atualizarTudo();
  }
};

function imprimirCupomVenda(id) {
  const v = db.vendas.find(item => item.id === id);
  if (!v) return;
  const jan = window.open('', '', 'width=380,height=520');
  jan.document.write(`
    <div style="font-family:monospace; padding:15px;">
      <h2 style="text-align:center; margin:0;">HORLANDO CELULARES</h2>
      <p style="text-align:center; font-size:12px;">Comprovante Não-Fiscal de Venda</p><hr>
      <p><strong>Data:</strong> ${v.data}</p>
      <p><strong>Cliente:</strong> ${v.clienteNome}</p>
      <p><strong>Pagamento:</strong> ${v.pagamento}</p><hr>
      <p><strong>Itens:</strong><br>${v.itensTexto}</p><hr>
      <h3>TOTAL: ${formatarMoeda(v.total)}</h3>
      <p style="text-align:center; margin-top:20px;">Obrigado pela preferência!</p>
    </div>
  `);
  jan.print();
}
function registrarCompraEstoque() {
  const prodId = Number(document.getElementById('compra-produto').value);
  const forn = document.getElementById('compra-fornecedor').value.trim() || 'Fornecedor';
  const qtd = parseInt(document.getElementById('compra-qtd').value) || 0;
  const valor = parseFloat(document.getElementById('compra-valor').value) || 0;
  const prod = db.produtos.find(p => p.id === prodId);

  if (!prod || qtd <= 0 || valor <= 0) {
    alert("Selecione o produto, quantidade e valor total da compra!");
    return;
  }

  prod.estoque = Number(prod.estoque || 0) + qtd;
  db.contasPagar.push({
    id: Date.now(),
    descricao: `Compra: ${qtd}x ${prod.nome} (${forn})`,
    tipo: 'Compra Estoque',
    vencimento: new Date().toLocaleDateString('pt-BR'),
    valor,
    pago: true
  });

  document.getElementById('compra-qtd').value = 1;
  document.getElementById('compra-valor').value = '';
  salvarBanco(db);
  atualizarTudo();
  alert(`Compra lançada! +${qtd} un. adicionadas ao estoque de ${prod.nome}. ✅`);
}

function lancarContaPagar() {
  const desc = document.getElementById('conta-desc').value.trim();
  const vencRaw = document.getElementById('conta-venc').value;
  const valor = parseFloat(document.getElementById('conta-valor').value) || 0;
  if (!desc || valor <= 0) {
    alert("Preencha a descrição e o valor da conta!");
    return;
  }
  const venc = vencRaw ? vencRaw.split('-').reverse().join('/') : new Date().toLocaleDateString('pt-BR');
  db.contasPagar.push({ id: Date.now(), descricao: desc, tipo: 'Despesa Fixa', vencimento: venc, valor, pago: false });

  document.getElementById('conta-desc').value = '';
  document.getElementById('conta-valor').value = '';
  salvarBanco(db);
  atualizarTudo();
}

function pagarContaDespesa(id) {
  const conta = db.contasPagar.find(c => c.id === id);
  if (conta) {
    conta.pago = true;
    salvarBanco(db);
    atualizarTudo();
  }
}

function importarBackupSistema(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const dadosImportados = JSON.parse(e.target.result);
      if (dadosImportados && dadosImportados.produtos && dadosImportados.clientes) {
        db = dadosImportados;
        salvarBanco(db);
        atualizarTudo();
        alert("Todos os dados foram restaurados com sucesso! ☁️✅");
      } else {
        alert("Arquivo de backup inválido.");
      }
    } catch (err) {
      alert("Erro ao ler arquivo de backup.");
    }
  };
  reader.readAsText(file);
}
function renderizarPainelSoftcomCompleto() {
  const hojeBr = new Date().toLocaleDateString('pt-BR');
  const mesAtualStr = hojeBr.slice(3);

  const vendasMes = db.vendas.filter(v => (v.data || '').endsWith(mesAtualStr));
  const faturamentoMes = vendasMes.reduce((acc, v) => acc + Number(v.total || 0), 0);
  const pedidosHoje = db.vendas.filter(v => v.data === hojeBr).length;
  const pedidosMes = vendasMes.length;
  const ticketMedio = pedidosMes > 0 ? (faturamentoMes / pedidosMes) : 0;

  if (document.getElementById('dash-ticket-medio')) document.getElementById('dash-ticket-medio').innerText = formatarMoeda(ticketMedio);
  if (document.getElementById('dash-cancelados')) document.getElementById('dash-cancelados').innerText = formatarMoeda(db.totalCanceladoMes || 0);
  if (document.getElementById('dash-pedidos-hoje')) document.getElementById('dash-pedidos-hoje').innerText = pedidosHoje;
  if (document.getElementById('dash-pedidos-mes')) document.getElementById('dash-pedidos-mes').innerText = pedidosMes;

  const boxRank = document.getElementById('grafico-ranking-produtos');
  if (boxRank) {
    const topProds = [...db.produtos]
      .filter(p => (p.totalVendidoGeral || 0) > 0)
      .sort((a, b) => (b.totalVendidoGeral || 0) - (a.totalVendidoGeral || 0))
      .slice(0, 5);
    const totalTop = topProds.reduce((acc, p) => acc + Number(p.totalVendidoGeral || 0), 0) || 1;
    const coresRank = ['#2563eb', '#16a34a', '#06b6d4', '#f59e0b', '#8b5cf6'];

    boxRank.innerHTML = topProds.map((p, idx) => {
      const val = Number(p.totalVendidoGeral || 0);
      const lucro = Number(p.lucroTotalQuantidades || 0);
      const pct = Math.round((val / totalTop) * 100);
      return `
        <div style="margin-bottom:10px; font-size:12px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:3px;">
            <span><strong>${p.nome}</strong> <span style="color:#64748b;">(${pct}%)</span></span>
            <span>Lucro: <strong style="color:#16a34a;">${formatarMoeda(lucro)}</strong> | Venda: <strong>${formatarMoeda(val)}</strong></span>
          </div>
          <div style="background:#e2e8f0; height:9px; border-radius:6px; overflow:hidden;">
            <div style="width:${pct}%; height:100%; background:${coresRank[idx % coresRank.length]};"></div>
          </div>
        </div>
      `;
    }).join('') || '<p style="color:#64748b; font-size:13px;">Realize vendas para ver o ranking dos produtos.</p>';
  }

  const boxHor = document.getElementById('grafico-horario-erp');
  if (boxHor) {
    const faixas = [
      { label: '08h - 10h', min: 8, max: 10 },
      { label: '10h - 12h', min: 10, max: 12 },
      { label: '12h - 15h', min: 12, max: 15 },
      { label: '15h - 18h', min: 15, max: 18 },
      { label: '18h - 22h', min: 18, max: 23 }
    ];
    const totalV = db.vendas.length || 1;
    boxHor.innerHTML = faixas.map(f => {
      const qtd = db.vendas.filter(v => (v.hora ?? 10) >= f.min && (v.hora ?? 10) < f.max).length;
      const pct = db.vendas.length > 0 ? Math.round((qtd / totalV) * 100) : 0;
      return `
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px; font-size:12px;">
          <span style="width:72px; color:#475569;">${f.label}</span>
          <div style="flex:1; background:#e2e8f0; height:10px; border-radius:6px; overflow:hidden;">
            <div style="width:${pct}%; height:100%; background:#3b82f6;"></div>
          </div>
          <strong style="width:36px; text-align:right;">${pct}%</strong>
        </div>
      `;
    }).join('');
  }

  const boxSem = document.getElementById('grafico-semana-erp');
  if (boxSem) {
    const dias = ['DOMINGO', 'SEGUNDA', 'TERÇA', 'QUARTA', 'QUINTA', 'SEXTA', 'SÁBADO'];
    const totalV = db.vendas.length || 1;
    boxSem.innerHTML = dias.map((nomeDia, idx) => {
      const qtd = db.vendas.filter(v => (v.diaSemana ?? 2) === idx).length;
      const pct = db.vendas.length > 0 ? Math.round((qtd / totalV) * 100) : 0;
      return `
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px; font-size:11px;">
          <span style="width:68px; color:#475569;">${nomeDia}</span>
          <div style="flex:1; background:#e2e8f0; height:9px; border-radius:6px; overflow:hidden;">
            <div style="width:${pct}%; height:100%; background:#0d9488;"></div>
          </div>
          <strong style="width:36px; text-align:right;">${pct}%</strong>
        </div>
      `;
    }).join('');
  }

  const selCompra = document.getElementById('compra-produto');
  if (selCompra) {
    selCompra.innerHTML = db.produtos.map(p => `<option value="${p.id}">${p.nome} (Estoque atual: ${p.estoque})</option>`).join('');
  }

  const entradas = db.vendas.reduce((acc, v) => acc + Number(v.total || 0), 0);
  const saidasPagas = (db.contasPagar || []).filter(c => c.pago).reduce((acc, c) => acc + Number(c.valor || 0), 0);
  const aPagar = (db.contasPagar || []).filter(c => !c.pago).reduce((acc, c) => acc + Number(c.valor || 0), 0);

  if (document.getElementById('fin-entradas')) document.getElementById('fin-entradas').innerText = formatarMoeda(entradas);
  if (document.getElementById('fin-saidas')) document.getElementById('fin-saidas').innerText = formatarMoeda(saidasPagas);
  if (document.getElementById('fin-pagar')) document.getElementById('fin-pagar').innerText = formatarMoeda(aPagar);
  if (document.getElementById('fin-saldo')) document.getElementById('fin-saldo').innerText = formatarMoeda(entradas - saidasPagas);

  const tbodyContas = document.getElementById('tabela-contas-pagar');
  if (tbodyContas) {
    tbodyContas.innerHTML = (db.contasPagar || []).slice().reverse().map(c => `
      <tr>
        <td><strong>${c.descricao}</strong></td>
        <td>${c.tipo}</td>
        <td>${c.vencimento}</td>
        <td><strong>${formatarMoeda(c.valor)}</strong></td>
        <td>${c.pago ? '✅ Pago' : '⏳ Pendente'}</td>
        <td>${!c.pago ? `<button class="btn-pagar" onclick="pagarContaDespesa(${c.id})">Pagar</button>` : '-'}</td>
      </tr>
    `).join('') || '<tr><td colspan="6" style="text-align:center;">Nenhuma conta ou compra lançada ainda.</td></tr>';
  }
}

const atualizarTudoSoftcomFinal = atualizarTudo;
atualizarTudo = function () {
  atualizarTudoSoftcomFinal();
  renderizarPainelSoftcomCompleto();
};

if (!db.metasFinanceiras) {
  db.metasFinanceiras = { vista: 10000, carne: 8000, os: 3000, despesas: 6000 };
}

function salvarMetasFinanceiras() {
  db.metasFinanceiras = {
    vista: parseFloat(document.getElementById('meta-vista')?.value) || 0,
    carne: parseFloat(document.getElementById('meta-carne')?.value) || 0,
    os: parseFloat(document.getElementById('meta-os')?.value) || 0,
    despesas: parseFloat(document.getElementById('meta-despesas')?.value) || 0
  };
  salvarBanco(db);
  atualizarTudo();
  alert("Metas mensais salvas e gráficos atualizados! 🎯✅");
}

function extrairMesIndexVenda(dataStr) {
  if (!dataStr) return new Date().getMonth();
  const partes = String(dataStr).split('/');
  if (partes.length >= 2) {
    const mes = parseInt(partes[1], 10);
    if (mes >= 1 && mes <= 12) return mes - 1;
  }
  return new Date().getMonth();
}

function renderizarSaudeFinanceiraAnual() {
  const metas = db.metasFinanceiras || { vista: 10000, carne: 8000, os: 3000, despesas: 6000 };

  if (document.getElementById('meta-vista') && document.activeElement?.id !== 'meta-vista') {
    document.getElementById('meta-vista').value = metas.vista;
    document.getElementById('meta-carne').value = metas.carne;
    document.getElementById('meta-os').value = metas.os;
    document.getElementById('meta-despesas').value = metas.despesas;
  }

  const vendasVista = db.vendas.filter(v => v.pagamento !== 'Carnê').reduce((acc, v) => acc + Number(v.total || 0), 0);
  const vendasCarne = db.vendas.filter(v => v.pagamento === 'Carnê').reduce((acc, v) => acc + Number(v.total || 0), 0);
  const servicosOS = db.ordensServico.filter(o => o.status === 'Entregue').reduce((acc, o) => acc + Number(o.valor || 0), 0);

  const receitaBruta = vendasVista + vendasCarne + servicosOS;
  const lucroVendasBruto = db.vendas.reduce((acc, v) => acc + Number(v.lucro || 0), 0);
  const custoMercadorias = Math.max(0, (vendasVista + vendasCarne) - lucroVendasBruto);
  const despesasPagas = (db.contasPagar || []).filter(c => c.pago).reduce((acc, c) => acc + Number(c.valor || 0), 0);

  const custosDespesasTotais = custoMercadorias + despesasPagas;
  const lucroLiquidoReal = receitaBruta - custosDespesasTotais;
  const margemPct = receitaBruta > 0 ? Math.round((lucroLiquidoReal / receitaBruta) * 100) : 0;

  if (document.getElementById('eco-receita-bruta')) document.getElementById('eco-receita-bruta').innerText = formatarMoeda(receitaBruta);
  if (document.getElementById('eco-custos-despesas')) document.getElementById('eco-custos-despesas').innerText = formatarMoeda(custosDespesasTotais);
  if (document.getElementById('eco-lucro-liquido')) {
    const elLucro = document.getElementById('eco-lucro-liquido');
    elLucro.innerText = formatarMoeda(lucroLiquidoReal);
    elLucro.style.color = lucroLiquidoReal >= 0 ? '#38bdf8' : '#f87171';
  }
  if (document.getElementById('eco-margem-badge')) {
    document.getElementById('eco-margem-badge').innerText = `Margem Líquida: ${margemPct}%`;
  }

  const boxMetaReal = document.getElementById('grafico-meta-vs-real');
  if (boxMetaReal) {
    const linhasMeta = [
      { nome: 'Vendas à Vista/Cartão', real: vendasVista, meta: metas.vista, cor: '#10b981' },
      { nome: 'Vendas no Carnê', real: vendasCarne, meta: metas.carne, cor: '#3b82f6' },
      { nome: 'Assistência (O.S.)', real: servicosOS, meta: metas.os, cor: '#8b5cf6' },
      { nome: 'Custos & Despesas', real: custosDespesasTotais, meta: metas.despesas, cor: '#f97316' }
    ];

    boxMetaReal.innerHTML = linhasMeta.map(item => {
      const pct = item.meta > 0 ? Math.round((item.real / item.meta) * 100) : 0;
      const largura = Math.min(100, pct);
      return `
        <div style="margin-bottom:12px; font-size:12px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:3px;">
            <strong>${item.nome}</strong>
            <span>Real: <strong>${formatarMoeda(item.real)}</strong> / Meta: ${formatarMoeda(item.meta)} (<strong>${pct}%</strong>)</span>
          </div>
          <div style="background:#e2e8f0; height:12px; border-radius:6px; overflow:hidden;">
            <div style="width:${largura}%; height:100%; background:${item.cor}; border-radius:6px; transition:width 0.4s;"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  const mesesNomes = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const dadosMes = Array.from({ length: 12 }, () => ({ receita: 0, lucro: 0, vista: 0, carne: 0 }));

  db.vendas.forEach(v => {
    const m = extrairMesIndexVenda(v.data);
    const val = Number(v.total || 0);
    const luc = Number(v.lucro || 0);
    dadosMes[m].receita += val;
    dadosMes[m].lucro += luc;
    if (v.pagamento === 'Carnê') dadosMes[m].carne += val;
    else dadosMes[m].vista += val;
  });

  const maxAnual = Math.max(...dadosMes.map(d => d.receita), 100);

  const boxAnualRL = document.getElementById('grafico-anual-receita-lucro');
  if (boxAnualRL) {
    boxAnualRL.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(12, 1fr); gap:6px; align-items:end; height:150px; padding-top:10px; border-bottom:1px solid #334155;">
        ${dadosMes.map((d, i) => {
          const hRec = Math.max(4, Math.round((d.receita / maxAnual) * 125));
          const hLuc = Math.max(4, Math.round((Math.max(0, d.lucro) / maxAnual) * 125));
          return `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:flex-end; height:100%;" title="${mesesNomes[i]}: Receita ${formatarMoeda(d.receita)} | Lucro ${formatarMoeda(d.lucro)}">
              <div style="display:flex; gap:2px; align-items:flex-end; width:100%; justify-content:center;">
                <div style="width:45%; height:${hRec}px; background:#10b981; border-radius:3px 3px 0 0;"></div>
                <div style="width:45%; height:${hLuc}px; background:#f97316; border-radius:3px 3px 0 0;"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div style="display:grid; grid-template-columns:repeat(12, 1fr); gap:6px; text-align:center; font-size:11px; color:#94a3b8; margin-top:6px;">
        ${mesesNomes.map(m => `<span>${m}</span>`).join('')}
      </div>
    `;
  }

  const boxAnualTipo = document.getElementById('grafico-anual-tipo-recebimento');
  if (boxAnualTipo) {
    boxAnualTipo.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(12, 1fr); gap:6px; align-items:end; height:150px; padding-top:10px; border-bottom:1px solid #334155;">
        ${dadosMes.map((d, i) => {
          const hVis = Math.max(4, Math.round((d.vista / maxAnual) * 125));
          const hCar = Math.max(4, Math.round((d.carne / maxAnual) * 125));
          return `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:flex-end; height:100%;" title="${mesesNomes[i]}: À Vista ${formatarMoeda(d.vista)} | Carnê ${formatarMoeda(d.carne)}">
              <div style="display:flex; gap:2px; align-items:flex-end; width:100%; justify-content:center;">
                <div style="width:45%; height:${hVis}px; background:#14b8a6; border-radius:3px 3px 0 0;"></div>
                <div style="width:45%; height:${hCar}px; background:#facc15; border-radius:3px 3px 0 0;"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div style="display:grid; grid-template-columns:repeat(12, 1fr); gap:6px; text-align:center; font-size:11px; color:#94a3b8; margin-top:6px;">
        ${mesesNomes.map(m => `<span>${m}</span>`).join('')}
      </div>
    `;
  }
}

const atualizarTudoSaudeFinanceira = atualizarTudo;
atualizarTudo = function () {
  atualizarTudoSaudeFinanceira();
  renderizarSaudeFinanceiraAnual();
};

if (!db.orcamentos) db.orcamentos = [];
if (!db.agenda) db.agenda = [];

const ICONES_ILUSTRADOS_COLORIDOS = {
  ilustra_orcamento: '<svg width="20" height="20" viewBox="0 0 24 24" style="vertical-align:-4px;margin-right:6px;"><rect x="3" y="2" width="18" height="20" rx="3" fill="#dbeafe" stroke="#2563eb" stroke-width="1.8"/><rect x="12" y="10" width="7" height="10" rx="1.5" fill="#ef4444"/><text x="6" y="9" font-size="7" font-weight="bold" fill="#16a34a">%</text></svg>',
  ilustra_agenda: '<svg width="20" height="20" viewBox="0 0 24 24" style="vertical-align:-4px;margin-right:6px;"><rect x="3" y="4" width="18" height="17" rx="3" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/><rect x="3" y="4" width="18" height="5" rx="2" fill="#0284c7"/><circle cx="17" cy="17" r="4.5" fill="#facc15" stroke="#ca8a04" stroke-width="1.2"/></svg>',
  ilustra_comprovante: '<svg width="20" height="20" viewBox="0 0 24 24" style="vertical-align:-4px;margin-right:6px;"><path d="M5 2h14v20l-3.5-2-3.5 2-3.5-2L5 22V2z" fill="#dcfce7" stroke="#16a34a" stroke-width="1.8"/><circle cx="12" cy="15" r="3.5" fill="#22c55e"/><text x="10.5" y="17" font-size="6" font-weight="bold" fill="#fff">$</text></svg>',
  ilustra_contrato: '<svg width="20" height="20" viewBox="0 0 24 24" style="vertical-align:-4px;margin-right:6px;"><rect x="4" y="2" width="14" height="20" rx="2" fill="#ede9fe" stroke="#7c3aed" stroke-width="1.8"/><path d="M14 18l5-5 2 2-5 5H14v-2z" fill="#f97316"/></svg>',
  ilustra_financeiro: '<svg width="20" height="20" viewBox="0 0 24 24" style="vertical-align:-4px;margin-right:6px;"><circle cx="10" cy="12" r="7" fill="#facc15" stroke="#ca8a04" stroke-width="1.8"/><text x="8" y="15" font-size="9" font-weight="bold" fill="#713f12">$</text><rect x="13" y="13" width="9" height="6" rx="1.5" fill="#22c55e"/></svg>',
  ilustra_estoque: '<svg width="20" height="20" viewBox="0 0 24 24" style="vertical-align:-4px;margin-right:6px;"><rect x="3" y="3" width="10" height="18" rx="2" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/><rect x="11" y="9" width="10" height="10" rx="2" fill="#fb923c" stroke="#c2410c" stroke-width="1.6"/></svg>',
  ilustra_relatorios: '<svg width="20" height="20" viewBox="0 0 24 24" style="vertical-align:-4px;margin-right:6px;"><rect x="3" y="3" width="18" height="18" rx="3" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.6"/><rect x="7" y="12" width="3" height="6" fill="#2563eb"/><rect x="11" y="8" width="3" height="10" fill="#16a34a"/><rect x="15" y="10" width="3" height="8" fill="#f97316"/></svg>'
};

if (typeof ICONES_PREMIUM_SVG !== 'undefined') {
  Object.assign(ICONES_PREMIUM_SVG, ICONES_ILUSTRADOS_COLORIDOS);
}
function salvarOrcamento() {
  const cliId = Number(document.getElementById('orc-cliente').value);
  const prodId = Number(document.getElementById('orc-produto').value);
  const qtd = parseInt(document.getElementById('orc-qtd').value) || 1;
  const validade = parseInt(document.getElementById('orc-validade').value) || 7;
  const obs = document.getElementById('orc-obs').value.trim();

  const cli = db.clientes.find(c => c.id === cliId);
  const prod = db.produtos.find(p => p.id === prodId);
  if (!prod) return;

  db.orcamentos.push({
    id: Math.floor(100 + Math.random() * 900),
    data: new Date().toLocaleDateString('pt-BR'),
    clienteId: cli ? cli.id : 0,
    clienteNome: cli ? cli.nome : 'Cliente Balcão',
    produtoId: prod.id,
    produtoNome: prod.nome,
    precoUnit: prod.preco,
    custoUnit: prod.custo || 0,
    qtd,
    total: prod.preco * qtd,
    validade,
    obs,
    status: 'Aberto'
  });

  document.getElementById('orc-obs').value = '';
  salvarBanco(db);
  atualizarTudo();
  alert("Orçamento salvo com sucesso! 📝✅");
}

function converterOrcamentoEmVenda(id) {
  const orc = db.orcamentos.find(o => o.id === id);
  if (!orc) return;
  const prod = db.produtos.find(p => p.id === orc.produtoId);
  if (!prod || prod.estoque < orc.qtd) {
    alert("Estoque insuficiente para converter este orçamento!");
    return;
  }

  prod.estoque -= orc.qtd;
  prod.qtdVendidas = (prod.qtdVendidas || 0) + orc.qtd;
  prod.totalVendidoGeral = (prod.totalVendidoGeral || 0) + orc.total;
  const lucro = (orc.precoUnit - orc.custoUnit) * orc.qtd;
  prod.lucroTotalQuantidades = (prod.lucroTotalQuantidades || 0) + lucro;

  const agora = new Date();
  db.vendas.push({
    id: Date.now(),
    data: agora.toLocaleDateString('pt-BR'),
    hora: agora.getHours(),
    diaSemana: agora.getDay(),
    clienteNome: orc.clienteNome,
    itensTexto: `${orc.qtd}x ${orc.produtoNome} (Orç. #${orc.id})`,
    total: orc.total,
    lucro,
    pagamento: 'Dinheiro'
  });

  orc.status = 'Aprovado / Vendido';
  salvarBanco(db);
  atualizarTudo();
  alert("Orçamento convertido em venda com sucesso! 🛒✅");
}

function imprimirOrcamento(id) {
  const o = db.orcamentos.find(item => item.id === id);
  if (!o) return;
  const jan = window.open('', '', 'width=420,height=520');
  jan.document.write(`
    <div style="font-family:sans-serif; padding:20px;">
      <h2>HORLANDO CELULARES - ORÇAMENTO #${o.id}</h2><hr>
      <p><strong>Data:</strong> ${o.data} (Validade: ${o.validade} dias)</p>
      <p><strong>Cliente:</strong> ${o.clienteNome}</p>
      <p><strong>Item:</strong> ${o.qtd}x ${o.produtoNome}</p>
      <p><strong>Obs:</strong> ${o.obs || '-'}</p><hr>
      <h3>VALOR TOTAL: ${formatarMoeda(o.total)}</h3>
    </div>
  `);
  jan.print();
}

function gerarEImprimirContrato() {
  const cliId = Number(document.getElementById('cont-cliente').value);
  const cli = db.clientes.find(c => c.id === cliId) || {};
  const prod = document.getElementById('cont-produto').value.trim();
  const valor = parseFloat(document.getElementById('cont-valor').value) || 0;
  const parcelas = document.getElementById('cont-parcelas').value.trim();

  if (!prod || valor <= 0) {
    alert("Preencha o produto/aparelho e o valor do contrato!");
    return;
  }

  const hoje = new Date().toLocaleDateString('pt-BR');
  const jan = window.open('', '', 'width=650,height=750');
  jan.document.write(`
    <div style="font-family:Arial, sans-serif; padding:30px; line-height:1.6;">
      <h2 style="text-align:center;">CONTRATO DE COMPRA E VENDA / CREDIÁRIO</h2>
      <p><strong>VENDEDORA:</strong> HORLANDO CELULARES & ASSISTÊNCIA TÉCNICA.</p>
      <p><strong>COMPRADOR(A):</strong> ${cli.nome || 'Cliente'}, CPF: ${cli.cpf || '_______________'}, RG: ${cli.rg || '___________'}, residente em ${cli.endereco || '___________________________'} - ${cli.cidade || ''}.</p>
      <hr>
      <p><strong>1. OBJETO:</strong> O(A) Comprador(a) adquire nesta data o seguinte bem: <strong>${prod}</strong>.</p>
      <p><strong>2. VALOR E PAGAMENTO:</strong> Pelo bem descrito acima, o(a) Comprador(a) pagará o valor total de <strong>${formatarMoeda(valor)}</strong>, na forma: <strong>${parcelas || 'À vista'}</strong>.</p>
      <p><strong>3. COMPROMISSO:</strong> O(A) Comprador(a) declara ter recebido o aparelho/produto em perfeito estado de funcionamento e compromete-se a quitar as parcelas nas datas combinadas.</p>
      <p style="margin-top:30px;">Data: ${hoje}</p>
      <div style="display:flex; justify-content:space-between; margin-top:60px; text-align:center;">
        <div>___________________________<br>Horlando Celulares</div>
        <div>___________________________<br>${cli.nome || 'Assinatura do Cliente'}</div>
      </div>
    </div>
  `);
  jan.print();
}
function salvarCompromissoAgenda() {
  const dataRaw = document.getElementById('ag-data').value;
  const hora = document.getElementById('ag-hora').value || '09:00';
  const tipo = document.getElementById('ag-tipo').value;
  const desc = document.getElementById('ag-desc').value.trim();

  if (!desc) {
    alert("Digite a descrição do compromisso!");
    return;
  }
  const dataBr = dataRaw ? dataRaw.split('-').reverse().join('/') : new Date().toLocaleDateString('pt-BR');

  db.agenda.push({ id: Date.now(), data: dataBr, hora, tipo, desc, concluido: false });
  document.getElementById('ag-desc').value = '';
  salvarBanco(db);
  atualizarTudo();
}

function concluirCompromissoAgenda(id) {
  const item = db.agenda.find(a => a.id === id);
  if (item) {
    item.concluido = true;
    salvarBanco(db);
    atualizarTudo();
  }
}

function excluirCompromissoAgenda(id) {
  db.agenda = db.agenda.filter(a => a.id !== id);
  salvarBanco(db);
  atualizarTudo();
}

function renderizarNovosModulosAgilize() {
  const opCli = db.clientes.map(c => `<option value="${c.id}">${c.nome}</option>`).join('');
  const opProd = db.produtos.map(p => `<option value="${p.id}">${p.nome} (${formatarMoeda(p.preco)})</option>`).join('');

  if (document.getElementById('orc-cliente')) document.getElementById('orc-cliente').innerHTML = opCli;
  if (document.getElementById('cont-cliente')) document.getElementById('cont-cliente').innerHTML = opCli;
  if (document.getElementById('orc-produto')) document.getElementById('orc-produto').innerHTML = opProd;

  const tbOrc = document.getElementById('tabela-orcamentos');
  if (tbOrc) {
    tbOrc.innerHTML = (db.orcamentos || []).slice().reverse().map(o => `
      <tr>
        <td>#${o.id}</td>
        <td>${o.data}</td>
        <td><strong>${o.clienteNome}</strong></td>
        <td>${o.produtoNome}</td>
        <td>${o.qtd}</td>
        <td style="color:#16a34a; font-weight:bold;">${formatarMoeda(o.total)}</td>
        <td>${o.status}</td>
        <td style="white-space:nowrap;">
          <button class="btn-pequeno" onclick="imprimirOrcamento(${o.id})" title="Imprimir">🖨️</button>
          ${o.status === 'Aberto' ? `<button class="btn-pagar" onclick="converterOrcamentoEmVenda(${o.id})">✅ Virar Venda</button>` : ''}
        </td>
      </tr>
    `).join('') || '<tr><td colspan="8" style="text-align:center;">Nenhum orçamento criado ainda.</td></tr>';
  }

  const tbAg = document.getElementById('tabela-agenda');
  if (tbAg) {
    tbAg.innerHTML = (db.agenda || []).slice().reverse().map(a => `
      <tr>
        <td><strong>${a.data}</strong> às ${a.hora}</td>
        <td>${a.tipo}</td>
        <td>${a.desc}</td>
        <td>${a.concluido ? '✅ Concluído' : '⏳ Pendente'}</td>
        <td style="white-space:nowrap;">
          ${!a.concluido ? `<button class="btn-pagar" onclick="concluirCompromissoAgenda(${a.id})">Concluir</button>` : ''}
          <button class="btn-pequeno" onclick="excluirCompromissoAgenda(${a.id})" style="background:#fee2e2;color:#dc2626;">🗑️</button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="5" style="text-align:center;">Nenhum compromisso agendado.</td></tr>';
  }
}

const atualizarTudoAgilizeFinal = atualizarTudo;
atualizarTudo = function () {
  atualizarTudoAgilizeFinal();
  renderizarNovosModulosAgilize();
};

let produtoStudioAtual = null;
let imgStudioCarregada = null;

function abrirStudioIAProduto(id) {
  const prod = db.produtos.find(p => p.id === id);
  if (!prod) return;
  produtoStudioAtual = prod;

  const valCarne = prod.carne || prod.preco;
  const parcelaExemplo = (valCarne / 2) / 6;

  document.getElementById('studio-legenda').value =
    `🔥 ${prod.nome.toUpperCase()} 🔥\n\n` +
    `💰 À vista / Pix: ${formatarMoeda(prod.preco)}\n` +
    `💳 No Carnê da Loja: Entrada + 6x de ${formatarMoeda(parcelaExemplo)}\n` +
    `${prod.detalhes ? '✨ ' + prod.detalhes + '\n' : ''}\n` +
    `📲 Garanta já o seu na Horlando Celulares!\n` +
    `#HorlandoCelulares #Oferta #Celulares #Promocao`;

  document.getElementById('modal-studio-ia').style.display = 'block';

  imgStudioCarregada = new Image();
  imgStudioCarregada.crossOrigin = 'anonymous';
  imgStudioCarregada.onload = () => desenharArteStudioIA(1, 1);
  imgStudioCarregada.onerror = () => { imgStudioCarregada = null; desenharArteStudioIA(1, 1); };
  imgStudioCarregada.src = prod.foto || '';
  desenharArteStudioIA(1, 1);
}

function fecharStudioIA() {
  document.getElementById('modal-studio-ia').style.display = 'none';
}

function desenharArteStudioIA(escalaZoom = 1, progressoAnim = 1) {
  const canvas = document.getElementById('canvas-studio-ia');
  if (!canvas || !produtoStudioAtual) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const tema = document.getElementById('studio-tema')?.value || 'ouro';
  const selo = document.getElementById('studio-selo')?.value || '🔥 OFERTA IMPERDÍVEL';
  const contato = document.getElementById('studio-contato')?.value || 'Horlando Celulares';

  const paletas = {
    ouro: { c1: '#09090b', c2: '#292524', destaque: '#f59e0b', textoBtn: '#09090b' },
    azul: { c1: '#0f172a', c2: '#1e3a8a', destaque: '#38bdf8', textoBtn: '#0f172a' },
    verde: { c1: '#022c22', c2: '#065f46', destaque: '#34d399', textoBtn: '#022c22' },
    fogo: { c1: '#450a0a', c2: '#9a3412', destaque: '#facc15', textoBtn: '#450a0a' }
  };
  const pal = paletas[tema] || paletas.ouro;

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, pal.c1);
  grad.addColorStop(1, pal.c2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = pal.destaque;
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, W - 36, H - 36);

  ctx.fillStyle = pal.destaque;
  ctx.beginPath();
  ctx.roundRect(70, 55, W - 140, 48, 24);
  ctx.fill();

  ctx.fillStyle = pal.textoBtn;
  ctx.font = 'bold 21px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(selo.slice(0, 26), W / 2, 86);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(55, 135, W - 110, 400, 24);
  ctx.fill();

  if (imgStudioCarregada && imgStudioCarregada.complete && imgStudioCarregada.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(55, 135, W - 110, 400, 24);
    ctx.clip();
    const baseSize = 340 * escalaZoom;
    ctx.drawImage(imgStudioCarregada, (W - baseSize) / 2, 165 - (baseSize - 340) / 2, baseSize, baseSize);
    ctx.restore();
  }

  ctx.globalAlpha = Math.min(1, progressoAnim);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Arial';
  const nome = produtoStudioAtual.nome || 'Produto';
  ctx.fillText(nome.slice(0, 26), W / 2, 595);
  if (nome.length > 26) {
    ctx.fillText(nome.slice(26, 52), W / 2, 632);
  }

  ctx.fillStyle = pal.destaque;
  ctx.font = 'bold 54px Arial';
  ctx.fillText(formatarMoeda(produtoStudioAtual.preco), W / 2, 715);

  const valCarne = produtoStudioAtual.carne || produtoStudioAtual.preco;
  const parc = (valCarne / 2) / 6;
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 22px Arial';
  ctx.fillText(`Ou no Carnê: Entrada + 6x ${formatarMoeda(parc)}`, W / 2, 765);

  ctx.fillStyle = pal.destaque;
  ctx.beginPath();
  ctx.roundRect(50, 825, W - 100, 62, 16);
  ctx.fill();

  ctx.fillStyle = pal.textoBtn;
  ctx.font = 'bold 20px Arial';
  ctx.fillText(contato.slice(0, 36), W / 2, 863);
  ctx.globalAlpha = 1;
}

function baixarArteStudioIA() {
  const canvas = document.getElementById('canvas-studio-ia');
  if (!canvas || !produtoStudioAtual) return;
  desenharArteStudioIA(1, 1);
  const link = document.createElement('a');
  link.download = `arte-${normalizarTexto(produtoStudioAtual.nome).replace(/\s+/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function gerarVideoAnimadoStudioIA() {
  const canvas = document.getElementById('canvas-studio-ia');
  const btn = document.getElementById('btn-gravar-video-ia');
  if (!canvas || !produtoStudioAtual) return;

  btn.disabled = true;
  btn.innerText = '⏳ Gravando Vídeo (5 segundos)...';

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
  const chunks = [];

  recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `video-${normalizarTexto(produtoStudioAtual.nome).replace(/\s+/g, '-')}.webm`;
    a.click();
    URL.revokeObjectURL(url);
    btn.disabled = false;
    btn.innerText = '🎬 Gerar & Baixar Vídeo (Reels / Status)';
    desenharArteStudioIA(1, 1);
    alert("Vídeo animado gerado e baixado com sucesso! 🎬✅");
  };

  recorder.start();
  const inicio = performance.now();
  const duracao = 5000;

  function animarFrame(agora) {
    const t = Math.min(1, (agora - inicio) / duracao);
    const zoom = 1 + Math.sin(t * Math.PI) * 0.14;
    desenharArteStudioIA(zoom, Math.min(1, t * 2.5));
    if (t < 1) requestAnimationFrame(animarFrame);
    else recorder.stop();
  }
  requestAnimationFrame(animarFrame);
}

function copiarLegendaStudioIA() {
  const txt = document.getElementById('studio-legenda');
  if (!txt) return;
  txt.select();
  document.execCommand('copy');
  alert("Legenda copiada! Agora é só colar no Instagram ou WhatsApp. 📋✅");
}

function injetarBotoesStudioNosProdutos() {
  const linhas = document.querySelectorAll('#tabela-produtos tr');
  linhas.forEach(tr => {
    const btnEdit = tr.querySelector('button[onclick^="editarProduto("]');
    if (btnEdit && !tr.querySelector('.btn-studio-ia-row')) {
      const match = btnEdit.getAttribute('onclick').match(/\d+/);
      if (match) {
        const prodId = match[0];
        const btnStudio = document.createElement('button');
        btnStudio.className = 'btn-pequeno btn-studio-ia-row';
        btnStudio.title = 'Gerar Arte e Vídeo para Postar';
        btnStudio.style.cssText = 'background:#f3e8ff; color:#7c3aed; margin-left:4px;';
        btnStudio.innerText = '🎨';
        btnStudio.onclick = () => abrirStudioIAProduto(Number(prodId));
        btnEdit.parentElement.appendChild(btnStudio);
      }
    }
  });
}

const atualizarTudoComStudioIA = atualizarTudo;
atualizarTudo = function () {
  atualizarTudoComStudioIA();
  injetarBotoesStudioNosProdutos();
};

renderizarCatalogo = function () {
  const grid = document.getElementById('grid-catalogo');
  if (!grid) return;

  const campoBusca = document.getElementById('busca-catalogo');
  const termo = normalizarTexto(campoBusca ? campoBusca.value : '');
  const filtrados = (db.produtos || []).filter(
    p => normalizarTexto(p.nome).includes(termo) && Number(p.estoque || 0) > 0
  );

  if (filtrados.length === 0) {
    grid.innerHTML = '<div class="box"><p style="color:#64748b; margin:0;">Nenhum produto disponível no catálogo no momento.</p></div>';
    return;
  }

  grid.innerHTML = filtrados.map(p => {
    const textoWhats = encodeURIComponent(
      `Olá! Tenho interesse no produto: ${p.nome} - ${formatarMoeda(p.preco)}`
    );
    return `
      <div class="produto-card">
        <img src="${p.foto}" alt="${p.nome}">
        <div class="produto-info">
          <div>
            <small style="color:#64748b;">${p.categoria || ''} ${p.subcategoria ? '• ' + p.subcategoria : ''}</small>
            <h4>${p.nome}</h4>
            <small style="color:#475569;">${p.detalhes || ''}</small>
          </div>
          <div>
            <div class="produto-preco">${formatarMoeda(p.preco)}</div>
            <a class="btn-whats" target="_blank" href="https://wa.me{textoWhats}">
              💬 Pedir no WhatsApp
            </a>
          </div>
        </div>
      </div>
    `;
  }).join('');
};

atualizarTudo();

var resultadosBuscaIARedi = [];
var modeloSelecionadoRedi = null;


function salvarChaveGeminiIA() {
  const val = (document.getElementById('gemini-api-key-input')?.value || '').trim();
  db.geminiApiKey = val;
  salvarBanco(db);
}

window.addEventListener('DOMContentLoaded', () => {
  const inpKey = document.getElementById('gemini-api-key-input');
  if (inpKey && db.geminiApiKey) inpKey.value = db.geminiApiKey;
});

document.addEventListener('paste', function (e) {
  const boxProd = document.getElementById('box-form-produto');
  if (!boxProd || boxProd.style.display === 'none') return;
  const items = e.clipboardData?.items || [];
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile();
      const reader = new FileReader();
      reader.onload = function (ev) {
        fotoImportadaPorLinkIA = ev.target.result;
        alert("Foto colada com sucesso! Agora é só clicar em Salvar Produto. 📸✅");
      };
      reader.readAsDataURL(file);
      break;
    }
  }
});

async function buscarFotoOficialWeb(termoBusca) {
  const proto = 'https:' + '//';
  const fotoPadrao = proto + ['cdn-icons-png', 'flaticon', 'com'].join('.') + '/512/15/15874.png';

  try {
    const queryLimpa = termoBusca.replace(/\b(azul|preto|verde|branco|cinza|dourado|5g|4g|128gb|256gb|64gb)\b/gi, '').trim();
    const hostWiki = ['en', 'wikipedia', 'org'].join('.');
    const urlWiki = proto + hostWiki + '/w/api.php?action=query&generator=search&gsrsearch=' + encodeURIComponent(queryLimpa + ' smartphone phone') + '&gsrlimit=4&prop=pageimages&pithumbsize=500&format=json&origin=*';
    const resp = await fetch(urlWiki);
    if (resp.ok) {
      const dados = await resp.json();
      const pages = dados.query?.pages ? Object.values(dados.query.pages) : [];
      for (const p of pages) {
        const thumb = p.thumbnail?.source;
        if (thumb && !/icon|logo|flag|map|road|highway/i.test(thumb)) {
          return thumb;
        }
      }
    }
  } catch (e) {}

  return fotoPadrao;
}

 

function salvarProdutoDiretoIA(idx) {
  const item = resultadosBuscaIARedi[idx];
  if (!item) return;

  const txtNorm = normalizarTexto(item.titulo);
  let cat = 'Celulares';
  let sub = 'Smartphones';
  if (/capa|capinha|case/i.test(txtNorm)) { cat = 'Acessórios'; sub = 'Capas'; }
  else if (/pelicula|vidro/i.test(txtNorm)) { cat = 'Acessórios'; sub = 'Películas'; }
  else if (/carregador|cabo|fonte/i.test(txtNorm)) { cat = 'Acessórios'; sub = 'Carregadores'; }
  else if (/fone|airpods|headset|bluetooth/i.test(txtNorm)) { cat = 'Eletrônicos'; sub = 'Smartphones'; }
  else if (/tela|modulo|display|bateria/i.test(txtNorm)) { cat = 'Peças'; sub = 'Telas/Baterias'; }

  const precoVista = Number(item.preco || 100);
  const precoCarne = Number((precoVista * 1.2).toFixed(2));
  const entradaCarne = Number((precoCarne / 2).toFixed(2));

  db.produtos.push({
    id: Date.now(),
    nome: item.titulo,
    video: '',
    barras: String(Math.floor(7890000000000 + Math.random() * 900000000)),
    categoria: db.categorias.includes(cat) ? cat : db.categorias[0],
    subcategoria: db.subcategorias.includes(sub) ? sub : db.subcategorias[0],
    fornecedor: db.fornecedores[0] || 'Fornecedor Padrão',
    custo: Number((precoVista * 0.65).toFixed(2)),
    preco: precoVista,
    carne: precoCarne,
    entradaCarne,
    estoque: 1,
    estoqueMin: 2,
    detalhes: item.memoria || '',
    foto: item.foto,
    extras: {},
    qtdVendidas: 0,
    totalVendidoGeral: 0,
    lucroTotalQuantidades: 0
  });

  salvarBanco(db);
  document.getElementById('redi-ia-resultados').style.display = 'none';
  fecharFormProduto();
  atualizarTudo();
  alert(`Produto "${item.titulo}" cadastrado com foto e preços automaticamente! ⚡✅`);
}
async function buscarProdutosComIARedi() {
  const inp = document.getElementById('redi-ia-busca-input');
  const boxRes = document.getElementById('redi-ia-resultados');
  const btn = document.getElementById('btn-redi-ia-buscar');
  const termo = (inp?.value || '').trim();
  const apiKey = (document.getElementById('gemini-api-key-input')?.value || db.geminiApiKey || '').trim();

  if (!termo) {
    alert("Digite o nome do produto (ex: Samsung Galaxy A07 128GB)!");
    return;
  }

  if (!apiKey) {
    alert("Cole sua chave gratuita do Google Gemini (AIza...) no campo ao lado!");
    document.getElementById('gemini-api-key-input')?.focus();
    return;
  }

  db.geminiApiKey = apiKey;
  salvarBanco(db);

  btn.disabled = true;
  btn.innerText = '⏳ Buscando Foto & Dados...';
  boxRes.style.display = 'block';
  boxRes.innerHTML = '<div style="padding:15px; text-align:center; color:#6b21a8;">✨ A IA está gerando o produto e buscando a foto oficial...</div>';

  const proto = 'https:' + '//';

  const promptIA = `Você é especialista de uma loja de celulares no Brasil (Horlando Celulares).
O lojista digitou: "${termo}".
Gere exatamente 3 variações comerciais reais desse produto em JSON puro (sem crases markdown), com os campos:
[
  {
    "titulo": "Nome comercial completo do produto",
    "marca": "Marca",
    "modelo": "Modelo",
    "cor": "Cor",
    "memoria": "Descrição comercial curta e especificações",
    "ram": "RAM ou potência",
    "preco": 999.90
  }
]`;

     try {
    const hostGemini = ['generativelanguage', 'googleapis', 'com'].join('.');
      const candidatosModelos = ['gemini-3.5-flash-lite', 'gemini-3.5-flash'];

    let json = null;
    let ultimoErro = 'Servidor ocupado. Tente novamente em 3 segundos.';

    const fotoPromise = buscarFotoOficialWeb(termo);

    for (const modNome of candidatosModelos) {
      try {
        const endpoint = proto + hostGemini + '/v1beta/models/' + modNome + ':generateContent?key=' + encodeURIComponent(apiKey);
 const respGemini = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: promptIA }] }], tools: [{ google_search: {} }] })
      });
        const dadosMod = await respGemini.json();
        if (respGemini.ok && dadosMod.candidates) {
          json = dadosMod;
          break;
        }
        ultimoErro = dadosMod.error?.message || ultimoErro;
      } catch (eMod) {}
    }

    const fotoEncontrada = await fotoPromise;
    if (!json) {
      throw new Error(ultimoErro);
    }


    const textoBruto = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const textoLimpo = textoBruto.replace(/```json|```/gi, '').trim();
    const listaIA = JSON.parse(textoLimpo);

    resultadosBuscaIARedi = listaIA.map((item, idx) => ({
      id: 'GEMINI_' + Date.now() + '_' + idx,
      titulo: item.titulo || termo,
      preco: Number(item.preco || 0),
      foto: fotoEncontrada,
      fotosExtras: [fotoEncontrada],
      lojaTag: { nome: '✨ Gemini IA', bg: '#7c3aed', cor: '#ffffff' },
      marca: item.marca || '',
      modelo: item.modelo || '',
      cor: item.cor || '',
      memoria: item.memoria || '',
      ram: item.ram || ''
    }));

    boxRes.innerHTML = resultadosBuscaIARedi.map((item, idx) => `
      <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; padding:10px; border-bottom:1px solid #f1f5f9;">
        <div style="display:flex; align-items:center; gap:12px; flex:1; min-width:220px;">
          <img src="${item.foto}" style="width:58px; height:58px; object-fit:contain; border:1px solid #e2e8f0; border-radius:8px; padding:3px; background:#fff;">
          <div>
            <strong style="font-size:13px; color:#0f172a; display:block; margin-bottom:3px;">${item.titulo}</strong>
            <div style="font-size:11px; color:#475569; margin-bottom:4px;">${item.memoria}</div>
            <span style="color:#16a34a; font-weight:bold; font-size:13px;">${formatarMoeda(item.preco)}</span>
          </div>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" onclick="salvarProdutoDiretoIA(${idx})" style="background:#16a34a; color:#fff; border:none; padding:7px 12px; border-radius:8px; font-weight:bold; cursor:pointer;">⚡ Salvar Direto</button>
          <button type="button" onclick="abrirDetalheModeloRedi(${idx})" style="background:#f3e8ff; color:#6b21a8; border:none; padding:7px 12px; border-radius:8px; font-weight:bold; cursor:pointer;">Editar ›</button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    boxRes.innerHTML = `<div style="padding:12px; color:#dc2626; font-size:13px;">❌ Erro na IA: ${err.message}</div>`;
  } finally {
    btn.disabled = false;
    btn.innerText = '✨ Gerar com IA';
  }
}

async function abrirDetalheModeloRedi(idx) {
  const item = resultadosBuscaIARedi[idx];
  if (!item) return;
  modeloSelecionadoRedi = item;

  document.getElementById('redi-mod-titulo').innerText = item.titulo;
  document.getElementById('redi-mod-img-principal').src = item.foto;

  const specs = [
    item.cor ? `Cor: ${item.cor}` : '',
    item.marca ? `Marca: ${item.marca}` : '',
    item.modelo ? `Modelo: ${item.modelo}` : '',
    item.memoria ? `Detalhe: ${item.memoria}` : '',
    item.ram ? `RAM: ${item.ram}` : ''
  ].filter(Boolean);

  document.getElementById('redi-mod-specs').innerHTML = specs.map(s =>
    `<span style="background:#f1f5f9; color:#334155; padding:5px 10px; border-radius:8px; font-size:12px;">${s}</span>`
  ).join('') || '<span style="color:#64748b; font-size:12px;">Especificações padrão do fabricante</span>';

  document.getElementById('redi-mod-miniaturas').innerHTML =
    `<img src="${item.foto}" onclick="document.getElementById('redi-mod-img-principal').src=this.src" style="width:68px; height:68px; object-fit:contain; border:2px solid #ec4899; border-radius:8px; padding:3px; cursor:pointer;">`;

  document.getElementById('modal-redi-modelo').style.display = 'block';
}

function fecharModalModeloRedi() {
  document.getElementById('modal-redi-modelo').style.display = 'none';
}

function usarProdutoComoModeloRedi() {
  if (!modeloSelecionadoRedi) return;
  const item = modeloSelecionadoRedi;

  fecharModalModeloRedi();
  document.getElementById('redi-ia-resultados').style.display = 'none';
  abrirFormProduto(null);

  document.getElementById('prod-nome').value = item.titulo;

  const txtNorm = normalizarTexto(item.titulo);
  let cat = 'Celulares';
  let sub = 'Smartphones';
  if (/capa|capinha|case/i.test(txtNorm)) { cat = 'Acessórios'; sub = 'Capas'; }
  else if (/pelicula|vidro/i.test(txtNorm)) { cat = 'Acessórios'; sub = 'Películas'; }
  else if (/carregador|cabo|fonte/i.test(txtNorm)) { cat = 'Acessórios'; sub = 'Carregadores'; }
  else if (/tela|modulo|display|bateria/i.test(txtNorm)) { cat = 'Peças'; sub = 'Telas/Baterias'; }

  if (db.categorias.includes(cat)) document.getElementById('prod-categoria').value = cat;
  if (db.subcategorias.includes(sub)) document.getElementById('prod-subcategoria').value = sub;

  const detalhesArr = [
    item.marca ? `Marca: ${item.marca}` : '',
    item.modelo ? `Modelo: ${item.modelo}` : '',
    item.cor ? `Cor: ${item.cor}` : '',
    item.memoria ? item.memoria : ''
  ].filter(Boolean);
  document.getElementById('prod-detalhes').value = detalhesArr.join(' | ');

  if (item.preco > 0) {
    document.getElementById('prod-preco').value = item.preco.toFixed(2);
    document.getElementById('prod-carne').value = (item.preco * 1.2).toFixed(2);
    calcularCamposProduto(true);
  }

  fotoImportadaPorLinkIA = item.foto;
}

// =========================================================================
// PDV SIMPLIFICADO PARA O OPERADOR
// =========================================================================
window.normStrPDV = function (txt) {
  return String(txt || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
};

window.toggleCadastroRapidoClientePDV = function () {
  var box = document.getElementById('box-novo-cliente-pdv');
  if (!box) return;
  box.style.display = box.style.display === 'none' ? 'block' : 'none';
};

window.salvarClienteRapidoPDV = async function () {
  var nome = (document.getElementById('pdv-novo-cli-nome').value || '').trim();
  if (!nome) return alert('Digite o nome do cliente!');

  var tel = (document.getElementById('pdv-novo-cli-tel').value || '').trim();
  var cpf = (document.getElementById('pdv-novo-cli-cpf').value || '').trim();
  var foto = 'https://flaticon.com';

  var inpFoto = document.getElementById('pdv-novo-cli-foto');
  if (inpFoto && inpFoto.files && inpFoto.files[0] && typeof lerImagem === 'function') {
    foto = await lerImagem(inpFoto, foto);
  }

  var novoId = db.clientes.length > 0 ? Math.max.apply(null, db.clientes.map(function (c) { return c.id; })) + 1 : 1;
  db.clientes.push({ id: novoId, nome: nome, telefone: tel, cpf: cpf, foto: foto });
  salvarBanco(db);

  document.getElementById('pdv-novo-cli-nome').value = '';
  document.getElementById('pdv-novo-cli-tel').value = '';
  document.getElementById('pdv-novo-cli-cpf').value = '';
  if (inpFoto) inpFoto.value = '';

  window.toggleCadastroRapidoClientePDV();
  window.selecionarClienteComFotoPDV(novoId);
  alert('Cliente cadastrado e selecionado!');
};

window.filtrarClientesPDV = function () {
  var box = document.getElementById('pdv-lista-clientes-foto');
  if (!box) return;
  var termo = window.normStrPDV(document.getElementById('pdv-busca-cliente') ? document.getElementById('pdv-busca-cliente').value : '');
  var selecionadoId = Number(document.getElementById('pdv-cliente') ? document.getElementById('pdv-cliente').value : 1);

  var filtrados = (db.clientes || []).filter(function (c) {
    return window.normStrPDV(c.nome).indexOf(termo) !== -1 ||
      window.normStrPDV(c.cpf).indexOf(termo) !== -1 ||
      window.normStrPDV(c.telefone).indexOf(termo) !== -1;
  });

  box.innerHTML = filtrados.map(function (c) {
    var ativo = c.id === selecionadoId;
    var foto = c.foto || 'https://flaticon.com';
    var borda = ativo ? '2px solid #2563eb' : '1px solid #cbd5e1';
    var fundo = ativo ? '#eff6ff' : '#fff';
    return '<div onclick="selecionarClienteComFotoPDV(' + c.id + ')" style="min-width:135px; border:' + borda + '; background:' + fundo + '; border-radius:8px; padding:6px 8px; cursor:pointer; display:flex; align-items:center; gap:8px; flex-shrink:0;">' +
      '<img src="' + foto + '" class="thumb" style="width:34px; height:34px; border-radius:50%;">' +
      '<div style="overflow:hidden;">' +
      '<div style="font-size:12px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + c.nome + '</div>' +
      '<div style="font-size:11px; color:#64748b;">' + (c.telefone || 'Sem tel.') + '</div>' +
      '</div></div>';
  }).join('') || '<span style="font-size:12px; color:#64748b;">Nenhum cliente encontrado.</span>';
};

window.selecionarClienteComFotoPDV = function (id) {
  var inp = document.getElementById('pdv-cliente');
  if (inp) inp.value = id;
  window.filtrarClientesPDV();
  if (typeof mostrarResumoClienteSelecionado === 'function') {
    mostrarResumoClienteSelecionado('pdv');
  }
};

window.aoMudarTipoAcaoPDV = function () {
  var acao = document.getElementById('pdv-tipo-acao') ? document.getElementById('pdv-tipo-acao').value : 'Venda';
  var selPag = document.getElementById('pdv-pagamento');
  if (selPag && acao === 'Venda no Carnê') {
    selPag.value = 'Carnê';
    if (typeof toggleParcelas === 'function') toggleParcelas();
  }
};
window.inicializarCabecalhoPDV = function () {
  try {
    var selCat = document.getElementById('pdv-filtro-categoria');
    if (selCat) {
      var catAtual = selCat.value;
      selCat.innerHTML = '<option value="">Todas</option>' +
        (db.categorias || []).map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');
      if (catAtual) selCat.value = catAtual;
    }
    window.atualizarSubcategoriasEProdutosPDV();
    window.filtrarClientesPDV();
    window.renderizarHistoricoVendasComFotoPDV();
  } catch (e) { console.error(e); }
};

window.atualizarSubcategoriasEProdutosPDV = function () {
  var selSub = document.getElementById('pdv-filtro-subcategoria');
  if (selSub) {
    var subAtual = selSub.value;
    selSub.innerHTML = '<option value="">Todas</option>' +
      (db.subcategorias || []).map(function (s) { return '<option value="' + s + '">' + s + '</option>'; }).join('');
    if (subAtual) selSub.value = subAtual;
  }
  window.renderizarListaProdutosComFotoPDV();
};

window.renderizarListaProdutosComFotoPDV = function () {
  var box = document.getElementById('pdv-lista-produtos-foto');
  if (!box) return;

  var cat = document.getElementById('pdv-filtro-categoria') ? document.getElementById('pdv-filtro-categoria').value : '';
  var sub = document.getElementById('pdv-filtro-subcategoria') ? document.getElementById('pdv-filtro-subcategoria').value : '';
  var termo = window.normStrPDV(document.getElementById('pdv-busca-barras') ? document.getElementById('pdv-busca-barras').value : '');
  var idAtual = Number(document.getElementById('pdv-produto') ? document.getElementById('pdv-produto').value : 0);

  var lista = (db.produtos || []).filter(function (p) {
    var matchCat = !cat || p.categoria === cat;
    var matchSub = !sub || p.subcategoria === sub;
    var matchTermo = !termo || window.normStrPDV(p.nome).indexOf(termo) !== -1 || window.normStrPDV(p.barras).indexOf(termo) !== -1;
    return matchCat && matchSub && matchTermo;
  });

  if (lista.length === 0) {
    box.innerHTML = '<div style="padding:10px; text-align:center; font-size:12px; color:#64748b;">Nenhum produto encontrado.</div>';
    return;
  }

  var selecionado = lista.find(function (p) { return p.id === idAtual; }) || lista[0];

  box.innerHTML = lista.map(function (p) {
    var isSel = p.id === selecionado.id;
    var foto = p.foto || 'https://flaticon.com';
    var borda = isSel ? '2px solid #2563eb' : '1px solid #e2e8f0';
    var fundo = isSel ? '#eff6ff' : '#fff';
    return '<div onclick="selecionarProdutoPDV(' + p.id + ')" style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:6px 8px; border-radius:8px; cursor:pointer; background:' + fundo + '; border:' + borda + ';">' +
      '<div style="display:flex; align-items:center; gap:10px; overflow:hidden;">' +
      '<img src="' + foto + '" class="thumb" style="width:38px; height:38px; object-fit:contain; background:#fff;">' +
      '<div style="overflow:hidden;">' +
      '<div style="font-size:13px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + p.nome + '</div>' +
      '<div style="font-size:11px; color:#64748b;">Estoque: ' + p.estoque + (p.barras ? ' • Cód: ' + p.barras : '') + '</div>' +
      '</div></div>' +
      '<strong style="font-size:13px; color:#16a34a; white-space:nowrap;">' + formatarMoeda(p.preco) + '</strong></div>';
  }).join('');

  window.selecionarProdutoPDV(selecionado.id, false);
};

window.selecionarProdutoPDV = function (id, reRenderLista) {
  if (reRenderLista === undefined) reRenderLista = true;
  var prod = (db.produtos || []).find(function (p) { return p.id === Number(id); });
  if (!prod) return;

  var sel = document.getElementById('pdv-produto');
  if (sel) sel.value = prod.id;

  var elEst = document.getElementById('pdv-estoque-atual');
  var elUnit = document.getElementById('pdv-valor-unitario');
  var elFoto = document.getElementById('pdv-foto-produto-grande');
  var elNome = document.getElementById('pdv-nome-produto-selecionado');

  if (elEst) elEst.innerText = prod.estoque || 0;
  if (elUnit) elUnit.innerText = formatarMoeda(prod.preco || 0);
  if (elFoto) elFoto.src = prod.foto || 'https://flaticon.com';
  if (elNome) elNome.innerText = prod.nome;

  if (reRenderLista) window.renderizarListaProdutosComFotoPDV();
};

window.buscarProdutoPorBarrasOuNomePDV = function (event) {
  var termo = (document.getElementById('pdv-busca-barras') ? document.getElementById('pdv-busca-barras').value : '').trim();
  if (event && event.key === 'Enter' && termo) {
    var exato = (db.produtos || []).find(function (p) { return String(p.barras || '').trim() === termo; });
    if (exato) {
      window.selecionarProdutoPDV(exato.id);
      if (typeof adicionarAoCarrinho === 'function') adicionarAoCarrinho();
      document.getElementById('pdv-busca-barras').value = '';
      window.renderizarListaProdutosComFotoPDV();
      return;
    }
  }
  window.renderizarListaProdutosComFotoPDV();
};

window.renderizarCarrinho = function () {
  var tbody = document.getElementById('pdv-carrinho');
  var aviso = document.getElementById('aviso-carrinho-vazio');
  var blocoPag = document.getElementById('bloco-pagamento-pdv');
  if (!tbody || typeof carrinho === 'undefined') return;

  if (aviso) aviso.style.display = carrinho.length === 0 ? 'block' : 'none';
  if (blocoPag) blocoPag.style.display = carrinho.length > 0 ? 'block' : 'none';

  var total = 0;
  tbody.innerHTML = carrinho.map(function (item, idx) {
    var sub = item.preco * item.qtd;
    total += sub;
    var prod = (db.produtos || []).find(function (p) { return p.id === item.id; });
    var foto = (prod && prod.foto) ? prod.foto : 'https://flaticon.com';
    return '<tr>' +
      '<td><img src="' + foto + '" class="thumb" alt="' + item.nome + '"></td>' +
      '<td><strong>' + item.nome + '</strong></td>' +
      '<td>' + item.qtd + 'x</td>' +
      '<td>' + formatarMoeda(sub) + '</td>' +
      '<td><button type="button" class="btn-pequeno" onclick="removerItemCarrinho(' + idx + ')">🗑️</button></td>' +
      '</tr>';
  }).join('');

  var elTotal = document.getElementById('pdv-total');
  if (elTotal) elTotal.innerText = formatarMoeda(total);
};

window.renderizarHistoricoVendasComFotoPDV = function () {
  var tbody = document.getElementById('tabela-vendas-pdv-detalhada');
  if (!tbody) return;

  var vendas = (db.vendas || []).slice().reverse();
  tbody.innerHTML = vendas.map(function (v) {
    var primeiroItem = (v.itens && v.itens[0]) ? v.itens[0] : null;
    var prod = primeiroItem ? (db.produtos || []).find(function (p) { return p.id === primeiroItem.id || p.nome === primeiroItem.nome; }) : null;
    var foto = (prod && prod.foto) ? prod.foto : 'https://flaticon.com';
    var descricao = (v.itens && v.itens.length > 0)
      ? v.itens.map(function (i) { return i.qtd + 'x ' + i.nome; }).join(', ')
      : (v.descricao || 'Venda Balcão');

    return '<tr>' +
      '<td>' + (v.data || '') + '</td>' +
      '<td><img src="' + foto + '" class="thumb" alt="Produto"></td>' +
      '<td><strong>' + descricao + '</strong></td>' +
      '<td>' + (v.clienteNome || 'Cliente Balcão') + '</td>' +
      '<td><span style="background:#e0f2fe; color:#0369a1; padding:3px 8px; border-radius:6px; font-size:12px; font-weight:600;">' + (v.tipoAcao || 'Venda') + '</span></td>' +
      '<td>' + (v.pagamento || '') + '</td>' +
      '<td class="verde"><strong>' + formatarMoeda(v.total || 0) + '</strong></td>' +
      '</tr>';
  }).join('') || '<tr><td colspan="7" style="text-align:center; color:#64748b;">Nenhuma venda registrada ainda.</td></tr>';
};

var finalizarVendaOriginalPDV = window.finalizarVenda;
window.finalizarVenda = function () {
  var qtdAntes = db.vendas.length;
  var acaoSelecionada = document.getElementById('pdv-tipo-acao') ? document.getElementById('pdv-tipo-acao').value : 'Venda';
  var itensSnapshot = JSON.parse(JSON.stringify(carrinho || []));

  finalizarVendaOriginalPDV();

  if (db.vendas.length > qtdAntes) {
    var ultima = db.vendas[db.vendas.length - 1];
    ultima.tipoAcao = acaoSelecionada;
    if (!ultima.itens || ultima.itens.length === 0) ultima.itens = itensSnapshot;
    salvarBanco(db);
    window.renderizarHistoricoVendasComFotoPDV();
    window.renderizarListaProdutosComFotoPDV();
  }
};

window.addEventListener('DOMContentLoaded', window.inicializarCabecalhoPDV);
setTimeout(window.inicializarCabecalhoPDV, 400);

// =========================================================================
// MODO MOVER GLOBAL (BORDA LARANJA EM TODAS AS FUNÇÕES E TROCA AO VIVO)
// =========================================================================
var modoMoverGlobalAtivo = false;
var blocoOrigemMoverGlobal = null;

function pegarBlocoMovelReal(el) {
  if (!el || el === document.body || el === document.documentElement) return null;
  if (el.closest('#painel-inspetor-appsheet') || el.id === 'btn-toggle-editor-visual') return null;

  var grade = el.closest('.form-grid, .pdv-grid, .cards-grid, .menu, .tabs, .dashboard-cards');
  if (grade) {
    var item = el;
    while (item && item.parentElement !== grade) {
      item = item.parentElement;
    }
    if (item && item.parentElement === grade) return item;
  }

  var p = el;
  while (p && p !== document.body) {
    if (p.parentElement && p.parentElement.children.length >= 2 && p.parentElement.children.length <= 25 &&
        !p.classList.contains('tela') && p.tagName !== 'MAIN' && p.tagName !== 'BODY') {
      return p;
    }
    p = p.parentElement;
  }
  return el;
}

function pintarTodasBordasLaranja(ligar) {
  var seletores = '.cards-grid > *, .pdv-grid > *, .form-grid > *, .menu > *, .tabs > *, .box';
  var itens = document.querySelectorAll(seletores);
  itens.forEach(function (item) {
    if (item.closest('#painel-inspetor-appsheet')) return;
    if (ligar) {
      item.dataset.outlineAntigo = item.style.outline || '';
      item.style.outline = '2px dashed #f97316';
      item.style.cursor = 'grab';
    } else {
      item.style.outline = item.dataset.outlineAntigo || '';
      item.style.cursor = '';
    }
  });
}

function trocarPosicaoBlocosGlobal(blocoA, blocoB) {
  if (!blocoA || !blocoB || blocoA === blocoB) return;
  var paiA = blocoA.parentElement;
  var paiB = blocoB.parentElement;
  if (!paiA || !paiB) return;

  if (paiA === paiB) {
    var marcador = document.createElement('div');
    paiA.insertBefore(marcador, blocoA);
    paiA.insertBefore(blocoA, blocoB);
    paiA.insertBefore(blocoB, marcador);
    paiA.removeChild(marcador);
  } else {
    var proxB = blocoB.nextSibling;
    paiA.insertBefore(blocoB, blocoA);
    paiB.insertBefore(blocoA, proxB);
  }

  salvarOrdemGlobalNoBanco();
}

function ativarModoMoverEditor() {
  var btn = document.getElementById('btn-ativar-mover-editor');
  var aviso = document.getElementById('aviso-modo-mover');

  modoMoverGlobalAtivo = !modoMoverGlobalAtivo;

  if (modoMoverGlobalAtivo) {
    blocoOrigemMoverGlobal = (typeof elementoVisualAtual !== 'undefined' && elementoVisualAtual)
      ? pegarBlocoMovelReal(elementoVisualAtual)
      : null;

    pintarTodasBordasLaranja(true);

    if (blocoOrigemMoverGlobal) {
      blocoOrigemMoverGlobal.style.outline = '3px solid #ea580c';
      blocoOrigemMoverGlobal.style.backgroundColor = 'rgba(249, 115, 22, 0.08)';
    }

    if (btn) {
      btn.innerText = '🟠 Modo Mover ATIVO (Clique para Sair)';
      btn.style.background = '#ea580c';
    }
    if (aviso) {
      aviso.style.display = 'block';
      aviso.innerText = blocoOrigemMoverGlobal
        ? '👆 Agora clique em qualquer outro bloco laranja para trocar de lugar!'
        : '👆 Clique no 1º bloco laranja que você quer mover!';
    }
  } else {
    pintarTodasBordasLaranja(false);
    if (blocoOrigemMoverGlobal) {
      blocoOrigemMoverGlobal.style.backgroundColor = '';
      blocoOrigemMoverGlobal = null;
    }
    if (btn) {
      btn.innerText = '✋ Mover';
      btn.style.background = '#0284c7';
    }
    if (aviso) aviso.style.display = 'none';
  }
}

function salvarOrdemGlobalNoBanco() {
  try {
    var containers = document.querySelectorAll('.form-grid, .pdv-grid, .cards-grid, .menu, .tabs, .box');
    var mapa = {};
    containers.forEach(function (cont, idx) {
      var chave = cont.id ? '#' + cont.id : 'grid_' + idx;
      mapa[chave] = Array.prototype.slice.call(cont.children).map(function (filho) {
        return filho.id || (filho.tagName + '|' + filho.innerText.trim().slice(0, 35));
      });
    });
    if (typeof db !== 'undefined') {
      db.ordensLayoutVisual = mapa;
      if (typeof salvarBanco === 'function') salvarBanco(db);
    }
    localStorage.setItem('pdv_layout_posicoes_v8', JSON.stringify(mapa));
  } catch (e) { console.error(e); }
}

function carregarOrdemGlobalDoBanco() {
  try {
    var mapa = (typeof db !== 'undefined' && db.ordensLayoutVisual)
      ? db.ordensLayoutVisual
      : JSON.parse(localStorage.getItem('pdv_layout_posicoes_v8') || 'null');
    if (!mapa) return;

    var containers = document.querySelectorAll('.form-grid, .pdv-grid, .cards-grid, .menu, .tabs, .box');
    containers.forEach(function (cont, idx) {
      var chave = cont.id ? '#' + cont.id : 'grid_' + idx;
      var lista = mapa[chave];
      if (!lista || !Array.isArray(lista)) return;
      var filhos = Array.prototype.slice.call(cont.children);
      lista.forEach(function (ass) {
        var achou = filhos.find(function (f) {
          return (f.id && f.id === ass) || (f.tagName + '|' + f.innerText.trim().slice(0, 35)) === ass;
        });
        if (achou) cont.appendChild(achou);
      });
    });
  } catch (e) { console.error(e); }
}

document.addEventListener('click', function (e) {
  if (!modoMoverGlobalAtivo) return;
  if (e.target.closest('#painel-inspetor-appsheet') || e.target.id === 'btn-toggle-editor-visual') return;

  e.preventDefault();
  e.stopImmediatePropagation();

  var clicado = pegarBlocoMovelReal(e.target);
  if (!clicado) return;

  var aviso = document.getElementById('aviso-modo-mover');

  if (!blocoOrigemMoverGlobal) {
    blocoOrigemMoverGlobal = clicado;
    blocoOrigemMoverGlobal.style.outline = '3px solid #ea580c';
    blocoOrigemMoverGlobal.style.backgroundColor = 'rgba(249, 115, 22, 0.12)';
    if (aviso) aviso.innerText = '✅ Selecionado! Agora clique no bloco de destino para trocar de lugar.';
  } else if (blocoOrigemMoverGlobal === clicado) {
    blocoOrigemMoverGlobal.style.backgroundColor = '';
    blocoOrigemMoverGlobal.style.outline = '2px dashed #f97316';
    blocoOrigemMoverGlobal = null;
    if (aviso) aviso.innerText = '👆 Clique no 1º bloco laranja que você quer mover!';
  } else {
    trocarPosicaoBlocosGlobal(blocoOrigemMoverGlobal, clicado);
    blocoOrigemMoverGlobal.style.backgroundColor = '';
    blocoOrigemMoverGlobal.style.outline = '2px dashed #f97316';
    blocoOrigemMoverGlobal = null;
    if (aviso) aviso.innerText = '🔄 Trocado! Clique em outros dois blocos para mover mais ou clique no botão laranja para sair.';
  }
}, true);

window.addEventListener('DOMContentLoaded', carregarOrdemGlobalDoBanco);
setTimeout(carregarOrdemGlobalDoBanco, 600);
