let itensCarrinhoPDV = [];
let tipoMovimentoModalRapido = 'entrada';

document.addEventListener('DOMContentLoaded', () => {
    configurarMenuLateral();
    configurarFormularios();
    prepararNovoPDV();
    atualizarTudo();
});

function configurarMenuLateral() {
    document.querySelectorAll('.menu-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            navegarPara(btn.dataset.tela);
        });
    });
}
function navegarPara(idTela) {
    document.querySelectorAll('.tela').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.menu-btn').forEach(b => b.classList.remove('active'));

    const telaAlvo = document.getElementById(idTela);
    if (telaAlvo) telaAlvo.classList.add('active');

    const btnAlvo = document.querySelector(`.menu-btn[data-tela="${idTela}"]`);
    if (btnAlvo) btnAlvo.classList.add('active');

    if (idTela === 'tela-pdv') prepararNovoPDV();
    if (idTela === 'tela-caixa') atualizarTelaCaixa();
    if (idTela === 'tela-carnes') atualizarTelaCarnes();
    if (idTela === 'tela-dashboard') atualizarDashboard();
    if (idTela === 'tela-inicio') atualizarTelaInicial();
}

function atualizarTudo() {
    atualizarBadgeCaixaGlobal();
    preencherSelectsVendedores();
    preencherDatalistClientes();
    renderizarTabelaClientes();
    renderizarTabelaProdutos();
    renderizarTabelaVendedores();
    renderizarTabelaDespesas();
    atualizarTelaCaixa();
    atualizarTelaCarnes();
    atualizarTelaInicial();
    setPeriodoDashboard('mes');
}
function atualizarBadgeCaixaGlobal() {
    const badge = document.getElementById('status-caixa-badge');
    const info = document.getElementById('info-caixa-atual');
    if (db.caixaAtual) {
        badge.textContent = `Caixa #${db.caixaAtual.id} Aberto`;
        badge.className = 'badge badge-aberto';
        info.textContent = `Caixa #${db.caixaAtual.id} (${db.caixaAtual.turno}) — Resp: ${db.caixaAtual.responsavelAbertura}`;
    } else {
        badge.textContent = 'Caixa Fechado';
        badge.className = 'badge badge-fechado';
        info.textContent = 'Caixa: Fechado';
    }
}

function atualizarTelaInicial() {
    const hoje = obterDataHojeISO();
    const vendasHoje = db.vendas.filter(v => v.data.startsWith(hoje) && (v.tipoAcao === 'Venda' || v.tipoAcao === 'Venda no Carnê'));
    const totalVendasHoje = vendasHoje.reduce((acc, v) => acc + Number(v.total || 0), 0);
    const lucroBrutoHoje = vendasHoje.reduce((acc, v) => acc + Number(v.lucroVenda || 0), 0);

    const despesasDiariasHoje = calcularDespesasNoPeriodo(hoje, hoje);
    const saidasHoje = db.movimentosCaixa
        .filter(m => m.operacao === 'saida' && m.data.startsWith(hoje))
        .reduce((acc, m) => acc + Number(m.valor || 0), 0);

    const lucroLiquidoHoje = lucroBrutoHoje - despesasDiariasHoje - saidasHoje;
    document.getElementById('resumo-vendas-dia').textContent = formatarMoeda(totalVendasHoje);
    document.getElementById('resumo-lucro-dia').textContent = formatarMoeda(lucroLiquidoHoje);
    const pendentes = db.parcelas.filter(p => p.status !== 'Paga');
    const vencemHoje = pendentes.filter(p => p.vencimento === hoje);
    const atrasadas = pendentes.filter(p => calcularDiasAtraso(p.vencimento) > 0);

    const somaHoje = vencemHoje.reduce((acc, p) => acc + Number(p.valorOriginal), 0);
    const somaAtraso = atrasadas.reduce((acc, p) => acc + Number(p.valorOriginal) + calcularJurosParcela(p.valorOriginal, p.vencimento), 0);

    document.getElementById('resumo-parcelas-hoje').textContent = `${vencemHoje.length} (${formatarMoeda(somaHoje)})`;
    document.getElementById('resumo-parcelas-atraso').textContent = `${atrasadas.length} (${formatarMoeda(somaAtraso)})`;

    const listaEstoque = document.getElementById('lista-estoque-baixo');
    const baixos = db.produtos.filter(p => Number(p.estoqueAtual) <= Number(p.estoqueMinimo));
    listaEstoque.innerHTML = baixos.length
        ? baixos.map(p => `<li style="margin-bottom:6px;">⚠️ <strong>${p.nome}</strong> — Restam ${p.estoqueAtual} un. (Mín: ${p.estoqueMinimo})</li>`).join('')
        : '<li>✅ Nenhum produto com estoque baixo.</li>';

    const listaVendas = document.getElementById('lista-ultimas-vendas');
    const ultimas = [...db.vendas].reverse().slice(0, 6);
    listaVendas.innerHTML = ultimas.length
        ? ultimas.map(v => `<li style="margin-bottom:6px;"><strong>${v.id}</strong> [${v.tipoAcao}] — ${v.clienteNome || 'Consumidor'} (${formatarMoeda(v.total)})</li>`).join('')
        : '<li>Nenhuma venda registrada.</li>';
}
function prepararNovoPDV() {
    document.getElementById('pdv-id-venda').value = `VND-${db.contadores.venda || 1}`;
    document.getElementById('pdv-data').value = obterDataHoraAtualISO();
    document.getElementById('pdv-tipo-acao').value = 'Venda';
    document.getElementById('pdv-busca-cliente').value = '';
    itensCarrinhoPDV = [];
    renderizarItensPDV();
    irParaEtapaPDV(1);
    aplicarRegraTipoAcaoPDV();
}

function aplicarRegraTipoAcaoPDV() {
    const tipo = document.getElementById('pdv-tipo-acao').value;
    const formCarne = document.getElementById('pdv-form-carne');
    if (tipo === 'Venda no Carnê') {
        formCarne.classList.remove('oculto');
        document.getElementById('pdv-carne-primeira-data').value = obterDataHojeISO();
    } else {
        formCarne.classList.add('oculto');
    }
    popularFiltrosProdutosPDV();
}

function alternarDiasCarnePDV() {
    const tipoVenc = document.getElementById('pdv-carne-tipo-venc').value;
    const campoDias = document.getElementById('campo-dias-carne-pdv');
    if (tipoVenc === 'Período') campoDias.classList.remove('oculto');
    else campoDias.classList.add('oculto');
}

function irParaEtapaPDV(etapa) {
    if (etapa === 3 && itensCarrinhoPDV.length === 0) {
        alert('Adicione pelo menos 1 item antes de ir para o pagamento.');
        return;
    }
    document.getElementById('pdv-etapa-1').classList.add('oculto');
    document.getElementById('pdv-etapa-2').classList.add('oculto');
    document.getElementById('pdv-etapa-3').classList.add('oculto');
    document.getElementById(`pdv-etapa-${etapa}`).classList.remove('oculto');

    if (etapa === 2) {
        document.getElementById('pdv-item-id-venda').value = document.getElementById('pdv-id-venda').value;
        document.getElementById('pdv-item-codigo').value = '';
        document.getElementById('pdv-item-qtd').value = 1;
        popularFiltrosProdutosPDV();
    }
    if (etapa === 3) prepararEtapaPagamentoPDV();
}
function popularFiltrosProdutosPDV() {
    const tipoAcao = document.getElementById('pdv-tipo-acao').value;
    const listaBase = tipoAcao === 'Venda no Carnê'
        ? db.produtos.filter(p => Number(p.entradaCarne) > 0)
        : db.produtos;

    const categorias = [...new Set(listaBase.map(p => p.categoria).filter(Boolean))];
    const selCat = document.getElementById('pdv-item-categoria');
    selCat.innerHTML = '<option value="">Todas</option>' + categorias.map(c => `<option value="${c}">${c}</option>`).join('');

    const subcategorias = [...new Set(listaBase.map(p => p.subcategoria).filter(Boolean))];
    const selSub = document.getElementById('pdv-item-subcategoria');
    selSub.innerHTML = '<option value="">Todas</option>' + subcategorias.map(s => `<option value="${s}">${s}</option>`).join('');

    filtrarProdutosPDV();
}

function filtrarProdutosPDV() {
    const tipoAcao = document.getElementById('pdv-tipo-acao').value;
    const cat = document.getElementById('pdv-item-categoria').value;
    const sub = document.getElementById('pdv-item-subcategoria').value;

    const filtrados = db.produtos.filter(p => {
        if (tipoAcao === 'Venda no Carnê' && Number(p.entradaCarne) <= 0) return false;
        if (cat && p.categoria !== cat) return false;
        if (sub && p.subcategoria !== sub) return false;
        return true;
    });

    const selProd = document.getElementById('pdv-item-produto');
    selProd.innerHTML = filtrados.length
        ? filtrados.map(p => `<option value="${p.id}">${p.nome} — ${formatarMoeda(p.valorVenda)}</option>`).join('')
        : '<option value="">Nenhum produto disponível</option>';

    selecionarProdutoPDV();
}
function selecionarProdutoPDV() {
    const idProd = document.getElementById('pdv-item-produto').value;
    const prod = db.produtos.find(p => p.id === idProd);
    if (!prod) {
        document.getElementById('pdv-item-estoque').value = 0;
        document.getElementById('pdv-item-unitario').value = 0;
        document.getElementById('pdv-item-entrada').value = 0;
        document.getElementById('pdv-item-subtotal').value = 0;
        document.getElementById('pdv-item-foto').src = '';
        return;
    }
    document.getElementById('pdv-item-estoque').value = prod.estoqueAtual;
    document.getElementById('pdv-item-unitario').value = Number(prod.valorVenda).toFixed(2);
    document.getElementById('pdv-item-entrada').value = Number(prod.entradaCarne || 0).toFixed(2);
    document.getElementById('pdv-item-foto').src = prod.foto || '';
    calcularSubtotalItemPDV();
}

function calcularSubtotalItemPDV() {
    const qtd = Number(document.getElementById('pdv-item-qtd').value) || 0;
    const unit = Number(document.getElementById('pdv-item-unitario').value) || 0;
    document.getElementById('pdv-item-subtotal').value = (qtd * unit).toFixed(2);
}

document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'pdv-item-codigo') {
        const cod = e.target.value.trim();
        const prod = db.produtos.find(p => p.codigo === cod);
        if (prod) {
            document.getElementById('pdv-item-produto').value = prod.id;
            selecionarProdutoPDV();
        }
    }
});

function confirmarItemNoPDV() {
    const idProd = document.getElementById('pdv-item-produto').value;
    const prod = db.produtos.find(p => p.id === idProd);
    if (!prod) return alert('Selecione um produto válido.');

    const qtd = Number(document.getElementById('pdv-item-qtd').value) || 1;
    const tipoAcao = document.getElementById('pdv-tipo-acao').value;

    if ((tipoAcao === 'Venda' || tipoAcao === 'Venda no Carnê') && qtd > Number(prod.estoqueAtual)) {
        return alert(`Estoque insuficiente! Disponível: ${prod.estoqueAtual}`);
    }

    itensCarrinhoPDV.push({
        produtoId: prod.id,
        nome: prod.nome,
        foto: prod.foto || '',
        qtd: qtd,
        unitario: Number(prod.valorVenda),
        entrada: Number(prod.entradaCarne || 0),
        subtotal: qtd * Number(prod.valorVenda),
        lucroUnit: Number(prod.lucro || 0)
    });

    renderizarItensPDV();
    irParaEtapaPDV(1);
}

function removerItemPDV(index) {
    itensCarrinhoPDV.splice(index, 1);
    renderizarItensPDV();
}

function renderizarItensPDV() {
    const tbody = document.getElementById('pdv-lista-itens');
    tbody.innerHTML = itensCarrinhoPDV.map((item, idx) => `
        <tr>
            <td><img src="${item.foto}" class="preview-img" style="width:40px;height:40px;"></td>
            <td>${item.nome}</td>
            <td>${item.qtd}</td>
            <td>${formatarMoeda(item.unitario)}</td>
            <td>${formatarMoeda(item.entrada * item.qtd)}</td>
            <td>${formatarMoeda(item.subtotal)}</td>
            <td><button type="button" onclick="removerItemPDV(${idx})">🗑️</button></td>
        </tr>
    `).join('');

    const total = itensCarrinhoPDV.reduce((acc, i) => acc + i.subtotal, 0);
    document.getElementById('pdv-valor-parcial').textContent = formatarMoeda(total);
}
function prepararEtapaPagamentoPDV() {
    const tipoAcao = document.getElementById('pdv-tipo-acao').value;
    const total = itensCarrinhoPDV.reduce((acc, i) => acc + i.subtotal, 0);
    const totalEntradaCarne = itensCarrinhoPDV.reduce((acc, i) => acc + (i.entrada * i.qtd), 0);

    document.getElementById('pdv-pag-total').value = total.toFixed(2);
    document.getElementById('pdv-pag-desconto').value = 0;
    document.getElementById('pdv-pag-acrescimo').value = 0;
    document.getElementById('pdv-pag-obs').value = '';

    if (tipoAcao === 'Venda no Carnê') {
        document.getElementById('pdv-pag-dinheiro').value = totalEntradaCarne.toFixed(2);
        document.getElementById('pdv-pag-pix').value = 0;
        document.getElementById('pdv-pag-cartao').value = 0;
        document.getElementById('pdv-pag-carne').value = Math.max(0, total - totalEntradaCarne).toFixed(2);
    } else if (tipoAcao === 'Venda') {
        document.getElementById('pdv-pag-dinheiro').value = total.toFixed(2);
        document.getElementById('pdv-pag-pix').value = 0;
        document.getElementById('pdv-pag-cartao').value = 0;
        document.getElementById('pdv-pag-carne').value = 0;
    } else {
        document.getElementById('pdv-pag-dinheiro').value = 0;
        document.getElementById('pdv-pag-pix').value = 0;
        document.getElementById('pdv-pag-cartao').value = 0;
        document.getElementById('pdv-pag-carne').value = 0;
    }
    calcularPagamentoPDV();
}

function calcularPagamentoPDV() {
    const totalBase = Number(document.getElementById('pdv-pag-total').value) || 0;
    const desconto = Number(document.getElementById('pdv-pag-desconto').value) || 0;
    const acrescimo = Number(document.getElementById('pdv-pag-acrescimo').value) || 0;
    const totalFinal = Math.max(0, totalBase - desconto + acrescimo);

    const din = Number(document.getElementById('pdv-pag-dinheiro').value) || 0;
    const pix = Number(document.getElementById('pdv-pag-pix').value) || 0;
    const cartao = Number(document.getElementById('pdv-pag-cartao').value) || 0;
    const carne = Number(document.getElementById('pdv-pag-carne').value) || 0;

    const jaPago = din + pix + cartao + carne;
    const troco = Math.max(0, jaPago - totalFinal);

    document.getElementById('pdv-pag-ja-pago').value = jaPago.toFixed(2);
    document.getElementById('pdv-pag-troco').value = troco.toFixed(2);
}
function finalizarVendaPDV() {
    const tipoAcao = document.getElementById('pdv-tipo-acao').value;
    if (!db.caixaAtual && (tipoAcao === 'Venda' || tipoAcao === 'Venda no Carnê')) {
        return alert('Abra o caixa antes de registrar uma venda!');
    }

    const vendId = document.getElementById('pdv-vendedor').value;
    const vendedor = db.vendedores.find(v => v.id === vendId) || { id: '', nome: 'Loja' };

    const buscaCli = document.getElementById('pdv-busca-cliente').value.trim();
    const cliente = db.clientes.find(c => `${c.nome} (${c.cpf})` === buscaCli || c.nome.toLowerCase() === buscaCli.toLowerCase());

    if (tipoAcao === 'Venda no Carnê' && !cliente) {
        return alert('Selecione um cliente cadastrado para Venda no Carnê!');
    }

    const totalBase = Number(document.getElementById('pdv-pag-total').value) || 0;
    const desconto = Number(document.getElementById('pdv-pag-desconto').value) || 0;
    const acrescimo = Number(document.getElementById('pdv-pag-acrescimo').value) || 0;
    const totalFinal = Math.max(0, totalBase - desconto + acrescimo);

    const din = Number(document.getElementById('pdv-pag-dinheiro').value) || 0;
    const pix = Number(document.getElementById('pdv-pag-pix').value) || 0;
    const cartao = Number(document.getElementById('pdv-pag-cartao').value) || 0;
    const carne = Number(document.getElementById('pdv-pag-carne').value) || 0;
    const troco = Number(document.getElementById('pdv-pag-troco').value) || 0;

    if (tipoAcao === 'Venda no Carnê') {
        const entradaMinima = itensCarrinhoPDV.reduce((acc, i) => acc + (i.entrada * i.qtd), 0);
        if ((din + pix + cartao) < entradaMinima) {
            return alert(`A entrada mínima obrigatória no carnê é ${formatarMoeda(entradaMinima)}!`);
        }
        if (cliente && cliente.limite > 0) {
            const dividaAtual = calcularDividaCliente(cliente.id);
            if ((dividaAtual + carne) > Number(cliente.limite)) {
                return alert(`Limite de compra excedido! Limite: ${formatarMoeda(cliente.limite)} | Dívida atual: ${formatarMoeda(dividaAtual)}`);
            }
        }
    }
    let lucroVenda = 0;
    if (tipoAcao === 'Venda' || tipoAcao === 'Venda no Carnê') {
        const lucroItens = itensCarrinhoPDV.reduce((acc, i) => acc + (i.lucroUnit * i.qtd), 0);
        lucroVenda = Math.max(0, lucroItens - desconto + acrescimo);

        itensCarrinhoPDV.forEach(item => {
            const p = db.produtos.find(prod => prod.id === item.produtoId);
            if (p) {
                p.estoqueAtual = Math.max(0, Number(p.estoqueAtual) - item.qtd);
                p.qtdComprar = Math.max(0, Number(p.estoqueMinimo) - Number(p.estoqueAtual));
                p.qtdVendidas = Number(p.qtdVendidas || 0) + item.qtd;
                p.totalVendidoGeral = Number(p.totalVendidoGeral || 0) + item.subtotal;
                p.lucroTotalQtd = Number(p.lucroTotalQtd || 0) + (item.lucroUnit * item.qtd);
            }
        });
    } else if (tipoAcao === 'Devolução') {
        itensCarrinhoPDV.forEach(item => {
            const p = db.produtos.find(prod => prod.id === item.produtoId);
            if (p) {
                p.estoqueAtual = Number(p.estoqueAtual) + item.qtd;
                p.qtdComprar = Math.max(0, Number(p.estoqueMinimo) - Number(p.estoqueAtual));
            }
        });
    }

    const idVenda = gerarNovoId('venda', 'VND');
    const dataVenda = document.getElementById('pdv-data').value || obterDataHoraAtualISO();

    db.vendas.push({
        id: idVenda,
        vendedorId: vendedor.id,
        vendedorNome: vendedor.nome,
        data: dataVenda,
        tipoAcao: tipoAcao,
        clienteId: cliente ? cliente.id : '',
        clienteNome: cliente ? cliente.nome : (buscaCli || 'Consumidor'),
        itens: [...itensCarrinhoPDV],
        total: tipoAcao === 'Troca' ? 0 : totalFinal,
        dinheiro: Math.max(0, din - troco),
        pix: pix,
        cartao: cartao,
        carne: carne,
        desconto: desconto,
        acrescimo: acrescimo,
        lucroVenda: lucroVenda,
        obs: document.getElementById('pdv-pag-obs').value,
        caixaId: db.caixaAtual ? db.caixaAtual.id : null
    });

    if (tipoAcao === 'Venda no Carnê' && carne > 0) {
        gerarParcelasCarnePDV(idVenda, cliente, carne);
    }

    salvarBanco();
    alert(`✅ ${tipoAcao} (${idVenda}) registrada com sucesso!`);
    atualizarTudo();
    prepararNovoPDV();
}

function gerarParcelasCarnePDV(idVenda, cliente, valorCarne) {
    const qtdParcelas = Math.max(1, Number(document.getElementById('pdv-carne-parcelas').value) || 1);
    const primeiraData = document.getElementById('pdv-carne-primeira-data').value || obterDataHojeISO();
    const tipoVenc = document.getElementById('pdv-carne-tipo-venc').value;
    const diasPeriodo = Math.max(1, Number(document.getElementById('pdv-carne-dias').value) || 30);
    const valorParcela = Number((valorCarne / qtdParcelas).toFixed(2));

    for (let i = 0; i < qtdParcelas; i++) {
        const dataBase = new Date(primeiraData + 'T12:00:00');
        if (tipoVenc === 'Mensal') dataBase.setMonth(dataBase.getMonth() + i);
        else dataBase.setDate(dataBase.getDate() + (diasPeriodo * i));

        db.parcelas.push({
            id: `PARC-${Date.now()}-${i + 1}`,
            vendaId: idVenda,
            clienteId: cliente.id,
            clienteNome: cliente.nome,
            numero: `${i + 1}/${qtdParcelas}`,
            vencimento: dataBase.toISOString().slice(0, 10),
            valorOriginal: valorParcela,
            juros: 0,
            desconto: 0,
            status: 'Pendente',
            dataPagamento: '',
            valorPago: 0,
            formaPagamento: '',
            comprovante: ''
        });
    }
}
function configurarFormularios() {
    document.getElementById('form-cliente').addEventListener('submit', salvarCliente);
    document.getElementById('form-produto').addEventListener('submit', salvarProduto);
    document.getElementById('form-vendedor').addEventListener('submit', salvarVendedor);
    document.getElementById('form-despesa').addEventListener('submit', salvarDespesa);
    document.getElementById('form-abertura-caixa').addEventListener('submit', abrirCaixa);
    document.getElementById('form-movimento-caixa').addEventListener('submit', registrarMovimentoCaixa);
    document.getElementById('form-fechamento-caixa').addEventListener('submit', fecharCaixa);
    document.getElementById('form-baixa-parcela').addEventListener('submit', confirmarBaixaParcela);
}

function preencherDatalistClientes() {
    const dl = document.getElementById('lista-clientes-datalist');
    dl.innerHTML = db.clientes.map(c => `<option value="${c.nome} (${c.cpf})">`).join('');
}

function calcularDividaCliente(clienteId) {
    return db.parcelas
        .filter(p => p.clienteId === clienteId && p.status !== 'Paga')
        .reduce((acc, p) => acc + Number(p.valorOriginal) + calcularJurosParcela(p.valorOriginal, p.vencimento), 0);
}

function salvarCliente(e) {
    e.preventDefault();
    const idExistente = document.getElementById('cli-id').value;
    const dados = {
        id: idExistente || gerarNovoId('cliente', 'CLI'),
        nome: document.getElementById('cli-nome').value,
        whatsapp1: document.getElementById('cli-whats1').value,
        whatsapp2: document.getElementById('cli-whats2').value,
        instagram: document.getElementById('cli-insta').value,
        cpf: document.getElementById('cli-cpf').value,
        rg: document.getElementById('cli-rg').value,
        nascimento: document.getElementById('cli-nasc').value,
        endereco: document.getElementById('cli-endereco').value,
        cidade: document.getElementById('cli-cidade').value,
        profissao: document.getElementById('cli-profissao').value,
        salario: Number(document.getElementById('cli-salario').value) || 0,
        limite: Number(document.getElementById('cli-limite').value) || 0
    };

    const idx = db.clientes.findIndex(c => c.id === dados.id);
    if (idx >= 0) db.clientes[idx] = dados;
    else db.clientes.push(dados);

    salvarBanco();
    limparFormCliente();
    atualizarTudo();
    alert('✅ Cliente salvo com sucesso!');
}

function limparFormCliente() {
    document.getElementById('form-cliente').reset();
    document.getElementById('cli-id').value = '';
}
function renderizarTabelaClientes() {
    const tbody = document.getElementById('tabela-clientes');
    tbody.innerHTML = db.clientes.map(c => {
        const divida = calcularDividaCliente(c.id);
        const badge = divida > 0
            ? '<span class="badge badge-devendo">Devendo</span>'
            : '<span class="badge badge-em-dia">Em Dia</span>';
        return `
            <tr>
                <td>${c.id}</td>
                <td>${c.nome}</td>
                <td>${c.whatsapp1}</td>
                <td>${c.cpf}</td>
                <td>${badge}</td>
                <td>${formatarMoeda(divida)}</td>
                <td>${formatarMoeda(c.limite)}</td>
                <td>
                    <button type="button" onclick="verDetalhesCliente('${c.id}')">📊 Histórico</button>
                    <button type="button" onclick="editarCliente('${c.id}')">✏️</button>
                </td>
            </tr>
        `;
    }).join('');
}

function editarCliente(id) {
    const c = db.clientes.find(cli => cli.id === id);
    if (!c) return;
    document.getElementById('cli-id').value = c.id;
    document.getElementById('cli-nome').value = c.nome;
    document.getElementById('cli-whats1').value = c.whatsapp1;
    document.getElementById('cli-whats2').value = c.whatsapp2;
    document.getElementById('cli-insta').value = c.instagram;
    document.getElementById('cli-cpf').value = c.cpf;
    document.getElementById('cli-rg').value = c.rg;
    document.getElementById('cli-nasc').value = c.nascimento;
    document.getElementById('cli-endereco').value = c.endereco;
    document.getElementById('cli-cidade').value = c.cidade;
    document.getElementById('cli-profissao').value = c.profissao;
    document.getElementById('cli-salario').value = c.salario;
    document.getElementById('cli-limite').value = c.limite;
}

function verDetalhesCliente(id) {
    const c = db.clientes.find(cli => cli.id === id);
    if (!c) return;

    const divida = calcularDividaCliente(c.id);
    const vendasCli = db.vendas.filter(v => v.clienteId === c.id && (v.tipoAcao === 'Venda' || v.tipoAcao === 'Venda no Carnê'));
    let qtdTotal = 0;
    let investido = 0;
    let lucroDado = 0;
    const mapaProdutos = {};

    vendasCli.forEach(v => {
        investido += Number(v.total || 0);
        lucroDado += Number(v.lucroVenda || 0);
        v.itens.forEach(item => {
            qtdTotal += Number(item.qtd || 0);
            if (!mapaProdutos[item.nome]) {
                mapaProdutos[item.nome] = { nome: item.nome, foto: item.foto, qtd: 0, total: 0 };
            }
            mapaProdutos[item.nome].qtd += Number(item.qtd || 0);
            mapaProdutos[item.nome].total += Number(item.subtotal || 0);
        });
    });

    document.getElementById('detalhes-cliente-box').classList.remove('oculto');
    document.getElementById('det-cli-titulo').textContent = `Histórico: ${c.nome}`;
    const statusBadge = document.getElementById('det-cli-status-divida');
    statusBadge.textContent = divida > 0 ? 'Devendo' : 'Em Dia';
    statusBadge.className = divida > 0 ? 'badge badge-devendo' : 'badge badge-em-dia';

    document.getElementById('det-cli-divida').textContent = formatarMoeda(divida);
    document.getElementById('det-cli-qtd-total').textContent = qtdTotal;
    document.getElementById('det-cli-investido').textContent = formatarMoeda(investido);
    document.getElementById('det-cli-lucro').textContent = formatarMoeda(lucroDado);

    const galeria = document.getElementById('det-cli-produtos-fotos');
    const listaProds = Object.values(mapaProdutos);
    galeria.innerHTML = listaProds.length
        ? listaProds.map(p => `<div class="item-galeria"><img src="${p.foto}"><h5>${p.nome}</h5><p>${p.qtd} un. (${formatarMoeda(p.total)})</p></div>`).join('')
        : '<p>Nenhuma compra concluída por este cliente.</p>';
}
// --- CÁLCULO DE MÉTRICAS POR CATEGORIA E SUBCATEGORIA ---
// --- CÁLCULO DE MÉTRICAS POR CATEGORIA E SUBCATEGORIA ---
function calcularMetricasGrupo(listaProdutos) {
    let vendidas = 0;
    let investido = 0;
    let lucro = 0;

    listaProdutos.forEach(p => {
        const est = Number(p.estoqueAtual) || 0;
        const custo = p.precoCusto !== undefined ? Number(p.precoCusto) : Math.max(0, Number(p.valorVenda) - Number(p.lucro));
        const lucroUnit = Number(p.valorVenda) - custo;

        vendidas += Number(p.qtdVendidas) || 0;
        investido += custo * est;
        lucro += lucroUnit * est;
    });

    return { vendidas, investido, lucro };
}

function gerarBadgesMetricasHTML(m) {
    return `
        <span class="tag-metrica-cat">📦 Já Vendidas: <strong>${m.vendidas} un.</strong></span>
        <span class="tag-metrica-cat">💰 Investido: <strong>${formatarMoeda(m.investido)}</strong></span>
        <span class="tag-metrica-cat tag-metrica-lucro">📈 Lucro Total: <strong>${formatarMoeda(m.lucro)}</strong></span>
    `;
}

// --- CATEGORIAS E SUBCATEGORIAS COM LISTA + 3 PONTINHOS + BOTÃO ADICIONAR NOVA ---
function garantirCategoriasNoBanco() {
    if (!db.categorias) db.categorias = {};
    db.produtos.forEach(p => {
        if (p.categoria) {
            if (!db.categorias[p.categoria]) db.categorias[p.categoria] = [];
            if (p.subcategoria && !db.categorias[p.categoria].includes(p.subcategoria)) {
                db.categorias[p.categoria].push(p.subcategoria);
            }
        }
    });
    if (Object.keys(db.categorias).length === 0) {
        db.categorias = { 'Eletrônicos': ['Celulares', 'Acessórios'] };
    }
    salvarBanco();
}

function alternarDropdownCustom(idPainel) {
    document.querySelectorAll('.dropdown-custom-painel').forEach(p => {
        if (p.id !== idPainel) p.classList.add('oculto');
    });
    const painel = document.getElementById(idPainel);
    if (!painel) return;

    if (idPainel === 'dropdown-lista-categoria') renderizarDropdownCategorias();
    if (idPainel === 'dropdown-lista-subcategoria') renderizarDropdownSubcategorias();
    painel.classList.toggle('oculto');
}

document.addEventListener('click', (e) => {
    if (!e.target.closest('.dropdown-custom-painel') && !e.target.closest('.btn-select-custom')) {
        document.querySelectorAll('.dropdown-custom-painel').forEach(p => p.classList.add('oculto'));
    }
    if (!e.target.closest('.menu-pontos-wrapper')) {
        document.querySelectorAll('.menu-pontos-dropdown').forEach(m => m.classList.add('oculto'));
    }
});

function renderizarDropdownCategorias() {
    garantirCategoriasNoBanco();
    const container = document.getElementById('itens-dropdown-categoria');
    const cats = Object.keys(db.categorias);

    container.innerHTML = cats.map((cat, idx) => `
        <div class="dropdown-custom-item">
            <span style="flex:1; font-weight:500;" onclick="selecionarCategoriaForm('${cat}')">📁 ${cat}</span>
            <div class="menu-pontos-wrapper" onclick="event.stopPropagation()">
                <button type="button" class="btn-pontos" onclick="alternarMenuPontos('cat-${idx}')">⋮</button>
                <div id="menu-pontos-cat-${idx}" class="menu-pontos-dropdown oculto">
                    <button type="button" onclick="renomearCategoria('${cat}')">✏️ Editar</button>
                    <button type="button" style="color:#dc2626;" onclick="excluirCategoria('${cat}')">🗑️ Deletar</button>
                </div>
            </div>
        </div>
    `).join('');
}

function selecionarCategoriaForm(cat) {
    document.getElementById('prod-categoria').value = cat;
    document.getElementById('texto-categoria-selecionada').textContent = `📁 ${cat}`;
    document.getElementById('dropdown-lista-categoria').classList.add('oculto');

    const subs = db.categorias[cat] || [];
    if (subs.length > 0) {
        selecionarSubcategoriaForm(subs[0]);
    } else {
        document.getElementById('prod-subcategoria').value = '';
        document.getElementById('texto-subcategoria-selecionada').textContent = 'Selecione uma Subcategoria...';
    }
}
function renderizarDropdownSubcategorias() {
    garantirCategoriasNoBanco();
    const cat = document.getElementById('prod-categoria').value;
    const container = document.getElementById('itens-dropdown-subcategoria');

    if (!cat) {
        container.innerHTML = '<div style="padding:12px; color:#64748b; font-size:13px;">Selecione uma categoria primeiro.</div>';
        return;
    }

    const subs = db.categorias[cat] || [];
    container.innerHTML = subs.length
        ? subs.map((sub, idx) => `
            <div class="dropdown-custom-item">
                <span style="flex:1;" onclick="selecionarSubcategoriaForm('${sub}')">↳ ${sub}</span>
                <div class="menu-pontos-wrapper" onclick="event.stopPropagation()">
                    <button type="button" class="btn-pontos" onclick="alternarMenuPontos('sub-${idx}')">⋮</button>
                    <div id="menu-pontos-sub-${idx}" class="menu-pontos-dropdown oculto">
                        <button type="button" onclick="renomearSubcategoria('${cat}', '${sub}')">✏️ Editar</button>
                        <button type="button" style="color:#dc2626;" onclick="excluirSubcategoria('${cat}', '${sub}')">🗑️ Deletar</button>
                    </div>
                </div>
            </div>
        `).join('')
        : '<div style="padding:12px; color:#64748b; font-size:13px;">Nenhuma subcategoria cadastrada.</div>';
}

function selecionarSubcategoriaForm(sub) {
    document.getElementById('prod-subcategoria').value = sub;
    document.getElementById('texto-subcategoria-selecionada').textContent = `↳ ${sub}`;
    document.getElementById('dropdown-lista-subcategoria').classList.add('oculto');
}

function adicionarNovaCategoriaInline() {
    const nome = prompt('Digite o nome da nova Categoria:');
    if (!nome || !nome.trim()) return;
    const limpo = nome.trim();
    if (!db.categorias[limpo]) db.categorias[limpo] = [];
    salvarBanco();
    renderizarDropdownCategorias();
    selecionarCategoriaForm(limpo);
    popularFiltrosTopoProdutos();
}

function adicionarNovaSubcategoriaInline() {
    const cat = document.getElementById('prod-categoria').value;
    if (!cat) return alert('Selecione primeiro uma Categoria!');
    const nome = prompt(`Digite o nome da nova Subcategoria em "${cat}":`);
    if (!nome || !nome.trim()) return;
    const limpo = nome.trim();
    if (!db.categorias[cat].includes(limpo)) db.categorias[cat].push(limpo);
    salvarBanco();
    renderizarDropdownSubcategorias();
    selecionarSubcategoriaForm(limpo);
    popularFiltrosTopoProdutos();
}

function renomearCategoria(antiga) {
    const nova = prompt(`Editar nome da categoria "${antiga}":`, antiga);
    if (!nova || !nova.trim() || nova.trim() === antiga) return;
    const limpo = nova.trim();
    db.categorias[limpo] = db.categorias[antiga];
    delete db.categorias[antiga];
    db.produtos.forEach(p => { if (p.categoria === antiga) p.categoria = limpo; });
    salvarBanco();
    renderizarDropdownCategorias();
    if (document.getElementById('prod-categoria').value === antiga) selecionarCategoriaForm(limpo);
    renderizarTabelaProdutos();
}

function excluirCategoria(cat) {
    if (!confirm(`Deseja deletar a categoria "${cat}"?`)) return;
    delete db.categorias[cat];
    salvarBanco();
    if (document.getElementById('prod-categoria').value === cat) {
        document.getElementById('prod-categoria').value = '';
        document.getElementById('texto-categoria-selecionada').textContent = 'Selecione uma Categoria...';
    }
    renderizarDropdownCategorias();
    popularFiltrosTopoProdutos();
}

function renomearSubcategoria(cat, antiga) {
    const nova = prompt(`Editar nome da subcategoria "${antiga}":`, antiga);
    if (!nova || !nova.trim() || nova.trim() === antiga) return;
    const limpo = nova.trim();
    const idx = db.categorias[cat].indexOf(antiga);
    if (idx >= 0) db.categorias[cat][idx] = limpo;
    db.produtos.forEach(p => { if (p.categoria === cat && p.subcategoria === antiga) p.subcategoria = limpo; });
    salvarBanco();
    renderizarDropdownSubcategorias();
    if (document.getElementById('prod-subcategoria').value === antiga) selecionarSubcategoriaForm(limpo);
    renderizarTabelaProdutos();
}

function excluirSubcategoria(cat, sub) {
    if (!confirm(`Deseja deletar a subcategoria "${sub}"?`)) return;
    db.categorias[cat] = db.categorias[cat].filter(s => s !== sub);
    salvarBanco();
    if (document.getElementById('prod-subcategoria').value === sub) {
        document.getElementById('prod-subcategoria').value = '';
        document.getElementById('texto-subcategoria-selecionada').textContent = 'Selecione uma Subcategoria...';
    }
    renderizarDropdownSubcategorias();
    popularFiltrosTopoProdutos();
}

function popularFiltrosTopoProdutos() {
    garantirCategoriasNoBanco();
    const cats = Object.keys(db.categorias);
    const selFiltroCat = document.getElementById('filtro-prod-categoria');
    if (selFiltroCat) {
        const atualF = selFiltroCat.value;
        selFiltroCat.innerHTML = '<option value="">Todas as Categorias</option>' + cats.map(c => `<option value="${c}">${c}</option>`).join('');
        if (atualF && cats.includes(atualF)) selFiltroCat.value = atualF;
        atualizarFiltroSubcategoriaLista();
    }
}

function atualizarFiltroSubcategoriaLista() {
    const cat = document.getElementById('filtro-prod-categoria').value;
    const selSub = document.getElementById('filtro-prod-subcategoria');
    if (!selSub) return;
    if (!cat) {
        const todasSubs = [...new Set(Object.values(db.categorias || {}).flat())];
        selSub.innerHTML = '<option value="">Todas as Subcategorias</option>' + todasSubs.map(s => `<option value="${s}">${s}</option>`).join('');
    } else {
        const subs = db.categorias[cat] || [];
        selSub.innerHTML = '<option value="">Todas as Subcategorias</option>' + subs.map(s => `<option value="${s}">${s}</option>`).join('');
    }
}
// --- FORMULÁRIO DE PRODUTOS (14 CAMPOS NA ORDEM EXATA) ---
function abrirFormNovoProduto() {
    garantirCategoriasNoBanco();
    document.getElementById('form-produto').reset();
    document.getElementById('prod-id').value = '';
    document.getElementById('prod-foto-base64').value = '';
    document.getElementById('prod-foto-preview').src = 'https://placehold.co';

    const primeiraCat = Object.keys(db.categorias)[0] || '';
    if (primeiraCat) selecionarCategoriaForm(primeiraCat);

    document.getElementById('prod-lucro').value = 'R$ 0,00';
    document.getElementById('prod-lucro-total').value = 'R$ 0,00';
    document.getElementById('titulo-form-produto').textContent = '➕ Cadastrar Novo Produto';
    document.getElementById('box-form-produto').classList.remove('oculto');
}

function fecharFormProduto() {
    document.getElementById('box-form-produto').classList.add('oculto');
    document.getElementById('form-produto').reset();
    document.getElementById('prod-id').value = '';
}

function processarUploadFotoProduto(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('prod-foto-base64').value = e.target.result;
        document.getElementById('prod-foto-preview').src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function calcularValoresProduto() {
    const custo = Number(document.getElementById('prod-custo').value) || 0;
    const venda = Number(document.getElementById('prod-valor-venda').value) || 0;
    const atual = Number(document.getElementById('prod-estoque-atual').value) || 0;

    const lucroUnit = venda - custo;
    const lucroTotal = lucroUnit * atual;

    document.getElementById('prod-lucro').value = formatarMoeda(lucroUnit);
    document.getElementById('prod-lucro-total').value = formatarMoeda(lucroTotal);
}

function salvarProduto(e) {
    e.preventDefault();
    const cat = document.getElementById('prod-categoria').value;
    const sub = document.getElementById('prod-subcategoria').value;
    if (!cat || !sub) return alert('Selecione uma Categoria e uma Subcategoria antes de salvar!');

    const idExistente = document.getElementById('prod-id').value;
    const prodAnterior = db.produtos.find(p => p.id === idExistente);

    const custo = Number(document.getElementById('prod-custo').value) || 0;
    const venda = Number(document.getElementById('prod-valor-venda').value) || 0;
    const atual = Number(document.getElementById('prod-estoque-atual').value) || 0;
    const minimo = Number(document.getElementById('prod-estoque-minimo').value) || 0;
    const lucroUnit = venda - custo;

    const fotoEscolhida = document.getElementById('prod-foto-base64').value || (prodAnterior ? prodAnterior.foto : 'https://placehold.co');

    const dados = {
        id: idExistente || gerarNovoId('produto', 'PROD'),
        codigo: document.getElementById('prod-codigo').value.trim(),
        categoria: cat,
        subcategoria: sub,
        nome: document.getElementById('prod-nome').value.trim(),
        foto: fotoEscolhida,
        video: document.getElementById('prod-video').value.trim(),
        precoCusto: custo,
        valorVenda: venda,
        valorCarne: Number(document.getElementById('prod-valor-carne').value) || venda,
        entradaCarne: Number(document.getElementById('prod-entrada-carne').value) || 0,
        lucro: lucroUnit,
        estoqueAtual: atual,
        estoqueMinimo: minimo,
        qtdComprar: Math.max(0, minimo - atual),
        qtdVendidas: prodAnterior ? Number(prodAnterior.qtdVendidas || 0) : 0,
        totalVendidoGeral: prodAnterior ? Number(prodAnterior.totalVendidoGeral || 0) : 0,
        lucroTotalQtd: lucroUnit * atual
    };

    const idx = db.produtos.findIndex(p => p.id === dados.id);
    if (idx >= 0) db.produtos[idx] = dados;
    else db.produtos.push(dados);

    salvarBanco();
    fecharFormProduto();
    atualizarTudo();
    alert('✅ Produto salvo com sucesso!');
}

function editarProduto(id) {
    const p = db.produtos.find(prod => prod.id === id);
    if (!p) return;
    garantirCategoriasNoBanco();

    const custoCalculado = p.precoCusto !== undefined ? Number(p.precoCusto) : Math.max(0, Number(p.valorVenda) - Number(p.lucro));

    document.getElementById('prod-id').value = p.id;
    document.getElementById('prod-codigo').value = p.codigo || '';
    selecionarCategoriaForm(p.categoria);
    selecionarSubcategoriaForm(p.subcategoria);
    document.getElementById('prod-nome').value = p.nome;

    document.getElementById('prod-foto-base64').value = p.foto || '';
    document.getElementById('prod-foto-preview').src = p.foto || 'https://placehold.co';
    document.getElementById('prod-video').value = p.video || '';

    document.getElementById('prod-custo').value = custoCalculado.toFixed(2);
    document.getElementById('prod-valor-venda').value = Number(p.valorVenda).toFixed(2);
    document.getElementById('prod-valor-carne').value = Number(p.valorCarne || p.valorVenda).toFixed(2);
    document.getElementById('prod-entrada-carne').value = Number(p.entradaCarne || 0).toFixed(2);
    document.getElementById('prod-estoque-atual').value = p.estoqueAtual;
    document.getElementById('prod-estoque-minimo').value = p.estoqueMinimo;

    calcularValoresProduto();
    document.getElementById('titulo-form-produto').textContent = `✏️ Editando: ${p.nome}`;
    document.getElementById('box-form-produto').classList.remove('oculto');
    document.getElementById('box-form-produto').scrollIntoView({ behavior: 'smooth' });
}

function deletarProduto(id) {
    const p = db.produtos.find(prod => prod.id === id);
    if (!p) return;
    if (!confirm(`Tem certeza que deseja deletar o produto "${p.nome}"?`)) return;
    db.produtos = db.produtos.filter(prod => prod.id !== id);
    salvarBanco();
    atualizarTudo();
}

function abrirVideoProduto(url, nome) {
    if (!url) return alert('Este produto não possui link de vídeo cadastrado.');
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    if (match && match[1]) {
        document.getElementById('titulo-modal-video').textContent = `🎬 ${nome}`;
        document.getElementById('iframe-video-produto').src = `https://youtube.com{match[1]}?autoplay=1`;
        document.getElementById('modal-video-produto').classList.remove('oculto');
    } else {
        window.open(url, '_blank');
    }
}

function fecharModalVideoProduto() {
    document.getElementById('iframe-video-produto').src = '';
    document.getElementById('modal-video-produto').classList.add('oculto');
}

function alternarMenuPontos(id) {
    document.querySelectorAll('.menu-pontos-dropdown').forEach(m => {
        if (m.id !== `menu-pontos-${id}`) m.classList.add('oculto');
    });
    const el = document.getElementById(`menu-pontos-${id}`);
    if (el) el.classList.toggle('oculto');
}
// --- RENDERIZAÇÃO IMEDIATA DA TELA DE PRODUTOS ---
function renderizarTabelaProdutos() {
    popularFiltrosTopoProdutos();

    const resumoGeral = calcularMetricasGrupo(db.produtos);
    const totalEstoque = db.produtos.reduce((acc, p) => acc + (Number(p.estoqueAtual) || 0), 0);

    const elEst = document.getElementById('prod-resumo-estoque');
    if (elEst) {
        elEst.textContent = `${totalEstoque} un.`;
        document.getElementById('prod-resumo-investido').textContent = formatarMoeda(resumoGeral.investido);
        document.getElementById('prod-resumo-lucro').textContent = formatarMoeda(resumoGeral.lucro);
        document.getElementById('prod-resumo-vendidos').textContent = `${resumoGeral.vendidas} un.`;
    }

    const busca = (document.getElementById('filtro-prod-busca')?.value || '').toLowerCase().trim();
    const catFiltro = document.getElementById('filtro-prod-categoria')?.value || '';
    const subFiltro = document.getElementById('filtro-prod-subcategoria')?.value || '';

    const filtrados = db.produtos.filter(p => {
        if (catFiltro && p.categoria !== catFiltro) return false;
        if (subFiltro && p.subcategoria !== subFiltro) return false;
        if (busca) {
            const matchNome = (p.nome || '').toLowerCase().includes(busca);
            const matchCod = (p.codigo || '').toLowerCase().includes(busca);
            if (!matchNome && !matchCod) return false;
        }
        return true;
    });

    const container = document.getElementById('container-produtos-agrupados');
    if (!container) return;

    if (filtrados.length === 0) {
        container.innerHTML = '<div class="card-premium"><p style="margin:0; color:#64748b;">Nenhum produto encontrado com esses filtros.</p></div>';
        return;
    }

    const grupos = {};
    filtrados.forEach(p => {
        const cat = p.categoria || 'Sem Categoria';
        const sub = p.subcategoria || 'Geral';
        if (!grupos[cat]) grupos[cat] = {};
        if (!grupos[cat][sub]) grupos[cat][sub] = [];
        grupos[cat][sub].push(p);
    });

    container.innerHTML = Object.keys(grupos).sort().map(cat => {
        const todosDaCat = Object.values(grupos[cat]).flat();
        const mCat = calcularMetricasGrupo(todosDaCat);

        const subcategoriasHTML = Object.keys(grupos[cat]).sort().map(sub => {
            const listaProds = grupos[cat][sub];
            const mSub = calcularMetricasGrupo(listaProds);

            const linhasHTML = listaProds.map(p => {
                const custo = p.precoCusto !== undefined ? Number(p.precoCusto) : Math.max(0, Number(p.valorVenda) - Number(p.lucro));
                const lucroUnit = Number(p.valorVenda) - custo;
                const lucroTotalProd = lucroUnit * Number(p.estoqueAtual || 0);
                const comprar = Math.max(0, Number(p.estoqueMinimo) - Number(p.estoqueAtual));
                const btnVideo = p.video
                    ? `<br><button type="button" style="font-size:11px; padding:3px 8px; margin-top:4px; background:#ef4444; color:#fff; border:none; border-radius:5px; cursor:pointer; font-weight:600;" onclick="abrirVideoProduto('${p.video}', '${p.nome}')">▶️ Ver Vídeo</button>`
                    : '';

                return `
                    <tr>
                        <td><img src="${p.foto}" style="width:46px;height:46px;object-fit:cover;border-radius:8px;border:1px solid #e2e8f0;"></td>
                        <td><span style="background:#f1f5f9; padding:2px 6px; border-radius:4px; font-size:11px; color:#475569; font-weight:600;">${p.codigo || 'S/C'}</span> <strong>${p.nome}</strong>${btnVideo}</td>
                        <td>${formatarMoeda(custo)}</td>
                        <td><strong style="color:#0f172a;">${formatarMoeda(p.valorVenda)}</strong></td>
                        <td>${formatarMoeda(p.valorCarne || p.valorVenda)}</td>
                        <td>${formatarMoeda(p.entradaCarne || 0)}</td>
                        <td style="color:#16a34a; font-weight:600;">${formatarMoeda(lucroUnit)}</td>
                        <td style="color:#16a34a; font-weight:700;">${formatarMoeda(lucroTotalProd)}</td>
                        <td><strong>${p.qtdVendidas || 0} un.</strong></td>
                        <td>Mín: ${p.estoqueMinimo} | <strong>Atual: ${p.estoqueAtual}</strong></td>
                        <td>${comprar > 0 ? `<span class="badge badge-devendo">🛒 ${comprar} un.</span>` : '<span class="badge badge-em-dia">🛒 0</span>'}</td>
                        <td>
                            <div class="menu-pontos-wrapper">
                                <button type="button" class="btn-pontos" onclick="alternarMenuPontos('${p.id}')">⋮</button>
                                <div id="menu-pontos-${p.id}" class="menu-pontos-dropdown oculto">
                                    <button type="button" onclick="editarProduto('${p.id}')">✏️ Editar</button>
                                    <button type="button" style="color:#dc2626;" onclick="deletarProduto('${p.id}')">🗑️ Deletar</button>
                                </div>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');

            return `
                <div class="subcat-box">
                    <div class="subcat-header">
                        <strong style="font-size:14px; color:#1e293b;">↳ Subcategoria: ${sub}</strong>
                        ${gerarBadgesMetricasHTML(mSub)}
                    </div>
                    <div style="overflow-x:auto;">
                        <table class="tabela-premium">
                            <thead>
                                <tr>
                                    <th>Foto</th>
                                    <th>Código — Nome</th>
                                    <th>Custo</th>
                                    <th>Venda</th>
                                    <th>Valor Carnê</th>
                                    <th>Entrada Carnê</th>
                                    <th>Lucro Unit.</th>
                                    <th>Lucro Total</th>
                                    <th>Vendidos</th>
                                    <th>Estoque (Mín / Atual)</th>
                                    <th>A Comprar</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody>${linhasHTML}</tbody>
                        </table>
                    </div>
                </div>
            `;
        }).join('');

        return `
            <div class="cat-card-container">
                <div style="display:flex; align-items:center; flex-wrap:wrap; gap:10px; padding-bottom:12px; border-bottom:1px solid #e2e8f0;">
                    <h3 style="margin:0; font-size:18px; color:#0f172a;">📁 ${cat}</h3>
                    ${gerarBadgesMetricasHTML(mCat)}
                </div>
                ${subcategoriasHTML}
            </div>
        `;
    }).join('');
}


function preencherSelectsVendedores() {
    const ativos = db.vendedores.filter(v => v.status === 'Ativo');
    const options = ativos.map(v => `<option value="${v.id}">${v.nome}</option>`).join('');
    ['pdv-vendedor', 'abertura-responsavel', 'fech-responsavel'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = options;
    });
}

function salvarVendedor(e) {
    e.preventDefault();
    const idExistente = document.getElementById('vend-id').value;
    const dados = {
        id: idExistente || gerarNovoId('vendedor', 'VEND'),
        nome: document.getElementById('vend-nome').value,
        foto: document.getElementById('vend-foto').value || 'https://placeholder.com',
        whatsapp: document.getElementById('vend-whats').value,
        cargo: document.getElementById('vend-cargo').value,
        comissao: Number(document.getElementById('vend-comissao').value) || 0,
        status: document.getElementById('vend-status').value
    };

    const idx = db.vendedores.findIndex(v => v.id === dados.id);
    if (idx >= 0) db.vendedores[idx] = dados;
    else db.vendedores.push(dados);

    salvarBanco();
    limparFormVendedor();
    atualizarTudo();
    alert('✅ Vendedor salvo!');
}

function limparFormVendedor() {
    document.getElementById('form-vendedor').reset();
    document.getElementById('vend-id').value = '';
}

function renderizarTabelaVendedores() {
    const tbody = document.getElementById('tabela-vendedores');
    tbody.innerHTML = db.vendedores.map(v => `
        <tr>
            <td><img src="${v.foto}" class="preview-img" style="width:40px;height:40px;"></td>
            <td>${v.id}</td>
            <td>${v.nome}</td>
            <td>${v.cargo}</td>
            <td>${v.status}</td>
            <td>
                <button type="button" onclick="verDetalhesVendedor('${v.id}')">📊 Desempenho</button>
                <button type="button" onclick="editarVendedor('${v.id}')">✏️</button>
            </td>
        </tr>
    `).join('');
}

function editarVendedor(id) {
    const v = db.vendedores.find(vend => vend.id === id);
    if (!v) return;
    document.getElementById('vend-id').value = v.id;
    document.getElementById('vend-nome').value = v.nome;
    document.getElementById('vend-foto').value = v.foto;
    document.getElementById('vend-whats').value = v.whatsapp;
    document.getElementById('vend-cargo').value = v.cargo;
    document.getElementById('vend-comissao').value = v.comissao;
    document.getElementById('vend-status').value = v.status;
}

function verDetalhesVendedor(id) {
    const v = db.vendedores.find(vend => vend.id === id);
    if (!v) return;

    const vendasVend = db.vendas.filter(vnd => vnd.vendedorId === v.id && (vnd.tipoAcao === 'Venda' || vnd.tipoAcao === 'Venda no Carnê'));
    let qtdTotal = 0;
    let valorTotal = 0;
    let lucroTotal = 0;
    const mapaProds = {};

    vendasVend.forEach(vnd => {
        valorTotal += Number(vnd.total || 0);
        lucroTotal += Number(vnd.lucroVenda || 0);
        vnd.itens.forEach(item => {
            qtdTotal += Number(item.qtd || 0);
            if (!mapaProds[item.nome]) mapaProds[item.nome] = { nome: item.nome, foto: item.foto, qtd: 0, total: 0 };
            mapaProds[item.nome].qtd += Number(item.qtd || 0);
            mapaProds[item.nome].total += Number(item.subtotal || 0);
        });
    });

    document.getElementById('detalhes-vendedor-box').classList.remove('oculto');
    document.getElementById('det-vend-titulo').textContent = `Desempenho: ${v.nome}`;
    document.getElementById('det-vend-qtd-total').textContent = qtdTotal;
    document.getElementById('det-vend-valor-total').textContent = formatarMoeda(valorTotal);
    document.getElementById('det-vend-lucro-total').textContent = formatarMoeda(lucroTotal);

    const galeria = document.getElementById('det-vend-produtos-fotos');
    const lista = Object.values(mapaProds);
    galeria.innerHTML = lista.length
        ? lista.map(p => `<div class="item-galeria"><img src="${p.foto}"><h5>${p.nome}</h5><p>${p.qtd} un. (${formatarMoeda(p.total)})</p></div>`).join('')
        : '<p>Nenhuma venda registrada para este vendedor.</p>';
}
function ajustarDiasPadraoDespesa() {
    const tipo = document.getElementById('desp-tipo-periodo').value;
    if (tipo === 'Por Mês') document.getElementById('desp-dias').value = 30;
    if (tipo === 'Por Ano') document.getElementById('desp-dias').value = 365;
    calcularRateioDespesa();
}

function calcularRateioDespesa() {
    const valor = Number(document.getElementById('desp-valor').value) || 0;
    const dias = Math.max(1, Number(document.getElementById('desp-dias').value) || 1);
    document.getElementById('desp-valor-diario').value = (valor / dias).toFixed(2);
}

function salvarDespesa(e) {
    e.preventDefault();
    const valor = Number(document.getElementById('desp-valor').value) || 0;
    const dias = Math.max(1, Number(document.getElementById('desp-dias').value) || 1);
    const nova = {
        id: gerarNovoId('despesa', 'DESP'),
        nome: document.getElementById('desp-nome').value,
        categoria: document.getElementById('desp-categoria').value,
        valor: valor,
        tipoPeriodo: document.getElementById('desp-tipo-periodo').value,
        dias: dias,
        valorDiario: Number((valor / dias).toFixed(2)),
        dataInicio: document.getElementById('desp-data-inicio').value || obterDataHojeISO(),
        status: document.getElementById('desp-status').value
    };
    db.despesas.push(nova);
    salvarBanco();
    document.getElementById('form-despesa').reset();
    atualizarTudo();
    alert('✅ Despesa cadastrada e rateada por dia!');
}

function renderizarTabelaDespesas() {
    const tbody = document.getElementById('tabela-despesas');
    tbody.innerHTML = db.despesas.map(d => `
        <tr>
            <td>${d.id}</td>
            <td>${d.nome}</td>
            <td>${d.tipoPeriodo}</td>
            <td>${formatarMoeda(d.valor)}</td>
            <td>${d.dias} dias</td>
            <td><strong>${formatarMoeda(d.valorDiario)}/dia</strong></td>
            <td>${d.dataInicio}</td>
            <td>${d.status}</td>
            <td><button type="button" onclick="alternarStatusDespesa('${d.id}')">🔄 Status</button></td>
        </tr>
    `).join('');
}

function alternarStatusDespesa(id) {
    const d = db.despesas.find(desp => desp.id === id);
    if (d) {
        d.status = d.status === 'Pendente' ? 'Paga' : 'Pendente';
        salvarBanco();
        renderizarTabelaDespesas();
    }
}
function atualizarTelaCaixa() {
    document.getElementById('abertura-id-caixa').textContent = db.caixaAtual ? db.caixaAtual.id : (db.contadores.caixa || 1);
    document.getElementById('abertura-data').value = obterDataHoraAtualISO();
    if (!db.caixaAtual) {
        document.getElementById('abertura-valor').value = Number(db.proximoCaixaValor || 0).toFixed(2);
    }

    document.getElementById('mov-id').value = `MOV-${db.contadores.movimento || 1}`;
    document.getElementById('mov-id-caixa').value = db.caixaAtual ? db.caixaAtual.id : 'Fechado';
    alternarCamposMovimentoCaixa();

    calcularResumoFechamentoCaixa();
}

function alternarCamposMovimentoCaixa() {
    const op = document.getElementById('mov-operacao').value;
    const campoTipo = document.getElementById('campo-mov-tipo-entrada');
    if (op === 'entrada') campoTipo.classList.remove('oculto');
    else campoTipo.classList.add('oculto');
}

function abrirCaixa(e) {
    e.preventDefault();
    if (db.caixaAtual) return alert('Já existe um caixa aberto! Feche-o antes de abrir outro.');

    const vendId = document.getElementById('abertura-responsavel').value;
    const vend = db.vendedores.find(v => v.id === vendId) || { nome: 'Responsável' };

    db.caixaAtual = {
        id: db.contadores.caixa || 1,
        responsavelAbertura: vend.nome,
        dataAbertura: document.getElementById('abertura-data').value || obterDataHoraAtualISO(),
        turno: document.getElementById('abertura-turno').value,
        valorAbertura: Number(document.getElementById('abertura-valor').value) || 0,
        obsAbertura: document.getElementById('abertura-obs').value,
        status: 'Aberto'
    };
    db.contadores.caixa = db.caixaAtual.id + 1;
    salvarBanco();
    atualizarTudo();
    alert(`🔓 Caixa #${db.caixaAtual.id} aberto com sucesso!`);
}

function registrarMovimentoCaixa(e) {
    e.preventDefault();
    if (!db.caixaAtual) return alert('Abra o caixa antes de registrar entradas ou saídas!');

    const op = document.getElementById('mov-operacao').value;
    db.movimentosCaixa.push({
        id: gerarNovoId('movimento', 'MOV'),
        caixaId: db.caixaAtual.id,
        operacao: op,
        valor: Number(document.getElementById('mov-valor').value) || 0,
        tipoEntrada: op === 'entrada' ? document.getElementById('mov-tipo-entrada').value : '',
        forma: document.getElementById('mov-forma').value,
        detalhes: document.getElementById('mov-detalhes').value,
        comprovante: document.getElementById('mov-comprovante').value,
        data: obterDataHoraAtualISO()
    });

    salvarBanco();
    document.getElementById('form-movimento-caixa').reset();
    atualizarTudo();
    alert('✅ Movimento registrado no caixa!');
}
function calcularResumoFechamentoCaixa() {
    document.getElementById('fech-data-fechamento').value = obterDataHoraAtualISO();
    if (!db.caixaAtual) {
        ['fech-data-abertura', 'fech-valor-abertura', 'fech-dinheiro', 'fech-pix', 'fech-cartao', 'fech-carne', 'fech-sem-carne', 'fech-saidas', 'fech-descontos', 'fech-entradas', 'fech-total-caixa', 'fech-total-lucro', 'fech-produtos-vendidos'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        return;
    }

    const idCaixa = db.caixaAtual.id;
    const vendasCaixa = db.vendas.filter(v => v.caixaId === idCaixa && (v.tipoAcao === 'Venda' || v.tipoAcao === 'Venda no Carnê'));
    const movsCaixa = db.movimentosCaixa.filter(m => m.caixaId === idCaixa);

    const dinheiro = vendasCaixa.reduce((acc, v) => acc + Number(v.dinheiro || 0), 0);
    const pix = vendasCaixa.reduce((acc, v) => acc + Number(v.pix || 0), 0);
    const cartao = vendasCaixa.reduce((acc, v) => acc + Number(v.cartao || 0), 0);
    const carne = vendasCaixa.reduce((acc, v) => acc + Number(v.carne || 0), 0);
    const semCarne = dinheiro + pix + cartao;
    const descontos = vendasCaixa.reduce((acc, v) => acc + Number(v.desconto || 0), 0);

    const entradas = movsCaixa.filter(m => m.operacao === 'entrada').reduce((acc, m) => acc + Number(m.valor || 0), 0);
    const entradasLucro = movsCaixa.filter(m => m.operacao === 'entrada' && m.tipoEntrada === 'Pagamento de Cliente').reduce((acc, m) => acc + Number(m.valor || 0), 0);
    const saidas = movsCaixa.filter(m => m.operacao === 'saida').reduce((acc, m) => acc + Number(m.valor || 0), 0);

    const abertura = Number(db.caixaAtual.valorAbertura || 0);
    const totalCaixa = abertura + semCarne + entradas - saidas;
    const lucroVendas = vendasCaixa.reduce((acc, v) => acc + Number(v.lucroVenda || 0), 0);
    const totalLucro = lucroVendas + entradasLucro - saidas;

    document.getElementById('fech-data-abertura').value = db.caixaAtual.dataAbertura;
    document.getElementById('fech-valor-abertura').value = abertura.toFixed(2);
    document.getElementById('fech-dinheiro').value = dinheiro.toFixed(2);
    document.getElementById('fech-pix').value = pix.toFixed(2);
    document.getElementById('fech-cartao').value = cartao.toFixed(2);
    document.getElementById('fech-carne').value = carne.toFixed(2);
    document.getElementById('fech-sem-carne').value = semCarne.toFixed(2);
    document.getElementById('fech-saidas').value = saidas.toFixed(2);
    document.getElementById('fech-descontos').value = descontos.toFixed(2);
    document.getElementById('fech-entradas').value = entradas.toFixed(2);
    document.getElementById('fech-total-caixa').value = totalCaixa.toFixed(2);
    document.getElementById('fech-total-lucro').value = totalLucro.toFixed(2);

    const nomesProds = [];
    vendasCaixa.forEach(v => v.itens.forEach(i => nomesProds.push(`${i.qtd}x ${i.nome}`)));
    document.getElementById('fech-produtos-vendidos').value = nomesProds.join(', ') || 'Nenhum produto vendido';
}

function fecharCaixa(e) {
    e.preventDefault();
    if (!db.caixaAtual) return alert('Não há caixa aberto para fechar.');

    const vendId = document.getElementById('fech-responsavel').value;
    const vend = db.vendedores.find(v => v.id === vendId) || { nome: 'Responsável' };
    const proximoValor = Number(document.getElementById('fech-proximo-caixa').value) || 0;

    const fechado = {
        ...db.caixaAtual,
        status: 'Fechado',
        responsavelFechamento: vend.nome,
        dataFechamento: document.getElementById('fech-data-fechamento').value || obterDataHoraAtualISO(),
        vendasDinheiro: Number(document.getElementById('fech-dinheiro').value) || 0,
        vendasPix: Number(document.getElementById('fech-pix').value) || 0,
        vendasCartao: Number(document.getElementById('fech-cartao').value) || 0,
        vendasCarne: Number(document.getElementById('fech-carne').value) || 0,
        totalSemCarne: Number(document.getElementById('fech-sem-carne').value) || 0,
        saidas: Number(document.getElementById('fech-saidas').value) || 0,
        descontos: Number(document.getElementById('fech-descontos').value) || 0,
        entradas: Number(document.getElementById('fech-entradas').value) || 0,
        totalCaixa: Number(document.getElementById('fech-total-caixa').value) || 0,
        totalLucro: Number(document.getElementById('fech-total-lucro').value) || 0,
        proximoCaixa: proximoValor,
        obsFechamento: document.getElementById('fech-obs').value
    };

    db.caixas.push(fechado);
    db.proximoCaixaValor = proximoValor;
    db.caixaAtual = null;
    salvarBanco();
    atualizarTudo();
    alert(`🔒 Caixa #${fechado.id} fechado! Próximo caixa iniciará com ${formatarMoeda(proximoValor)}.`);
}

function abrirModalCaixaRapido(tipo) {
    if (!db.caixaAtual) return alert('Abra o caixa primeiro na aba Caixa.');
    tipoMovimentoModalRapido = tipo;
    document.getElementById('modal-caixa-titulo').textContent = tipo === 'entrada' ? '➕ Entrada Rápida no Caixa' : '➖ Saída Rápida do Caixa';
    document.getElementById('modal-caixa-rapido').classList.remove('oculto');
}

function fecharModalCaixaRapido() {
    document.getElementById('modal-caixa-rapido').classList.add('oculto');
}

function salvarModalCaixaRapido() {
    const valor = Number(document.getElementById('modal-caixa-valor').value) || 0;
    if (valor <= 0) return alert('Informe um valor válido.');

    db.movimentosCaixa.push({
        id: gerarNovoId('movimento', 'MOV'),
        caixaId: db.caixaAtual.id,
        operacao: tipoMovimentoModalRapido,
        valor: valor,
        tipoEntrada: tipoMovimentoModalRapido === 'entrada' ? 'Pagamento de Cliente' : '',
        forma: 'Dinheiro',
        detalhes: document.getElementById('modal-caixa-detalhes').value || 'Movimento rápido PDV',
        comprovante: '',
        data: obterDataHoraAtualISO()
    });
    salvarBanco();
    document.getElementById('modal-caixa-valor').value = '';
    document.getElementById('modal-caixa-detalhes').value = '';
    fecharModalCaixaRapido();
    atualizarTudo();
    alert('✅ Movimento registrado!');
}
function atualizarTelaCarnes() {
    const hoje = obterDataHojeISO();
    let totalReceber = 0;
    let totalAtraso = 0;
    let totalRecebido = 0;

    db.parcelas.forEach(p => {
        if (p.status === 'Paga') {
            totalRecebido += Number(p.valorPago || p.valorOriginal);
        } else {
            const juros = calcularJurosParcela(p.valorOriginal, p.vencimento);
            const totalParc = Number(p.valorOriginal) + juros;
            totalReceber += totalParc;
            if (p.vencimento < hoje) totalAtraso += totalParc;
        }
    });

    document.getElementById('carne-resumo-receber').textContent = formatarMoeda(totalReceber);
    document.getElementById('carne-resumo-atraso').textContent = formatarMoeda(totalAtraso);
    document.getElementById('carne-resumo-recebido').textContent = formatarMoeda(totalRecebido);
    renderizarTabelaCarnes();
}

function renderizarTabelaCarnes() {
    const busca = document.getElementById('filtro-carne-busca').value.toLowerCase();
    const filtroStatus = document.getElementById('filtro-carne-status').value;
    const hoje = obterDataHojeISO();

    const filtradas = db.parcelas.filter(p => {
        if (busca && !p.clienteNome.toLowerCase().includes(busca) && !p.vendaId.toLowerCase().includes(busca)) return false;
        const atraso = calcularDiasAtraso(p.vencimento) > 0;
        if (filtroStatus === 'pagas' && p.status !== 'Paga') return false;
        if (filtroStatus === 'atrasadas' && (p.status === 'Paga' || !atraso)) return false;
        if (filtroStatus === 'hoje' && (p.status === 'Paga' || p.vencimento !== hoje)) return false;
        if (filtroStatus === 'pendentes' && (p.status === 'Paga' || p.vencimento <= hoje)) return false;
        return true;
    });

    const tbody = document.getElementById('tabela-carnes');
    tbody.innerHTML = filtradas.map(p => {
        const juros = p.status === 'Paga' ? Number(p.juros || 0) : calcularJurosParcela(p.valorOriginal, p.vencimento);
        const total = Number(p.valorOriginal) + juros;
        const diasAtraso = calcularDiasAtraso(p.vencimento);

        let badge = '<span class="badge badge-aberto">A Vencer</span>';
        if (p.status === 'Paga') badge = '<span class="badge badge-em-dia">Paga</span>';
        else if (diasAtraso > 0) badge = `<span class="badge badge-devendo">Atrasada (${diasAtraso}d)</span>`;
        else if (p.vencimento === hoje) badge = '<span class="badge badge-normal">Vence Hoje</span>';

        return `
            <tr>
                <td>${p.vendaId}</td>
                <td>${p.clienteNome}</td>
                <td>${p.numero}</td>
                <td>${p.vencimento}</td>
                <td>${formatarMoeda(p.valorOriginal)}</td>
                <td>${formatarMoeda(juros)}</td>
                <td><strong>${formatarMoeda(total)}</strong></td>
                <td>${badge}</td>
                <td>${p.status !== 'Paga' ? `<button type="button" class="btn-primario" onclick="abrirBoxBaixaParcela('${p.id}')">💵 Receber</button>` : `Pago (${p.formaPagamento})`}</td>
            </tr>
        `;
    }).join('');
}

function abrirBoxBaixaParcela(idParcela) {
    const p = db.parcelas.find(parc => parc.id === idParcela);
    if (!p) return;
    const juros = calcularJurosParcela(p.valorOriginal, p.vencimento);

    document.getElementById('box-baixa-parcela').classList.remove('oculto');
    document.getElementById('baixa-id-parcela').value = p.id;
    document.getElementById('baixa-cliente').value = p.clienteNome;
    document.getElementById('baixa-numero').value = `${p.numero} (${p.vendaId})`;
    document.getElementById('baixa-original').value = Number(p.valorOriginal).toFixed(2);
    document.getElementById('baixa-juros').value = juros.toFixed(2);
    document.getElementById('baixa-desconto').value = 0;
    calcularFinalBaixaParcela();
}

function calcularFinalBaixaParcela() {
    const orig = Number(document.getElementById('baixa-original').value) || 0;
    const juros = Number(document.getElementById('baixa-juros').value) || 0;
    const desc = Number(document.getElementById('baixa-desconto').value) || 0;
    document.getElementById('baixa-valor-pago').value = Math.max(0, orig + juros - desc).toFixed(2);
}

function fecharBoxBaixaParcela() {
    document.getElementById('box-baixa-parcela').classList.add('oculto');
}

function confirmarBaixaParcela(e) {
    e.preventDefault();
    if (!db.caixaAtual) return alert('Abra o caixa antes de receber uma parcela do carnê!');

    const id = document.getElementById('baixa-id-parcela').value;
    const p = db.parcelas.find(parc => parc.id === id);
    if (!p) return;

    const valorPago = Number(document.getElementById('baixa-valor-pago').value) || 0;
    const forma = document.getElementById('baixa-forma').value;
    const comp = document.getElementById('baixa-comprovante').value;

    p.status = 'Paga';
    p.juros = Number(document.getElementById('baixa-juros').value) || 0;
    p.desconto = Number(document.getElementById('baixa-desconto').value) || 0;
    p.valorPago = valorPago;
    p.dataPagamento = obterDataHojeISO();
    p.formaPagamento = forma;
    p.comprovante = comp;

    db.movimentosCaixa.push({
        id: gerarNovoId('movimento', 'MOV'),
        caixaId: db.caixaAtual.id,
        operacao: 'entrada',
        valor: valorPago,
        tipoEntrada: 'Pagamento de Cliente',
        forma: forma,
        detalhes: `Recebimento Parcela ${p.numero} Carnê ${p.vendaId} - ${p.clienteNome}`,
        comprovante: comp,
        data: obterDataHoraAtualISO()
    });

    salvarBanco();
    fecharBoxBaixaParcela();
    atualizarTudo();
    alert('✅ Parcela recebida e lançada automaticamente no caixa!');
}
function setPeriodoDashboard(tipo) {
    const hoje = new Date();
    const fimISO = obterDataHojeISO();
    let inicioISO = fimISO;

    if (tipo === 'mes') {
        inicioISO = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-01`;
    } else if (tipo === 'ano') {
        inicioISO = `${hoje.getFullYear()}-01-01`;
    }

    document.getElementById('dash-data-inicio').value = inicioISO;
    document.getElementById('dash-data-fim').value = fimISO;
    atualizarDashboard();
}

function calcularDespesasNoPeriodo(inicioISO, fimISO) {
    const dIni = new Date(inicioISO + 'T00:00:00');
    const dFim = new Date(fimISO + 'T00:00:00');
    if (dFim < dIni) return 0;

    let totalDespesas = 0;
    db.despesas.forEach(desp => {
        const despInicio = new Date(desp.dataInicio + 'T00:00:00');
        const despFim = new Date(despInicio);
        despFim.setDate(despFim.getDate() + Number(desp.dias || 1) - 1);

        const sobreposicaoIni = dIni > despInicio ? dIni : despInicio;
        const sobreposicaoFim = dFim < despFim ? dFim : despFim;

        if (sobreposicaoFim >= sobreposicaoIni) {
            const diasAtivos = Math.floor((sobreposicaoFim - sobreposicaoIni) / (1000 * 60 * 60 * 24)) + 1;
            totalDespesas += diasAtivos * Number(desp.valorDiario || 0);
        }
    });
    return totalDespesas;
}

function atualizarDashboard() {
    const inicio = document.getElementById('dash-data-inicio').value || obterDataHojeISO();
    const fim = document.getElementById('dash-data-fim').value || obterDataHojeISO();

    const vendasPeriodo = db.vendas.filter(v => {
        const dataV = v.data.slice(0, 10);
        return dataV >= inicio && dataV <= fim && (v.tipoAcao === 'Venda' || v.tipoAcao === 'Venda no Carnê');
    });

    const faturamento = vendasPeriodo.reduce((acc, v) => acc + Number(v.total || 0), 0);
    const lucroVendas = vendasPeriodo.reduce((acc, v) => acc + Number(v.lucroVenda || 0), 0);

    const entradasLucro = db.movimentosCaixa.filter(m => {
        const dataM = m.data.slice(0, 10);
        return dataM >= inicio && dataM <= fim && m.operacao === 'entrada' && m.tipoEntrada === 'Pagamento de Cliente';
    }).reduce((acc, m) => acc + Number(m.valor || 0), 0);

    const entradasPatrimonio = db.movimentosCaixa.filter(m => {
        const dataM = m.data.slice(0, 10);
        return dataM >= inicio && dataM <= fim && m.operacao === 'entrada' && m.tipoEntrada === 'Dinheiro Adicionado';
    }).reduce((acc, m) => acc + Number(m.valor || 0), 0);

    const saidasPeriodo = db.movimentosCaixa.filter(m => {
        const dataM = m.data.slice(0, 10);
        return dataM >= inicio && dataM <= fim && m.operacao === 'saida';
    }).reduce((acc, m) => acc + Number(m.valor || 0), 0);

    const despesasRateadas = calcularDespesasNoPeriodo(inicio, fim);
    const lucroBruto = lucroVendas + entradasLucro;
    const totalDescontado = saidasPeriodo + despesasRateadas;
    const lucroLiquido = lucroBruto - totalDescontado;

    const patrimonioEstoque = db.produtos.reduce((acc, p) => {
        const custoUnit = Math.max(0, Number(p.valorVenda) - Number(p.lucro));
        return acc + (custoUnit * Number(p.estoqueAtual));
    }, 0);

    const baseLucroPositivo = Math.max(0, lucroLiquido);
    const picpay = baseLucroPositivo * 0.50;
    const nubank = baseLucroPositivo * 0.50;
    const mercadopago = patrimonioEstoque + entradasPatrimonio;
    const c6bank = despesasRateadas;

    document.getElementById('dash-faturamento').textContent = formatarMoeda(faturamento);
    document.getElementById('dash-lucro-bruto').textContent = formatarMoeda(lucroBruto);
    document.getElementById('dash-descontado').textContent = formatarMoeda(totalDescontado);
    document.getElementById('dash-lucro-liquido').textContent = formatarMoeda(lucroLiquido);

    document.getElementById('dash-patrimonio').textContent = formatarMoeda(patrimonioEstoque);
    document.getElementById('dash-picpay').textContent = formatarMoeda(picpay);
    document.getElementById('dash-nubank').textContent = formatarMoeda(nubank);
    document.getElementById('dash-mercadopago').textContent = formatarMoeda(mercadopago);
    document.getElementById('dash-c6bank').textContent = formatarMoeda(c6bank);

    const badgeEvolucao = document.getElementById('badge-evolucao-empresa');
    if (lucroLiquido > 500) {
        badgeEvolucao.textContent = '🚀 INDO BEM (CRESCENDO)';
        badgeEvolucao.className = 'badge badge-bem';
    } else if (lucroLiquido >= 0) {
        badgeEvolucao.textContent = '⚖️ NORMAL / ESTÁVEL';
        badgeEvolucao.className = 'badge badge-normal';
    } else {
        badgeEvolucao.textContent = '⚠️ INDO MAL (PREJUÍZO NO PERÍODO)';
        badgeEvolucao.className = 'badge badge-mal';
    }

    renderizarGraficoBarras('grafico-bancos', [
        { label: 'PicPay (50% Reinvestimento)', valor: picpay, texto: formatarMoeda(picpay) },
        { label: 'Nubank (50% Empresário)', valor: nubank, texto: formatarMoeda(nubank) },
        { label: 'Mercado Pago (Patrimônio)', valor: mercadopago, texto: formatarMoeda(mercadopago) },
        { label: 'C6 Bank (Reserva Despesas)', valor: c6bank, texto: formatarMoeda(c6bank) }
    ]);

    renderizarGraficosAnaliticosDashboard(vendasPeriodo, faturamento, lucroLiquido);
      
    renderizarRankingsProdutosDashboard();
    renderizarGraficosDashboard2050();
}

function renderizarGraficosAnaliticosDashboard(vendasPeriodo, faturamento, lucroLiquido) {
    renderizarGraficoBarras('grafico-evolucao', [
        { label: 'Faturamento Bruto', valor: faturamento, texto: formatarMoeda(faturamento) },
        { label: 'Lucro Líquido Real', valor: Math.max(0, lucroLiquido), texto: formatarMoeda(lucroLiquido) }
    ]);

     const nomesDias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
   const mapaDias = Array(7).fill(0);
    vendasPeriodo.forEach(v => {
        const d = new Date(v.data);
        if (!isNaN(d)) mapaDias[d.getDay()] += Number(v.total || 0);
    });
    renderizarGraficoBarras('grafico-dias-semana', nomesDias.map((nome, i) => ({
        label: nome,
        valor: mapaDias[i],
        texto: formatarMoeda(mapaDias[i])
    })));

    const faixas = [
        { label: 'Manhã (08h às 12h)', min: 8, max: 11, total: 0 },
        { label: 'Tarde (12h às 18h)', min: 12, max: 17, total: 0 },
        { label: 'Noite (18h às 23h)', min: 18, max: 23, total: 0 }
    ];
    vendasPeriodo.forEach(v => {
        const horaStr = v.data.includes('T') ? v.data.split('T')[1] : '12:00';
        const hora = Number(horaStr.split(':')[0]);
        const faixa = faixas.find(f => hora >= f.min && hora <= f.max);
        if (faixa) faixa.total += Number(v.total || 0);
    });
    renderizarGraficoBarras('grafico-horarios', faixas.map(f => ({
        label: f.label,
        valor: f.total,
        texto: formatarMoeda(f.total)
    })));
}

function renderizarGraficoBarras(containerId, itens) {
    const el = document.getElementById(containerId);
    const maxValor = Math.max(1, ...itens.map(i => i.valor));
    el.innerHTML = itens.map(i => {
        const pct = Math.min(100, Math.round((i.valor / maxValor) * 100));
        return `
            <div class="barra-linha">
                <div class="barra-info"><span>${i.label}</span><span>${i.texto}</span></div>
                <div class="barra-fundo"><div class="barra-preenchimento" style="width:${pct}%"></div></div>
            </div>
        `;
    }).join('');
}

function renderizarRankingsProdutosDashboard() {
    const ordenados = [...db.produtos].sort((a, b) => Number(b.qtdVendidas || 0) - Number(a.qtdVendidas || 0));
    const maisVendidos = ordenados.slice(0, 4);
    const menosVendidos = [...ordenados].reverse().slice(0, 4);

    document.getElementById('dash-mais-vendidos').innerHTML = maisVendidos.map(p => `
        <div class="item-galeria">
            <img src="${p.foto}">
            <h5>${p.nome}</h5>
            <p><strong>${p.qtdVendidas || 0} vendidos</strong></p>
        </div>
    `).join('');

    document.getElementById('dash-menos-vendidos').innerHTML = menosVendidos.map(p => `
        <div class="item-galeria">
            <img src="${p.foto}">
            <h5>${p.nome}</h5>
            <p>${p.qtdVendidas || 0} vendidos — <strong>Colocar em Promoção</strong></p>
        </div>
    `).join('');
}
function renderizarGraficosModernos2030() {
    const telaDash = document.getElementById('tela-dashboard');
    if (!telaDash) return;

    const lerValor = (txt) => {
        const m = (txt || '').match(/R\$\s*[\d.,]+/);
        if (!m) return 0;
        return parseFloat(m[0].replace(/[^\d,-]/g, '').replace(/\./g, '').replace(',', '.')) || 0;
    };
    const fmt = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    telaDash.querySelectorAll('h2, h3, h4').forEach(tituloEl => {
        const titulo = tituloEl.textContent.trim();
        const card = tituloEl.parentElement;
        if (!card) return;

        // 1. ROSCA NEON 3D (DIVISÃO DE LUCROS E BANCOS)
        if (titulo.includes('Divisão de Lucros')) {
            const vals = (card.innerText.match(/R\$\s*[\d.,]+/g) || []).map(lerValor);
            if (vals.length >= 2) {
                const nomes = ['PicPay (50% Reinvestimento)', 'Nubank (50% Empresário)', 'Mercado Pago (Patrimônio)', 'C6 Bank (Reserva Despesas)'];
                const itens = vals.slice(0, 4).map((v, i) => ({ nome: nomes[i] || `Conta ${i + 1}`, valor: v }));
                const total = itens.reduce((s, x) => s + x.valor, 0) || 1;
                const cores = ['#84cc16', '#06b6d4', '#ec4899', '#f59e0b'];
                const icones = ['🌱', '💜', '💎', '🛡️'];

                let acc = 0;
                const fatias = itens.map((d, i) => {
                    const ini = acc;
                    acc += (d.valor / total) * 100;
                    return `${cores[i]} ${ini.toFixed(1)}% ${acc.toFixed(1)}%`;
                }).join(', ');

                const lista = itens.map((d, i) => `
                    <div style="display:flex; align-items:center; justify-content:space-between; padding:7px 9px; margin-bottom:6px; background:rgba(15,23,42,0.55); border-radius:10px; border:1px solid rgba(99,102,241,0.3);">
                        <div style="display:flex; align-items:center; gap:9px;">
                            <span style="width:26px; height:26px; border-radius:8px; background:${cores[i]}; display:flex; align-items:center; justify-content:center; font-size:13px; box-shadow:0 0 10px ${cores[i]};">${icones[i]}</span>
                            <div>
                                <div style="font-size:11.5px; font-weight:700; color:#fff;">${d.nome}</div>
                                <div style="font-size:11px; color:#93c5fd;">${fmt(d.valor)}</div>
                            </div>
                        </div>
                        <strong style="font-size:12px; color:${cores[i]};">${Math.round((d.valor / total) * 100)}%</strong>
                    </div>
                `).join('');

                card.innerHTML = `
                    <h3 style="margin-bottom:14px;">${tituloEl.innerHTML}</h3>
                    <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
                        <div style="width:132px; height:132px; border-radius:50%; background:conic-gradient(${fatias}); display:flex; align-items:center; justify-content:center; box-shadow:0 12px 26px rgba(0,0,0,0.5), 0 0 22px rgba(132,204,22,0.35); margin:auto; flex-shrink:0;">
                            <div style="width:72px; height:72px; border-radius:50%; background:#1e1b4b; display:flex; flex-direction:column; align-items:center; justify-content:center; box-shadow:inset 0 2px 10px rgba(0,0,0,0.7);">
                                <small style="font-size:9.5px; color:#a5b4fc;">DIVISÃO</small>
                                <strong style="font-size:13px; color:#a3e635;">100%</strong>
                            </div>
                        </div>
                        <div style="flex:1; min-width:185px;">${lista}</div>
                    </div>
                `;
            }
        }
        // 2. ÁREA DUPLA NEON + VELOCÍMETRO SCORE (EVOLUÇÃO DA EMPRESA)
        if (titulo.includes('Evolução da Empresa')) {
            const vals = (card.innerText.match(/R\$\s*[\d.,]+/g) || []).map(lerValor);
            if (vals.length >= 2) {
                const fat = vals[0], luc = vals[1];
                const margem = fat > 0 ? Math.min(100, Math.max(5, Math.round((luc / fat) * 100))) : 50;
                const score = Math.min(99, Math.max(25, 45 + margem));
                const ang = -90 + (score / 100) * 180;

                card.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                        <h3 style="margin:0;">${tituloEl.innerHTML}</h3>
                        <span style="background:rgba(132,204,22,0.22); border:1px solid #84cc16; color:#bef264; padding:2px 10px; border-radius:999px; font-size:11px; font-weight:700;">Score ${score}</span>
                    </div>
                    <div style="display:grid; grid-template-columns:1.25fr 1fr; gap:10px; align-items:center;">
                        <div style="background:rgba(15,23,42,0.58); border:1px solid rgba(56,189,248,0.28); border-radius:14px; padding:10px;">
                            <svg viewBox="0 0 220 110" style="width:100%; height:112px; overflow:visible;">
                                <path d="M0,90 Q45,75 80,55 T150,35 T220,12" fill="none" stroke="#22d3ee" stroke-width="3" style="filter:drop-shadow(0 0 6px #22d3ee);"/>
                                <path d="M0,98 Q50,88 95,78 T165,68 T220,54" fill="none" stroke="#fb923c" stroke-width="2.5" style="filter:drop-shadow(0 0 5px #fb923c);"/>
                            </svg>
                            <div style="display:flex; justify-content:space-between; font-size:10.5px; margin-top:4px; gap:6px;">
                                <span style="color:#22d3ee;">● Fat: <b>${fmt(fat)}</b></span>
                                <span style="color:#fb923c;">● Luc: <b>${fmt(luc)}</b></span>
                            </div>
                        </div>
                        <div style="background:rgba(15,23,42,0.58); border:1px solid rgba(132,204,22,0.35); border-radius:14px; padding:10px; text-align:center;">
                            <svg viewBox="0 0 140 85" style="width:100%; max-width:135px; height:82px;">
                                <path d="M 15 75 A 55 55 0 0 1 52 23" fill="none" stroke="#ef4444" stroke-width="14" stroke-linecap="round"/>
                                <path d="M 55 22 A 55 55 0 0 1 88 23" fill="none" stroke="#facc15" stroke-width="14"/>
                                <path d="M 91 24 A 55 55 0 0 1 125 75" fill="none" stroke="#84cc16" stroke-width="14" stroke-linecap="round"/>
                                <g transform="translate(70,75) rotate(${ang})">
                                    <polygon points="-3,0 3,0 0,-46" fill="#ffffff"/>
                                    <circle cx="0" cy="0" r="6" fill="#38bdf8"/>
                                </g>
                            </svg>
                            <div style="font-size:10.5px; color:#cbd5e1; margin-top:-4px;">Saúde Financeira</div>
                            <strong style="font-size:12px; color:#a3e635;">${score >= 65 ? 'EXCELENTE' : 'ALERTA'} (${score})</strong>
                        </div>
                    </div>
                `;
            }
        }

        // 3. COLUNAS VERTICAIS VERDE-LIMÃO NEON (MELHOR DIA DA SEMANA)
        if (titulo.includes('Melhor Dia da Semana')) {
            const vals = (card.innerText.match(/R\$\s*[\d.,]+/g) || []).map(lerValor);
            if (vals.length >= 7) {
                const dias = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((n, i) => ({ nome: n, valor: vals[i] || 0 }));
                const maxD = Math.max(...dias.map(d => d.valor), 1);

                const barras = dias.map(d => {
                    const alt = d.valor > 0 ? Math.max(18, Math.round((d.valor / maxD) * 100)) : 8;
                    const ok = d.valor > 0;
                    return `
                        <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; height:100%; gap:6px;">
                            <span style="font-size:10.5px; font-weight:700; color:${ok ? '#bef264' : '#94a3b8'};">${ok ? fmt(d.valor).replace(',00', '') : '0,00'}</span>
                            <div style="width:100%; max-width:34px; height:${alt}%; border-radius:7px 7px 2px 2px; background:${ok ? 'linear-gradient(180deg, #a3e635, #65a30d)' : 'rgba(148,163,184,0.25)'}; box-shadow:${ok ? '0 0 16px rgba(163,230,53,0.65), inset 0 2px 2px rgba(255,255,255,0.5)' : 'none'};"></div>
                            <span style="font-size:11px; font-weight:700; color:#e2e8f0;">${d.nome}</span>
                        </div>
                    `;
                }).join('');

                card.innerHTML = `
                    <h3 style="margin-bottom:10px;">${tituloEl.innerHTML}</h3>
                    <div style="display:flex; align-items:flex-end; justify-content:space-between; gap:8px; height:172px; padding:16px 10px 8px 10px; background:rgba(15,23,42,0.55); border:1px solid rgba(163,230,53,0.32); border-radius:14px;">
                        ${barras}
                    </div>
                `;
            }
        }
    });
}

function renderizarGraficosDashboard2050() {
    const lerNum = (id) => {
        const el = document.getElementById(id);
        if (!el) return 0;
        const m = el.textContent.match(/[\d.,]+/);
        return m ? parseFloat(m[0].replace(/\./g, '').replace(',', '.')) || 0 : 0;
    };
    const fmt = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    // 1. ROSCA HOLOGRÁFICA 3D (#grafico-bancos)
    const boxBancos = document.getElementById('grafico-bancos');
    if (boxBancos) {
        const itens = [
            { nome: 'PicPay (50% Reinvest.)', valor: lerNum('dash-picpay'), cor: '#34d399', icone: '🌱' },
            { nome: 'Nubank (50% Empresário)', valor: lerNum('dash-nubank'), cor: '#38bdf8', icone: '💎' },
            { nome: 'Mercado Pago (Patrimônio)', valor: lerNum('dash-mercadopago'), cor: '#a78bfa', icone: '🚀' },
            { nome: 'C6 Bank (Reserva Despesas)', valor: lerNum('dash-c6bank'), cor: '#fb7185', icone: '🛡️' }
        ];
        const total = itens.reduce((s, x) => s + x.valor, 0) || 1;
        let acc = 0;
        const fatias = itens.map(d => {
            const ini = acc;
            acc += (d.valor / total) * 100;
            return `${d.cor} ${ini.toFixed(1)}% ${acc.toFixed(1)}%`;
        }).join(', ');

        boxBancos.innerHTML = `
            <div style="display:flex; align-items:center; gap:18px; flex-wrap:wrap; padding-top:8px;">
                <div style="width:136px; height:136px; border-radius:50%; background:conic-gradient(${fatias}); display:flex; align-items:center; justify-content:center; box-shadow:0 12px 26px rgba(15,23,42,0.45), 0 0 22px rgba(56,189,248,0.35); margin:auto; flex-shrink:0;">
                    <div style="width:76px; height:76px; border-radius:50%; background:#1e293b; display:flex; flex-direction:column; align-items:center; justify-content:center; box-shadow:inset 0 2px 8px rgba(0,0,0,0.6);">
                        <small style="font-size:9.5px; color:#94a3b8;">TOTAL</small>
                        <strong style="font-size:13px; color:#6ee7b7;">100%</strong>
                    </div>
                </div>
                <div style="flex:1; min-width:190px; display:flex; flex-direction:column; gap:7px;">
                    ${itens.map(d => `
                        <div style="display:flex; align-items:center; justify-content:space-between; padding:7px 10px; background:rgba(15,23,42,0.42); border-radius:12px; border:1px solid rgba(186,230,253,0.22);">
                            <div style="display:flex; align-items:center; gap:9px;">
                                <span style="width:26px; height:26px; border-radius:8px; background:${d.cor}; display:flex; align-items:center; justify-content:center; font-size:13px; box-shadow:0 0 10px ${d.cor};">${d.icone}</span>
                                <div>
                                    <div style="font-size:11.5px; font-weight:700; color:#f8fafc;">${d.nome}</div>
                                    <div style="font-size:11px; color:#cbd5e1;">${fmt(d.valor)}</div>
                                </div>
                            </div>
                            <strong style="font-size:12px; color:${d.cor};">${Math.round((d.valor / total) * 100)}%</strong>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // 2. CURVA QUÂNTICA + VELOCÍMETRO SCORE (#grafico-evolucao)
    const boxEvol = document.getElementById('grafico-evolucao');
    if (boxEvol) {
        const fat = lerNum('dash-faturamento'), luc = lerNum('dash-lucro-liquido');
        const margem = fat > 0 ? Math.min(100, Math.max(5, Math.round((luc / fat) * 100))) : 50;
        const score = Math.min(99, Math.max(25, 45 + margem));
        const ang = -90 + (score / 100) * 180;

        boxEvol.innerHTML = `
            <div style="display:grid; grid-template-columns:1.25fr 1fr; gap:12px; align-items:center; padding-top:8px;">
                <div style="background:rgba(15,23,42,0.42); border:1px solid rgba(186,230,253,0.25); border-radius:14px; padding:10px;">
                    <svg viewBox="0 0 220 105" style="width:100%; height:105px; overflow:visible;">
                        <path d="M0,88 Q45,72 80,52 T150,32 T220,10" fill="none" stroke="#38bdf8" stroke-width="3" style="filter:drop-shadow(0 0 6px #38bdf8);"/>
                        <path d="M0,96 Q50,85 95,74 T165,62 T220,48" fill="none" stroke="#34d399" stroke-width="2.5" style="filter:drop-shadow(0 0 5px #34d399);"/>
                    </svg>
                    <div style="display:flex; justify-content:space-between; font-size:10.5px; margin-top:4px; gap:6px;">
                        <span style="color:#7dd3fc;">● Fat: <b>${fmt(fat)}</b></span>
                        <span style="color:#6ee7b7;">● Luc: <b>${fmt(luc)}</b></span>
                    </div>
                </div>
                <div style="background:rgba(15,23,42,0.42); border:1px solid rgba(110,231,183,0.3); border-radius:14px; padding:10px; text-align:center;">
                    <svg viewBox="0 0 140 85" style="width:100%; max-width:135px; height:82px;">
                        <path d="M 15 75 A 55 55 0 0 1 52 23" fill="none" stroke="#fb7185" stroke-width="14" stroke-linecap="round"/>
                        <path d="M 55 22 A 55 55 0 0 1 88 23" fill="none" stroke="#38bdf8" stroke-width="14"/>
                        <path d="M 91 24 A 55 55 0 0 1 125 75" fill="none" stroke="#34d399" stroke-width="14" stroke-linecap="round"/>
                        <g transform="translate(70,75) rotate(${ang})">
                            <polygon points="-3,0 3,0 0,-46" fill="#ffffff"/>
                            <circle cx="0" cy="0" r="6" fill="#38bdf8"/>
                        </g>
                    </svg>
                    <div style="font-size:10.5px; color:#cbd5e1; margin-top:-4px;">Saúde 2050</div>
                    <strong style="font-size:12px; color:#6ee7b7;">SCORE ${score}</strong>
                </div>
            </div>
        `;
    }

    // 3. COLUNAS VERTICAIS 3D (#grafico-dias-semana e #grafico-horarios)
    ['grafico-dias-semana', 'grafico-horarios'].forEach(idBox => {
        const box = document.getElementById(idBox);
        if (!box) return;
        const linhas = Array.from(box.querySelectorAll('div')).filter(d => d.children.length >= 2 && d.textContent.includes('R$'));
        if (linhas.length > 0) {
            const itens = linhas.map(l => {
                const textos = l.innerText.split('\n').map(t => t.trim()).filter(Boolean);
                const m = l.innerText.match(/R\$\s*[\d.,]+/);
                const val = m ? parseFloat(m[0].replace(/[^\d,-]/g, '').replace(/\./g, '').replace(',', '.')) || 0 : 0;
                return { label: (textos[0] || '').slice(0, 5), valor: val };
            });
            const maxV = Math.max(...itens.map(i => i.valor), 1);

            box.innerHTML = `
                <div style="display:flex; align-items:flex-end; justify-content:space-between; gap:8px; height:168px; padding:16px 10px 8px 10px; margin-top:8px; background:rgba(15,23,42,0.42); border:1px solid rgba(186,230,253,0.25); border-radius:14px;">
                    ${itens.map(d => {
                        const alt = d.valor > 0 ? Math.max(18, Math.round((d.valor / maxV) * 100)) : 8;
                        const ok = d.valor > 0;
                        return `
                            <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; height:100%; gap:6px;">
                                <span style="font-size:10px; font-weight:700; color:${ok ? '#6ee7b7' : '#94a3b8'};">${ok ? fmt(d.valor).replace(',00', '') : '0,00'}</span>
                                <div style="width:100%; max-width:34px; height:${alt}%; border-radius:8px 8px 2px 2px; background:${ok ? 'linear-gradient(180deg, #38bdf8, #10b981)' : 'rgba(148,163,184,0.22)'}; box-shadow:${ok ? '0 0 16px rgba(56,189,248,0.65), inset 0 2px 2px rgba(255,255,255,0.6)' : 'none'};"></div>
                                <span style="font-size:10.5px; font-weight:700; color:#e2e8f0;">${d.label}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        }
    });
}

const DENOMINACOES_REAL = [
    { label: 'Moeda R$ 1,00', valor: 1.00 },
    { label: 'Moeda R$ 0,50', valor: 0.50 },
    { label: 'Moeda R$ 0,25', valor: 0.25 },
    { label: 'Moeda R$ 0,10', valor: 0.10 },
    { label: 'Moeda R$ 0,05', valor: 0.05 }
];
function renderizarGraficosDashboard2050() {
    const lerNum = (id) => {
        const el = document.getElementById(id);
        if (!el) return 0;
        const m = el.textContent.match(/[\d.,]+/);
        return m ? parseFloat(m[0].replace(/\./g, '').replace(',', '.')) || 0 : 0;
    };
    const fmt = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    // 1. ROSCA (#grafico-bancos) -> VERDE, LARANJA, BRANCO E VERMELHO
    const boxBancos = document.getElementById('grafico-bancos');
    if (boxBancos) {
        const itens = [
            { nome: 'PicPay (50% Reinvest.)', valor: lerNum('dash-picpay'), cor: '#10b981', textoCor: '#111214', icone: '🌱' },
            { nome: 'Nubank (50% Empresário)', valor: lerNum('dash-nubank'), cor: '#f97316', textoCor: '#111214', icone: '💼' },
            { nome: 'Mercado Pago (Patrimônio)', valor: lerNum('dash-mercadopago'), cor: '#ffffff', textoCor: '#111214', icone: '🏦' },
            { nome: 'C6 Bank (Reserva Despesas)', valor: lerNum('dash-c6bank'), cor: '#ef4444', textoCor: '#ffffff', icone: '🛡️' }
        ];
        const total = itens.reduce((s, x) => s + x.valor, 0) || 1;
        let acc = 0;
        const fatias = itens.map(d => {
            const ini = acc;
            acc += (d.valor / total) * 100;
            return `${d.cor} ${ini.toFixed(1)}% ${acc.toFixed(1)}%`;
        }).join(', ');

        boxBancos.innerHTML = `
            <div style="display:flex; align-items:center; gap:18px; flex-wrap:wrap; padding-top:8px;">
                <div style="width:136px; height:136px; border-radius:50%; background:conic-gradient(${fatias}); display:flex; align-items:center; justify-content:center; box-shadow:0 10px 24px rgba(0,0,0,0.45); margin:auto; flex-shrink:0;">
                    <div style="width:76px; height:76px; border-radius:50%; background:#1e1f22; display:flex; flex-direction:column; align-items:center; justify-content:center; border:1px solid rgba(255,255,255,0.15);">
                        <small style="font-size:9.5px; color:#cbd5e1;">TOTAL</small>
                        <strong style="font-size:13px; color:#ffffff;">100%</strong>
                    </div>
                </div>
                <div style="flex:1; min-width:190px; display:flex; flex-direction:column; gap:7px;">
                    ${itens.map(d => `
                        <div style="display:flex; align-items:center; justify-content:space-between; padding:7px 10px; background:#232428; border-radius:12px; border:1px solid rgba(255,255,255,0.12);">
                            <div style="display:flex; align-items:center; gap:9px;">
                                <span style="width:26px; height:26px; border-radius:8px; background:${d.cor}; color:${d.textoCor}; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:800;">${d.icone}</span>
                                <div>
                                    <div style="font-size:11.5px; font-weight:700; color:#ffffff;">${d.nome}</div>
                                    <div style="font-size:11px; color:#cbd5e1;">${fmt(d.valor)}</div>
                                </div>
                            </div>
                            <strong style="font-size:12px; color:${d.cor};">${Math.round((d.valor / total) * 100)}%</strong>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // 2. CURVA + VELOCÍMETRO SCORE (#grafico-evolucao) -> LARANJA, VERDE, VERMELHO E BRANCO
    const boxEvol = document.getElementById('grafico-evolucao');
    if (boxEvol) {
        const fat = lerNum('dash-faturamento'), luc = lerNum('dash-lucro-liquido');
        const margem = fat > 0 ? Math.min(100, Math.max(5, Math.round((luc / fat) * 100))) : 50;
        const score = Math.min(99, Math.max(25, 45 + margem));
        const ang = -90 + (score / 100) * 180;

        boxEvol.innerHTML = `
            <div style="display:grid; grid-template-columns:1.25fr 1fr; gap:12px; align-items:center; padding-top:8px;">
                <div style="background:#232428; border:1px solid rgba(255,255,255,0.12); border-radius:14px; padding:10px;">
                    <svg viewBox="0 0 220 105" style="width:100%; height:105px; overflow:visible;">
                        <path d="M0,88 Q45,72 80,52 T150,32 T220,10" fill="none" stroke="#f97316" stroke-width="3"/>
                        <path d="M0,96 Q50,85 95,74 T165,62 T220,48" fill="none" stroke="#10b981" stroke-width="2.5"/>
                    </svg>
                    <div style="display:flex; justify-content:space-between; font-size:10.5px; margin-top:4px; gap:6px;">
                        <span style="color:#fb923c;">● Fat: <b>${fmt(fat)}</b></span>
                        <span style="color:#34d399;">● Luc: <b>${fmt(luc)}</b></span>
                    </div>
                </div>
                <div style="background:#232428; border:1px solid rgba(255,255,255,0.12); border-radius:14px; padding:10px; text-align:center;">
                    <svg viewBox="0 0 140 85" style="width:100%; max-width:135px; height:82px;">
                        <path d="M 15 75 A 55 55 0 0 1 52 23" fill="none" stroke="#ef4444" stroke-width="14" stroke-linecap="round"/>
                        <path d="M 55 22 A 55 55 0 0 1 88 23" fill="none" stroke="#f97316" stroke-width="14"/>
                        <path d="M 91 24 A 55 55 0 0 1 125 75" fill="none" stroke="#10b981" stroke-width="14" stroke-linecap="round"/>
                        <g transform="translate(70,75) rotate(${ang})">
                            <polygon points="-3,0 3,0 0,-46" fill="#ffffff"/>
                            <circle cx="0" cy="0" r="6" fill="#f97316"/>
                        </g>
                    </svg>
                    <div style="font-size:10.5px; color:#cbd5e1; margin-top:-4px;">Saúde da Loja</div>
                    <strong style="font-size:12px; color:#34d399;">SCORE ${score}</strong>
                </div>
            </div>
        `;
    }

    // 3. COLUNAS VERTICAIS (#grafico-dias-semana e #grafico-horarios) -> LARANJA -> VERDE SEM DUPLICAR
    ['grafico-dias-semana', 'grafico-horarios'].forEach(idBox => {
        const box = document.getElementById(idBox);
        if (!box) return;
        const linhas = Array.from(box.children).filter(d => d.textContent.includes('R$'));
        if (linhas.length > 0) {
            const itens = linhas.map(l => {
                const textos = l.innerText.split('\n').map(t => t.trim()).filter(Boolean);
                const m = l.innerText.match(/R\$\s*[\d.,]+/);
                const val = m ? parseFloat(m[0].replace(/[^\d,-]/g, '').replace(/\./g, '').replace(',', '.')) || 0 : 0;
                return { label: (textos[0] || '').slice(0, 3), valor: val };
            });
            const maxV = Math.max(...itens.map(i => i.valor), 1);

            box.innerHTML = `
                <div style="display:flex; align-items:flex-end; justify-content:space-between; gap:8px; height:168px; padding:16px 10px 8px 10px; margin-top:8px; background:#232428; border:1px solid rgba(255,255,255,0.12); border-radius:14px;">
                    ${itens.map(d => {
                        const alt = d.valor > 0 ? Math.max(18, Math.round((d.valor / maxV) * 100)) : 8;
                        const ok = d.valor > 0;
                        return `
                            <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; height:100%; gap:6px;">
                                <span style="font-size:10px; font-weight:700; color:${ok ? '#ffffff' : '#94a3b8'};">${ok ? fmt(d.valor).replace(',00', '') : '0,00'}</span>
                                <div style="width:100%; max-width:34px; height:${alt}%; border-radius:8px 8px 2px 2px; background:${ok ? 'linear-gradient(180deg, #f97316 0%, #10b981 100%)' : 'rgba(255,255,255,0.1)'};"></div>
                                <span style="font-size:11px; font-weight:700; color:#e2e8f0;">${d.label}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        }
    });
}

/* =====================================================================
   MOVIMENTO 3D INTERATIVO (INCLINAÇÃO TÁTIL CONFORME O CURSOR DO MOUSE)
   ===================================================================== */
(function ativarMovimento3DUltraRealista() {
    document.addEventListener('mousemove', (e) => {
        const alvo = e.target.closest('.card, .kpi-card, .box, .card-premium');
        if (!alvo || alvo.closest('.tabela-premium')) return;

        const rect = alvo.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        const rotX = (-y * 7).toFixed(2);
        const rotY = (x * 7).toFixed(2);
        alvo.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px) scale(1.01)`;
    });

    document.addEventListener('mouseout', (e) => {
        const alvo = e.target.closest('.card, .kpi-card, .box, .card-premium');
        if (alvo && (!e.relatedTarget || !alvo.contains(e.relatedTarget))) {
            alvo.style.transform = '';
        }
    });
})();

/* =====================================================================
   BLOCO 1: CHAVE GEMINI + GALERIA 6 FOTOS + DETECÇÃO SETOR CELULAR
   ===================================================================== */

function atualizarStatusChaveGemini() {
    const chave = localStorage.getItem('gemini_api_key_loja') || '';
    const el = document.getElementById('status-chave-gemini');
    if (!el) return;
    if (chave.length > 10) {
        el.textContent = '✅ Gemini IA Conectado';
        el.style.color = '#34d399';
    } else {
        el.textContent = '⚠️ Chave API não configurada';
        el.style.color = '#f87171';
    }
}

function configurarChaveGemini() {
    let boxChave = document.getElementById('box-input-chave-gemini');
    if (boxChave) {
        boxChave.remove();
        return;
    }

    const headerIa = document.getElementById('status-chave-gemini')?.parentElement?.parentElement;
    if (!headerIa) return;

    const atual = localStorage.getItem('gemini_api_key_loja') || '';
    const div = document.createElement('div');
    div.id = 'box-input-chave-gemini';
    div.style.cssText = 'display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:12px; padding:10px; background:#090a0d; border:1px solid #ffffff; border-radius:12px;';
    div.innerHTML = `
        <input type="password" id="input-nova-chave-gemini" value="${atual}" placeholder="Cole sua nova Chave API do Google Gemini (AIza...)" style="flex:1; min-width:220px;">
        <button type="button" class="btn-primario" onclick="salvarChaveGeminiPainel()">Salvar Chave</button>
        <button type="button" onclick="document.getElementById('box-input-chave-gemini').remove()">Cancelar</button>
    `;
    headerIa.insertAdjacentElement('afterend', div);
    document.getElementById('input-nova-chave-gemini')?.focus();
}

function salvarChaveGeminiPainel() {
    const val = document.getElementById('input-nova-chave-gemini')?.value.trim() || '';
    if (!val) {
        localStorage.removeItem('gemini_api_key_loja');
        alert('Chave removida.');
    } else {
        localStorage.setItem('gemini_api_key_loja', val);
        localStorage.setItem('horlando_gemini_api_key', val);
        alert('✅ Chave Gemini salva com sucesso!');
    }
    document.getElementById('box-input-chave-gemini')?.remove();
    atualizarStatusChaveGemini();
}


function inicializarGaleria6Fotos() {
    const grid = document.getElementById('grid-6-fotos-produto');
    if (!grid || grid.children.length > 0) return;

    let html = '';
    for (let i = 1; i <= 6; i++) {
        html += `
            <div style="background:#090a0d; border:1px solid rgba(255,255,255,0.28); border-radius:12px; padding:8px; text-align:center;">
                <div style="font-size:11px; font-weight:700; color:#cbd5e1; margin-bottom:5px;">Foto ${i} ${i === 1 ? '(Principal)' : ''}</div>
                <img id="preview-foto-${i}" src="" alt="Sem foto" style="width:100%; height:84px; object-fit:contain; background:#16181f; border-radius:8px; margin-bottom:6px; display:block;">
                <input type="url" id="prod-foto-${i}" placeholder="URL da foto ${i}" oninput="atualizarPreviewFotoSlot(${i})" style="width:100%; font-size:11px; padding:4px 6px; margin-bottom:4px;">
                <input type="file" accept="image/*" onchange="carregarArquivoFotoSlot(event, ${i})" style="width:100%; font-size:10px; padding:2px;">
            </div>
        `;
    }
    grid.innerHTML = html;
}

function atualizarPreviewFotoSlot(num) {
    const url = document.getElementById(`prod-foto-${num}`)?.value.trim() || '';
    const img = document.getElementById(`preview-foto-${num}`);
    if (img) img.src = url;
    if (num === 1) {
        const campoHidden = document.getElementById('prod-foto-base64');
        if (campoHidden) campoHidden.value = url;
    }
}

function carregarArquivoFotoSlot(event, num) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        const inp = document.getElementById(`prod-foto-${num}`);
        if (inp) inp.value = e.target.result;
        atualizarPreviewFotoSlot(num);
    };
    reader.readAsDataURL(file);
}

function limparGaleria6Fotos() {
    for (let i = 1; i <= 6; i++) {
        const inp = document.getElementById(`prod-foto-${i}`);
        const img = document.getElementById(`preview-foto-${i}`);
        if (inp) inp.value = '';
        if (img) img.src = '';
    }
}

function verificarSetorCelular() {
    const boxCel = document.getElementById('box-specs-celular');
    if (!boxCel) return;

    const textoSub = document.getElementById('btn-trigger-subcategoria')?.innerText || '';
    const textoCat = document.getElementById('btn-trigger-categoria')?.innerText || '';
    const nomeProd = document.getElementById('prod-nome')?.value || '';

    const ehCelular = /celular|smartphone|iphone|samsung|motorola|xiaomi|redmi|poco/i.test(`${textoSub} ${textoCat} ${nomeProd}`);
    if (ehCelular) boxCel.classList.remove('oculto');
    else boxCel.classList.add('oculto');
}

setInterval(() => {
    atualizarStatusChaveGemini();
    inicializarGaleria6Fotos();
    verificarSetorCelular();
}, 800);
/* =====================================================================
   BLOCO 2 (PARTE 1): CHAVE GEMINI + BUSCA IA & GOOGLE SEARCH
   ===================================================================== */

const URL_CATALOGO_ML = 'https://api.' + 'mercadolibre.com';
const URL_GEMINI_API = ['https:/', 'generativelanguage' + '.googleapis.com', 'v1beta', 'models', 'gemini-3-flash-preview:generateContent'].join('/');
const URL_GEMINI_FALLBACK = ['https:/', 'generativelanguage' + '.googleapis.com', 'v1beta', 'models', 'gemini-2.5-flash:generateContent'].join('/');


document.addEventListener('DOMContentLoaded', atualizarStatusChaveGemini);
setTimeout(atualizarStatusChaveGemini, 1000);

async function buscarProdutoInteligente() {
    const termo = document.getElementById('ia-busca-nome')?.value.trim();
    const modo = document.getElementById('ia-loja-origem')?.value || 'gemini_google';
    if (!termo) return alert('Digite o nome ou modelo do produto (ex: Samsung A07 Verde 128GB).');

    const box = document.getElementById('ia-resultados-box');
    const lista = document.getElementById('ia-lista-resultados');
    const status = document.getElementById('ia-status-texto');

    box.classList.remove('oculto');
    lista.innerHTML = '';

        let resultados = [];
    const chaveGemini = localStorage.getItem('gemini_api_key_loja') || localStorage.getItem('horlando_gemini_api_key');

    if (modo === 'gemini_google' && chaveGemini) {
        status.innerHTML = `✨ <b>Gemini 3 + Google Search</b> pesquisando por <b>"${termo}"</b>...`;
        try {
                    const promptIA = `Pesquise no Google variações comerciais reais do produto: "${termo}" vendidas no Brasil (Mercado Livre, Amazon, Magazine Luiza, Shopee).
Retorne APENAS um array JSON válido (sem crases markdown) com 6 a 8 opções diferentes de capacidade, memória RAM e cores (ex: Verde, Preto, Azul, 128GB, 256GB).
Cada objeto deve ter exatamente:
{"nome": "Celular Smartphone [Marca] [Modelo] [Capacidade] [RAM] [Cor]", "marca": "Marca", "modelo": "Modelo", "cor": "Cor", "preco": 999.90, "ram": "4GB", "armazenamento": "128GB"}`;

            const payload = {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: promptIA }] }],
                    tools: [{ googleSearch: {} }]
                })
            };

            let resp = await fetch(`${URL_GEMINI_API}?key=${encodeURIComponent(chaveGemini)}`, payload);
            if (!resp.ok) {
                resp = await fetch(`${URL_GEMINI_FALLBACK}?key=${encodeURIComponent(chaveGemini)}`, payload);
            }

            if (resp.ok) {
                const data = await resp.json();
                const textoBruto = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
                const jsonLimpo = textoBruto.replace(/```json|```/gi, '').trim();
                const matchArray = jsonLimpo.match(/\[[\s\S]*\]/);
                if (matchArray) {
                    const listaIA = JSON.parse(matchArray[0]);
                    resultados = listaIA.map(item => ({
                        id: null,
                        nome: item.nome || termo,
                        marca: item.marca || '',
                        modelo: item.modelo || '',
                        cor: item.cor || '',
                        preco: Number(item.preco) || 0,
                        ram: item.ram || '',
                        armazenamento: item.armazenamento || '',
                        imagem: '',
                        fonte: '✨ Gemini IA + Google'
                    }));
                }
            }
        } catch (err) {
            console.warn('Erro Gemini:', err);
        }
    }

    // Se a chave ainda não foi configurada ou falhou, gera 6 variações comerciais completas do modelo digitado
    if (resultados.length === 0) {
        const baseLimpa = termo.replace(/\b(verde|preto|azul|branco|prata|dourado|128gb|256gb|64gb|512gb)\b/gi, '').replace(/\s+/g, ' ').trim();
        const tituloFmt = baseLimpa.replace(/\b\w/g, l => l.toUpperCase());
        const marcaDet = (tituloFmt.match(/\b(Samsung|Apple|iPhone|Motorola|Xiaomi|Redmi|Poco|Realme)\b/i) || [''])[0];

        resultados = [
            { nome: `Celular Smartphone ${tituloFmt} 4G Dual Chip 128GB 4GB RAM Verde`, marca: marcaDet, modelo: tituloFmt, cor: 'Verde', ram: '4GB', armazenamento: '128GB', preco: 0, imagem: '' },
            { nome: `Celular Smartphone ${tituloFmt} 128GB, 4GB, Câm. 50MP, Tela 6.7" - Verde`, marca: marcaDet, modelo: tituloFmt, cor: 'Verde', ram: '4GB', armazenamento: '128GB', preco: 0, imagem: '' },
            { nome: `Celular Smartphone ${tituloFmt} 4G Dual Chip 128GB 4GB RAM Preto`, marca: marcaDet, modelo: tituloFmt, cor: 'Preto', ram: '4GB', armazenamento: '128GB', preco: 0, imagem: '' },
            { nome: `Celular Smartphone ${tituloFmt} 4G Dual Chip 128GB 4GB RAM Azul`, marca: marcaDet, modelo: tituloFmt, cor: 'Azul', ram: '4GB', armazenamento: '128GB', preco: 0, imagem: '' },
            { nome: `Celular Smartphone ${tituloFmt} 256GB 8GB RAM Dual Chip Preto`, marca: marcaDet, modelo: tituloFmt, cor: 'Preto', ram: '8GB', armazenamento: '256GB', preco: 0, imagem: '' },
            { nome: `Celular Smartphone ${tituloFmt} 256GB 8GB RAM Dual Chip Verde`, marca: marcaDet, modelo: tituloFmt, cor: 'Verde', ram: '8GB', armazenamento: '256GB', preco: 0, imagem: '' }
        ];
    }

    window._cacheBuscaIA = resultados;

     const urlGoogle = new URL('/search?q=' + encodeURIComponent(termo + ' ficha tecnica preco'), 'https://google.com').href;
    const urlGoogleImg = new URL('/search?tbm=isch&q=' + encodeURIComponent(termo), 'https://google.com').href;


    status.innerHTML = `
        <span>✨ Clique no produto para preencher o formulário:</span>
        <span style="display:inline-flex; gap:10px;">
            <a href="${urlGoogle}" target="_blank" style="color:#fb923c; font-weight:700; text-decoration:underline;">🔎 Google Web</a>
            <a href="${urlGoogleImg}" target="_blank" style="color:#34d399; font-weight:700; text-decoration:underline;">🖼️ Google Imagens</a>
        </span>
    `;

       lista.style.display = 'flex';
    lista.style.flexDirection = 'column';
    lista.style.gap = '10px';

    const baseImgBing = ['https:/', 'tse2.mm.' + 'bing.net', 'th?q='].join('/');

    lista.innerHTML = resultados.map((item, idx) => {
        const nomeTxt = (item.nome || '').replace(/^Celular Smartphone Smartphone/i, 'Celular Smartphone');
        item.nome = nomeTxt;

        const modeloBase = (item.modelo || nomeTxt.replace(/celular|smartphone|dual chip|4g|5g|\d+gb|\d+gb ram/gi, '')).trim();
        const cor = item.cor || (nomeTxt.match(/\b(Verde|Preto|Branco|Azul|Prata|Dourado|Rosa|Roxo|Grafite|Cinza)\b/i)?.[1] || '');
        const marca = item.marca || (nomeTxt.match(/\b(Samsung|Apple|iPhone|Motorola|Xiaomi|Redmi|Poco|Realme)\b/i)?.[1] || '');

        const qBase = encodeURIComponent(`${modeloBase} ${cor} smartphone`.trim());
        item.fotosExtras = [
            `${baseImgBing}${qBase}+frente+verso&w=500&h=500&c=7&rs=1&p=0`,
            `${baseImgBing}${qBase}+traseira+camera&w=500&h=500&c=7&rs=1&p=0`,
            `${baseImgBing}${qBase}+lateral&w=500&h=500&c=7&rs=1&p=0`,
            `${baseImgBing}${qBase}+tela+ligada&w=500&h=500&c=7&rs=1&p=0`,
            `${baseImgBing}${qBase}+caixa&w=500&h=500&c=7&rs=1&p=0`,
            `${baseImgBing}${qBase}+oficial&w=500&h=500&c=7&rs=1&p=0`
        ];
        item.imagem = item.fotosExtras[0];

        return `
            <div onclick="selecionarResultadoIA(${idx})" style="cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:14px; padding:12px 14px; background:#090a0d; border:1px solid rgba(255,255,255,0.35); border-radius:14px;">
                <img src="${item.imagem}" alt="" style="width:68px; height:68px; object-fit:contain; background:#ffffff; border-radius:10px; padding:4px; flex-shrink:0;">
                <div style="flex:1; min-width:0;">
                    <div style="font-size:13.5px; font-weight:700; color:#ffffff; line-height:1.35; margin-bottom:6px;">${nomeTxt}</div>
                    <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                        ${cor ? `<span style="font-size:11px; color:#cbd5e1; background:#1a1c23; border:1px solid rgba(255,255,255,0.18); padding:2px 8px; border-radius:6px;">Cor: ${cor}</span>` : ''}
                        ${marca ? `<span style="font-size:11px; color:#cbd5e1; background:#1a1c23; border:1px solid rgba(255,255,255,0.18); padding:2px 8px; border-radius:6px;">Marca: ${marca}</span>` : ''}
                        ${modeloBase ? `<span style="font-size:11px; color:#cbd5e1; background:#1a1c23; border:1px solid rgba(255,255,255,0.18); padding:2px 8px; border-radius:6px;">Modelo: ${modeloBase}</span>` : ''}
                        <span style="font-size:11px; color:#34d399; font-weight:700;">📸 6 fotos prontas</span>
                    </div>
                </div>
                <span style="color:#94a3b8; font-size:18px; font-weight:700; flex-shrink:0;">›</span>
            </div>
        `;
    }).join('');
}

/* =====================================================================
   BLOCO 2 (PARTE 2): PREENCHER FORMULÁRIO (6 FOTOS) + IMPORTAR LINK
   ===================================================================== */

async function selecionarResultadoIA(idx) {
    const item = (window._cacheBuscaIA || [])[idx];
    if (!item) return;

        let fotos = (item.fotosExtras && item.fotosExtras.length > 0)
        ? item.fotosExtras
        : (item.imagem ? [item.imagem] : []);


    if (item.id) {
        try {
            const resp = await fetch(`${URL_CATALOGO_ML}/items/${item.id}`);
            if (resp.ok) {
                const det = await resp.json();
                if (det.pictures && det.pictures.length > 0) {
                    fotos = det.pictures.slice(0, 6).map(p => p.secure_url || p.url);
                }
            }
        } catch (e) {}
    }

    const campoNome = document.getElementById('prod-nome');
    if (campoNome) {
        campoNome.value = item.nome;
        campoNome.dispatchEvent(new Event('input', { bubbles: true }));
    }

    const campoVenda = document.getElementById('prod-venda');
    if (campoVenda && item.preco > 0 && (!campoVenda.value || Number(campoVenda.value) === 0)) {
        campoVenda.value = Number(item.preco).toFixed(2);
        campoVenda.dispatchEvent(new Event('input', { bubbles: true }));
    }

    if (typeof inicializarGaleria6Fotos === 'function') {
        inicializarGaleria6Fotos();
        limparGaleria6Fotos();
        fotos.slice(0, 6).forEach((urlFoto, i) => {
            const slot = i + 1;
            const inp = document.getElementById(`prod-foto-${slot}`);
            if (inp) {
                inp.value = urlFoto;
                atualizarPreviewFotoSlot(slot);
            }
        });
    }

    if (typeof verificarSetorCelular === 'function') verificarSetorCelular();

    const tituloUpper = item.nome.toUpperCase();
    const matchArm = tituloUpper.match(/\b(32GB|64GB|128GB|256GB|512GB|1TB)\b/);
    const matchRam = tituloUpper.match(/\b(2GB|3GB|4GB|6GB|8GB|12GB|16GB)\s*(RAM)?\b/);

    const arm = item.armazenamento || (matchArm ? matchArm[1] : '');
    const ram = item.ram || (matchRam ? matchRam[1] : '');

    if (arm && document.getElementById('prod-armazenamento')) document.getElementById('prod-armazenamento').value = arm;
    if (ram && ram !== arm && document.getElementById('prod-ram')) document.getElementById('prod-ram').value = ram;

    document.getElementById('ia-resultados-box').classList.add('oculto');
    alert(`✅ "${item.nome}" preenchido com ${fotos.length} foto(s)!`);
}

async function importarProdutoPorLink() {
    const url = document.getElementById('ia-importar-link')?.value.trim();
    if (!url) return alert('Cole o link completo do anúncio primeiro.');

    const box = document.getElementById('ia-resultados-box');
    const status = document.getElementById('ia-status-texto');
    const lista = document.getElementById('ia-lista-resultados');
    if (box && status && lista) {
        box.classList.remove('oculto');
        status.innerHTML = '🔗 Extraindo fotos e dados exatos do link colado...';
        lista.innerHTML = '';
    }

    // 1. Prioriza o item_id=MLB... (anúncio exato com as fotos da galeria) ou o último MLB da URL
    const urlDecodificada = decodeURIComponent(url);
    const matchItemId = urlDecodificada.match(/item_id=(MLB\d+)/i);
    const todosMLB = urlDecodificada.toUpperCase().match(/MLB-?\d+/g) || [];
    const mlbId = matchItemId
        ? matchItemId[1].toUpperCase()
        : (todosMLB.length > 0 ? todosMLB[todosMLB.length - 1].replace('-', '') : null);

    // 2. Tenta buscar o anúncio exato na API oficial do Mercado Livre
    if (mlbId) {
        try {
            const resp = await fetch(`${URL_CATALOGO_ML}/items/${mlbId}`);
            if (resp.ok) {
                const det = await resp.json();
                const fotosAnuncio = (det.pictures || []).slice(0, 6).map(p => p.secure_url || p.url);
                window._cacheBuscaIA = [{
                    id: det.id,
                    nome: det.title,
                    preco: det.price || 0,
                    imagem: fotosAnuncio[0] || det.thumbnail,
                    fotosExtras: fotosAnuncio,
                    fonte: 'Link Mercado Livre'
                }];
                selecionarResultadoIA(0);
                return;
            }
        } catch (e) {}
    }

    // 3. Leitor direto da página do anúncio (puxa as fotos reais da galeria de qualquer loja)
    try {
        const proxyUrl = ['https:/', 'api.allorigins.' + 'win', 'get?url=' + encodeURIComponent(url)].join('/');
        const respProxy = await fetch(proxyUrl);
        if (respProxy.ok) {
            const dadosProxy = await respProxy.json();
            const html = dadosProxy.contents || '';

            const matchTitulo = html.match(/<title[^>]*>([^<]+)<\/title>/i);
            const tituloPagina = matchTitulo
                ? matchTitulo[1].replace(/\s*[-|].*$/, '').trim()
                : '';

            // Extrai as URLs das fotos em alta resolução do anúncio (mlstatic, amazon, shopee, magalu)
            const regexFotos = /https:\/\/[^"'\s>]+?(?:mlstatic\.com\/D_NQ_NP_[^"'\s>]+?\.(?:webp|jpg)|media-amazon\.com\/images\/I\/[^"'\s>]+?\.jpg|susercontent\.com\/file\/[^"'\s>]+|mlcdn\.com\.br\/[^"'\s>]+?\.jpg)/gi;
            const encontradas = [...new Set(html.match(regexFotos) || [])]
                .filter(u => !/sprite|icon|logo|banner|badge|1x1/i.test(u))
                .slice(0, 6);

            if (encontradas.length > 0) {
                window._cacheBuscaIA = [{
                    id: null,
                    nome: tituloPagina || 'Produto Importado',
                    preco: 0,
                    imagem: encontradas[0],
                    fotosExtras: encontradas,
                    fonte: 'Fotos Extraídas do Link'
                }];
                selecionarResultadoIA(0);
                return;
            }
        }
    } catch (e) {}

    // 4. Contingência: extrai o nome pela URL e busca as variações
    try {
        const urlObj = new URL(url);
        const partes = urlObj.pathname.split('/').filter(s => s && s.length > 4 && !/^(dp|gp|product|p|item|mlb|p-mlb|produto)$/i.test(s));
        const slug = partes.sort((a, b) => b.length - a.length)[0] || '';
        const nomeExtraido = decodeURIComponent(slug)
            .replace(/[-_]+/g, ' ')
            .replace(/\b(mlb\d+|dp|b0[a-z0-9]{8}|i\.\d+\.\d+)\b/gi, '')
            .replace(/\s+/g, ' ')
            .trim();

        if (nomeExtraido.length >= 4) {
            document.getElementById('ia-busca-nome').value = nomeExtraido;
            buscarProdutoInteligente();
        } else {
            alert('Não foi possível ler este link. Cole o link completo da página do produto.');
        }
    } catch (err) {
        alert('Link inválido. Copie o endereço completo começando com https://');
    }
}

/* =====================================================================
   LOGIN + FILA INTELIGENTE FIREBASE (CARREGAMENTO AUTOMÁTICO)
   ===================================================================== */

const SENHA_MESTRA_LOJA = '1234'; // <-- TROQUE AQUI PELA SUA SENHA

const firebaseConfigLoja = {
    apiKey: "AIzaSyCyAmM4nFqvkppqQrPRpgwX52zJX_uCgc8",
    authDomain: "https://firebaseapp.com",
    projectId: "horlando-pdv",
    storageBucket: "horlando-pdv.firebasestorage.app",
    messagingSenderId: "691756706960",
    appId: "1:691756706960:web:a70b8e27604231191a7c15"
};

let dbFirestore = null;
let ignorarEnvioNuvem = false;

function carregarScriptExterno(src) {
    return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
    });
}

async function inicializarFirebaseLoja() {
    if (dbFirestore) return;
    try {
        const baseSdk = ['https:/', 'www.gstatic' + '.com', 'firebasejs', '10.7.1'].join('/');
        if (typeof firebase === 'undefined') {
            await carregarScriptExterno(`${baseSdk}/firebase-app-compat.js`);
            await carregarScriptExterno(`${baseSdk}/firebase-firestore-compat.js`);
        }
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfigLoja);
        }
        dbFirestore = firebase.firestore();

        if (sessionStorage.getItem('horlando_pdv_logado') === 'sim') {
            iniciarEscutaFirebase();
        }
    } catch (e) {
        console.warn('Firebase em modo offline:', e);
    }
}


function verificarSessaoLogin() {
    const tela = document.getElementById('tela-bloqueio-login');
    if (!tela) return;
    tela.style.display = (sessionStorage.getItem('horlando_pdv_logado') === 'sim') ? 'none' : 'flex';
}

function verificarSenhaSistema() {
    const inp = document.getElementById('login-senha-sistema');
    const erro = document.getElementById('login-erro-msg');
    if (!inp) return;
    if (inp.value === SENHA_MESTRA_LOJA) {
        sessionStorage.setItem('horlando_pdv_logado', 'sim');
        document.getElementById('tela-bloqueio-login').style.display = 'none';
        if (erro) erro.style.display = 'none';
        iniciarEscutaFirebase();
    } else {
        if (erro) erro.style.display = 'block';
        inp.value = '';
        inp.focus();
    }
}

function iniciarEscutaFirebase() {
    if (!dbFirestore) return;
    dbFirestore.collection('espelho_atual').onSnapshot(snap => {
        let mudou = false;
        ignorarEnvioNuvem = true;
        snap.forEach(doc => {
            const dados = doc.data();
            if (dados && dados.valor && localStorage.getItem(doc.id) !== dados.valor) {
                localStorage.setItem(doc.id, dados.valor);
                mudou = true;
            }
        });
        ignorarEnvioNuvem = false;
        if (mudou && typeof carregarDados === 'function') carregarDados();
    });
}

(function interceptarLocalStorage() {
    const origSet = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function(chave, valor) {
        origSet(chave, valor);
        if (ignorarEnvioNuvem || !dbFirestore) return;
        if (chave.includes('gemini_api_key')) return;

        dbFirestore.collection('espelho_atual').doc(chave).set({
            valor: String(valor),
            atualizadoEm: Date.now()
        }).catch(() => {});

        dbFirestore.collection('fila_hd').add({
            chave: String(chave),
            valor: String(valor),
            criadoEm: Date.now()
        }).catch(() => {});
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    verificarSessaoLogin();
    inicializarFirebaseLoja();
});

async function buscarOuImportarEcommerce() {
    const inp = document.getElementById('prod-busca-ecommerce');
    const btn = document.getElementById('btn-busca-ecommerce');
    const galeria = document.getElementById('galeria-fotos-importadas');
    const entrada = (inp?.value || '').trim();

    if (!entrada) return alert('Digite o nome do produto ou cole o link de qualquer loja.');

    btn.disabled = true;
    btn.textContent = 'Buscando...';
    galeria.innerHTML = '';

    try {
        const ehLink = /^https?:\/\//i.test(entrada);
        const caminho = ehLink
            ? `/extrair-link?url=${encodeURIComponent(entrada)}`
            : `/buscar-fotos?q=${encodeURIComponent(entrada)}`;

        const resp = await fetch(`http://127.0.0.1:3456${caminho}`);
        const dados = await resp.json();

        if (!dados.sucesso || !dados.fotos || !dados.fotos.length) {
            throw new Error(dados.erro || 'Nenhuma foto encontrada.');
        }

        const campoNome = document.getElementById('prod-nome');
        if (campoNome) {
            if (ehLink && dados.titulo) campoNome.value = dados.titulo;
            else if (!ehLink && !campoNome.value.trim()) campoNome.value = entrada;
        }

        selecionarFotoImportada(dados.fotos[0]);
        galeria.innerHTML = dados.fotos.map(foto => `
            <img src="${foto}" onclick="selecionarFotoImportada('${foto}')"
                 title="Clique para selecionar esta foto"
                 style="width:58px; height:58px; object-fit:cover; border-radius:8px; cursor:pointer; border:2px solid #ffffff; background:#fff;">
        `).join('');
    } catch (e) {
        alert('Verifique se o Agente do PC está rodando na partição E:\\.\nDetalhe: ' + e.message);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Buscar';
    }
}

function selecionarFotoImportada(urlFoto) {
    const preview = document.getElementById('prod-foto-preview');
    if (preview) {
        preview.src = urlFoto;
        preview.style.display = 'block';
    }
    if (typeof fotoProdutoAtual !== 'undefined') fotoProdutoAtual = urlFoto;
    if (typeof fotoBase64Atual !== 'undefined') fotoBase64Atual = urlFoto;
}

/* =====================================================================
   PONTE EXCLUSIVA COM O AGENTE DO PC (IMPORTAR LINK SEM MISTURAR BUSCA)
   ===================================================================== */
async function extrairApenasDoLinkAgente(urlLink) {
   const baseAgente = ['http:/', '127.0.0.1:3456', 'extrair-link'].join('/');
const resp = await fetch(`${baseAgente}?url=${encodeURIComponent(urlLink)}`);

    const dados = await resp.json();
    if (!dados.sucesso || !dados.fotos || !dados.fotos.length) {
        throw new Error(dados.erro || 'Não foi possível ler o anúncio deste link.');
    }
    return dados;
}

function aplicarDadosExclusivosDoLink(dados) {
    // 1. Mantém o campo de busca por nome (esquerda) limpo e fecha resultados antigos
    const inpBuscaNome = document.querySelector('input[placeholder*="Samsung A07"]');
    if (inpBuscaNome) inpBuscaNome.value = '';
    const caixaResultados = document.getElementById('ia-resultados-container') || document.getElementById('resultados-busca-ia');
    if (caixaResultados) caixaResultados.style.display = 'none';

    // 2. Preenche Nome e Descrição oficiais do anúncio colado
    const campoNome = document.getElementById('prod-nome');
    if (campoNome && dados.titulo) campoNome.value = dados.titulo;

    const campoDesc = document.getElementById('prod-descricao') || document.getElementById('prod-desc');
    if (campoDesc && dados.descricao) campoDesc.value = dados.descricao;

    // 3. Preenche exclusivamente até 6 fotos da galeria desse link
    const inputsGaleria = Array.from(document.querySelectorAll('input[type="text"], input[type="url"]'))
        .filter(inp => inp.closest('[class*="galeria"], [id*="galeria"]') || inp.placeholder?.includes('http'));

    inputsGaleria.slice(0, 6).forEach((inp, idx) => {
        const urlFoto = dados.fotos[idx] || '';
        inp.value = urlFoto;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
        const imgCard = inp.parentElement?.querySelector('img');
        if (imgCard && urlFoto) imgCard.src = urlFoto;
    });

    const preview = document.getElementById('prod-foto-preview');
    if (preview && dados.fotos[0]) {
        preview.src = dados.fotos[0];
        preview.style.display = 'block';
    }
    if (typeof fotoProdutoAtual !== 'undefined' && dados.fotos[0]) fotoProdutoAtual = dados.fotos[0];
    if (typeof fotoBase64Atual !== 'undefined' && dados.fotos[0]) fotoBase64Atual = dados.fotos[0];
}

// Sobrescreve qualquer função antiga ligada ao botão "Importar"
async function executarImportacaoExclusiva(ev) {
    if (ev) { ev.preventDefault(); ev.stopImmediatePropagation(); }
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Importar');
    const inpLink = btn?.parentElement?.querySelector('input');
    const url = (inpLink?.value || '').trim();

    if (!url || !/^https?:\/\//i.test(url)) {
        return alert('Cole o link completo do anúncio primeiro.');
    }

    const txtOriginal = btn ? btn.textContent : 'Importar';
    if (btn) { btn.disabled = true; btn.textContent = 'Puxando...'; }

    try {
        const dados = await extrairApenasDoLinkAgente(url);
        aplicarDadosExclusivosDoLink(dados);
    } catch (e) {
        alert('Verifique se o Agente do PC está ativo (E:\\Agente_Horlando_PDV).\nDetalhe: ' + e.message);
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = txtOriginal; }
    }
}

// Remove o onclick antigo do botão Importar assim que a página carrega e liga o novo
document.addEventListener('DOMContentLoaded', () => {
    const btnImportar = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Importar');
    if (btnImportar) {
        btnImportar.removeAttribute('onclick');
        btnImportar.onclick = executarImportacaoExclusiva;
    }
});
