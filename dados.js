const CHAVE_BANCO = 'sistema_gestao_loja_v3';

const bancoPadrao = {
    vendedores: [
        { id: 'VEND-1', nome: 'Carlos Silva', foto: 'https://placeholder.com', whatsapp: '(83) 99911-0001', cargo: 'Gerente', comissao: 5, status: 'Ativo' },
        { id: 'VEND-2', nome: 'Amanda Costa', foto: 'https://placeholder.com', whatsapp: '(83) 99911-0002', cargo: 'Vendedora', comissao: 3, status: 'Ativo' }
    ],
    clientes: [
        { id: 'CLI-1', nome: 'Maria Oliveira (Dona Maria)', whatsapp1: '(83) 98801-1111', whatsapp2: '', instagram: '@maria.oli', cpf: '111.111.111-11', rg: '1234567', nascimento: '1985-04-12', endereco: 'Rua Principal, 100', cidade: 'Cacimba de Dentro', profissao: 'Professora', salario: 3200, limite: 2500 },
        { id: 'CLI-2', nome: 'João Pedro Santos', whatsapp1: '(83) 98802-2222', whatsapp2: '(83) 98802-9999', instagram: '@joaopedro', cpf: '222.222.222-22', rg: '2345678', nascimento: '1992-08-20', endereco: 'Av. Central, 45', cidade: 'Cacimba de Dentro', profissao: 'Autônomo', salario: 2500, limite: 1800 },
        { id: 'CLI-3', nome: 'Ana Clara Lima', whatsapp1: '(83) 98803-3333', whatsapp2: '', instagram: '@anaclara', cpf: '333.333.333-33', rg: '3456789', nascimento: '1998-01-15', endereco: 'Rua Nova, 88', cidade: 'Solânea', profissao: 'Enfermeira', salario: 4100, limite: 3000 },
        { id: 'CLI-4', nome: 'José Ferreira (Zé)', whatsapp1: '(83) 98804-4444', whatsapp2: '', instagram: '', cpf: '444.444.444-44', rg: '4567890', nascimento: '1979-11-03', endereco: 'Sítio Boa Vista', cidade: 'Cacimba de Dentro', profissao: 'Agricultor', salario: 2000, limite: 1500 },
        { id: 'CLI-5', nome: 'Fernanda Souza', whatsapp1: '(83) 98805-5555', whatsapp2: '', instagram: '@fersouza', cpf: '555.555.555-55', rg: '5678901', nascimento: '1995-06-25', endereco: 'Centro, 210', cidade: 'Araruna', profissao: 'Comerciante', salario: 3800, limite: 2800 }
    ],
    produtos: [
        { id: 'PROD-1', codigo: '789001', nome: 'Smartphone Galaxy A15', foto: 'https://placeholder.com', video: '', categoria: 'Eletrônicos', subcategoria: 'Celulares', valorVenda: 1200, entradaCarne: 200, lucro: 300, estoqueAtual: 10, estoqueMinimo: 3, qtdComprar: 0, qtdVendidas: 6, totalVendidoGeral: 7200, lucroTotalQtd: 1800 },
        { id: 'PROD-2', codigo: '789002', nome: 'Smart TV 43 Polegadas', foto: 'https://placeholder.com', video: '', categoria: 'Eletrônicos', subcategoria: 'TVs', valorVenda: 1800, entradaCarne: 300, lucro: 450, estoqueAtual: 5, estoqueMinimo: 2, qtdComprar: 0, qtdVendidas: 4, totalVendidoGeral: 7200, lucroTotalQtd: 1800 },
        { id: 'PROD-3', codigo: '789003', nome: 'Air Fryer Digital 5L', foto: 'https://placeholder.com', video: '', categoria: 'Eletroportáteis', subcategoria: 'Cozinha', valorVenda: 450, entradaCarne: 100, lucro: 130, estoqueAtual: 2, estoqueMinimo: 5, qtdComprar: 3, qtdVendidas: 8, totalVendidoGeral: 3600, lucroTotalQtd: 1040 },
        { id: 'PROD-4', codigo: '789004', nome: 'Fone Bluetooth Pro', foto: 'https://placeholder.com', video: '', categoria: 'Acessórios', subcategoria: 'Áudio', valorVenda: 150, entradaCarne: 0, lucro: 60, estoqueAtual: 20, estoqueMinimo: 5, qtdComprar: 0, qtdVendidas: 5, totalVendidoGeral: 750, lucroTotalQtd: 300 },
        { id: 'PROD-5', codigo: '789005', nome: 'Caixa de Som Amplificada', foto: 'https://placeholder.com', video: '', categoria: 'Eletrônicos', subcategoria: 'Áudio', valorVenda: 850, entradaCarne: 150, lucro: 220, estoqueAtual: 7, estoqueMinimo: 2, qtdComprar: 0, qtdVendidas: 2, totalVendidoGeral: 1700, lucroTotalQtd: 440 }
    ],


    vendas: [
        { id: 'VND-1', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-19T09:30', tipoAcao: 'Venda', clienteId: 'CLI-1', clienteNome: 'Maria Oliveira (Dona Maria)', itens: [{ produtoId: 'PROD-4', nome: 'Fone Bluetooth Pro', foto: 'https://placeholder.com', qtd: 1, unitario: 150, entrada: 0, subtotal: 150, lucroUnit: 60 }], total: 150, dinheiro: 150, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 60, caixaId: 1 },
        { id: 'VND-2', vendedorId: 'VEND-2', vendedorNome: 'Amanda Costa', data: '2026-12-20T10:15', tipoAcao: 'Venda', clienteId: 'CLI-2', clienteNome: 'João Pedro Santos', itens: [{ produtoId: 'PROD-3', nome: 'Air Fryer Digital 5L', foto: 'https://placeholder.com', qtd: 1, unitario: 450, entrada: 0, subtotal: 450, lucroUnit: 130 }], total: 450, dinheiro: 0, pix: 450, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 130, caixaId: 2 },
        { id: 'VND-3', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-21T14:20', tipoAcao: 'Venda', clienteId: 'CLI-3', clienteNome: 'Ana Clara Lima', itens: [{ produtoId: 'PROD-1', nome: 'Smartphone Galaxy A15', foto: 'https://placeholder.com', qtd: 1, unitario: 1200, entrada: 0, subtotal: 1200, lucroUnit: 300 }], total: 1200, dinheiro: 0, pix: 0, cartao: 1200, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 300, caixaId: 3 },
        { id: 'VND-4', vendedorId: 'VEND-2', vendedorNome: 'Amanda Costa', data: '2026-12-22T15:40', tipoAcao: 'Venda', clienteId: 'CLI-4', clienteNome: 'José Ferreira (Zé)', itens: [{ produtoId: 'PROD-4', nome: 'Fone Bluetooth Pro', foto: 'https://placeholder.com', qtd: 2, unitario: 150, entrada: 0, subtotal: 300, lucroUnit: 60 }], total: 300, dinheiro: 300, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 120, caixaId: 4 },
        { id: 'VND-5', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-23T11:10', tipoAcao: 'Venda', clienteId: 'CLI-5', clienteNome: 'Fernanda Souza', itens: [{ produtoId: 'PROD-5', nome: 'Caixa de Som Amplificada', foto: 'https://placeholder.com', qtd: 1, unitario: 850, entrada: 0, subtotal: 850, lucroUnit: 220 }], total: 850, dinheiro: 0, pix: 850, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 220, caixaId: 5 },

        { id: 'VND-6', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-19T16:00', tipoAcao: 'Venda no Carnê', clienteId: 'CLI-1', clienteNome: 'Maria Oliveira (Dona Maria)', itens: [{ produtoId: 'PROD-1', nome: 'Smartphone Galaxy A15', foto: 'https://placeholder.com', qtd: 1, unitario: 1200, entrada: 200, subtotal: 1200, lucroUnit: 300 }], total: 1200, dinheiro: 200, pix: 0, cartao: 0, carne: 1000, desconto: 0, acrescimo: 0, lucroVenda: 300, caixaId: 1 },
        { id: 'VND-7', vendedorId: 'VEND-2', vendedorNome: 'Amanda Costa', data: '2026-12-20T11:30', tipoAcao: 'Venda no Carnê', clienteId: 'CLI-2', clienteNome: 'João Pedro Santos', itens: [{ produtoId: 'PROD-2', nome: 'Smart TV 43 Polegadas', foto: 'https://placeholder.com', qtd: 1, unitario: 1800, entrada: 300, subtotal: 1800, lucroUnit: 450 }], total: 1800, dinheiro: 0, pix: 300, cartao: 0, carne: 1500, desconto: 0, acrescimo: 0, lucroVenda: 450, caixaId: 2 },
        { id: 'VND-8', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-21T10:05', tipoAcao: 'Venda no Carnê', clienteId: 'CLI-3', clienteNome: 'Ana Clara Lima', itens: [{ produtoId: 'PROD-3', nome: 'Air Fryer Digital 5L', foto: 'https://placeholder.com', qtd: 1, unitario: 450, entrada: 100, subtotal: 450, lucroUnit: 130 }], total: 450, dinheiro: 100, pix: 0, cartao: 0, carne: 350, desconto: 0, acrescimo: 0, lucroVenda: 130, caixaId: 3 },
        { id: 'VND-9', vendedorId: 'VEND-2', vendedorNome: 'Amanda Costa', data: '2026-12-22T09:45', tipoAcao: 'Venda no Carnê', clienteId: 'CLI-4', clienteNome: 'José Ferreira (Zé)', itens: [{ produtoId: 'PROD-5', nome: 'Caixa de Som Amplificada', foto: 'https://placeholder.com', qtd: 1, unitario: 850, entrada: 150, subtotal: 850, lucroUnit: 220 }], total: 850, dinheiro: 0, pix: 150, cartao: 0, carne: 700, desconto: 0, acrescimo: 0, lucroVenda: 220, caixaId: 4 },
        { id: 'VND-10', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-23T14:50', tipoAcao: 'Venda no Carnê', clienteId: 'CLI-5', clienteNome: 'Fernanda Souza', itens: [{ produtoId: 'PROD-1', nome: 'Smartphone Galaxy A15', foto: 'https://placeholder.com', qtd: 1, unitario: 1200, entrada: 200, subtotal: 1200, lucroUnit: 300 }], total: 1200, dinheiro: 200, pix: 0, cartao: 0, carne: 1000, desconto: 0, acrescimo: 0, lucroVenda: 300, caixaId: 5 },


        { id: 'VND-11', vendedorId: 'VEND-2', vendedorNome: 'Amanda Costa', data: '2026-12-19T14:00', tipoAcao: 'Orçamento', clienteId: 'CLI-1', clienteNome: 'Maria Oliveira (Dona Maria)', itens: [{ produtoId: 'PROD-2', nome: 'Smart TV 43 Polegadas', foto: 'https://placeholder.com', qtd: 1, unitario: 1800, entrada: 0, subtotal: 1800, lucroUnit: 450 }], total: 1800, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 1 },
        { id: 'VND-12', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-20T15:00', tipoAcao: 'Orçamento', clienteId: 'CLI-2', clienteNome: 'João Pedro Santos', itens: [{ produtoId: 'PROD-1', nome: 'Smartphone Galaxy A15', foto: 'https://placeholder.com', qtd: 1, unitario: 1200, entrada: 0, subtotal: 1200, lucroUnit: 300 }], total: 1200, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 2 },
        { id: 'VND-13', vendedorId: 'VEND-2', vendedorNome: 'Amanda Costa', data: '2026-12-21T16:10', tipoAcao: 'Orçamento', clienteId: 'CLI-3', clienteNome: 'Ana Clara Lima', itens: [{ produtoId: 'PROD-5', nome: 'Caixa de Som Amplificada', foto: 'https://placeholder.com', qtd: 1, unitario: 850, entrada: 0, subtotal: 850, lucroUnit: 220 }], total: 850, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 3 },
        { id: 'VND-14', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-22T11:20', tipoAcao: 'Orçamento', clienteId: 'CLI-4', clienteNome: 'José Ferreira (Zé)', itens: [{ produtoId: 'PROD-3', nome: 'Air Fryer Digital 5L', foto: 'https://placeholder.com', qtd: 1, unitario: 450, entrada: 0, subtotal: 450, lucroUnit: 130 }], total: 450, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 4 },
        { id: 'VND-15', vendedorId: 'VEND-2', vendedorNome: 'Amanda Costa', data: '2026-12-23T10:00', tipoAcao: 'Orçamento', clienteId: 'CLI-5', clienteNome: 'Fernanda Souza', itens: [{ produtoId: 'PROD-4', nome: 'Fone Bluetooth Pro', foto: 'https://placeholder.com', qtd: 3, unitario: 150, entrada: 0, subtotal: 450, lucroUnit: 60 }], total: 450, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 5 },

        { id: 'VND-16', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-19T17:00', tipoAcao: 'Troca', clienteId: 'CLI-1', clienteNome: 'Maria Oliveira (Dona Maria)', itens: [{ produtoId: 'PROD-4', nome: 'Fone Bluetooth Pro', foto: 'https://placeholder.com', qtd: 1, unitario: 150, entrada: 0, subtotal: 150, lucroUnit: 0 }], total: 0, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 1 },
        { id: 'VND-17', vendedorId: 'VEND-2', vendedorNome: 'Amanda Costa', data: '2026-12-20T16:30', tipoAcao: 'Troca', clienteId: 'CLI-2', clienteNome: 'João Pedro Santos', itens: [{ produtoId: 'PROD-3', nome: 'Air Fryer Digital 5L', foto: 'https://placeholder.com', qtd: 1, unitario: 450, entrada: 0, subtotal: 450, lucroUnit: 0 }], total: 0, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 2 },
        { id: 'VND-18', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-21T17:15', tipoAcao: 'Troca', clienteId: 'CLI-3', clienteNome: 'Ana Clara Lima', itens: [{ produtoId: 'PROD-4', nome: 'Fone Bluetooth Pro', foto: 'https://placeholder.com', qtd: 1, unitario: 150, entrada: 0, subtotal: 150, lucroUnit: 0 }], total: 0, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 3 },
        { id: 'VND-19', vendedorId: 'VEND-2', vendedorNome: 'Amanda Costa', data: '2026-12-22T16:40', tipoAcao: 'Troca', clienteId: 'CLI-4', clienteNome: 'José Ferreira (Zé)', itens: [{ produtoId: 'PROD-1', nome: 'Smartphone Galaxy A15', foto: 'https://placeholder.com', qtd: 1, unitario: 1200, entrada: 0, subtotal: 1200, lucroUnit: 0 }], total: 0, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 4 },
        { id: 'VND-20', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-23T16:20', tipoAcao: 'Troca', clienteId: 'CLI-5', clienteNome: 'Fernanda Souza', itens: [{ produtoId: 'PROD-3', nome: 'Air Fryer Digital 5L', foto: 'https://placeholder.com', qtd: 1, unitario: 450, entrada: 0, subtotal: 450, lucroUnit: 0 }], total: 0, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 5 },

        { id: 'VND-21', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-19T17:45', tipoAcao: 'Devolução', clienteId: 'CLI-1', clienteNome: 'Maria Oliveira (Dona Maria)', itens: [{ produtoId: 'PROD-4', nome: 'Fone Bluetooth Pro', foto: 'https://placeholder.com', qtd: 1, unitario: 150, entrada: 0, subtotal: 150, lucroUnit: 0 }], total: 150, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 1 },
        { id: 'VND-22', vendedorId: 'VEND-2', vendedorNome: 'Amanda Costa', data: '2026-12-20T17:30', tipoAcao: 'Devolução', clienteId: 'CLI-2', clienteNome: 'João Pedro Santos', itens: [{ produtoId: 'PROD-3', nome: 'Air Fryer Digital 5L', foto: 'https://placeholder.com', qtd: 1, unitario: 450, entrada: 0, subtotal: 450, lucroUnit: 0 }], total: 450, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 2 },
        { id: 'VND-23', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-21T17:50', tipoAcao: 'Devolução', clienteId: 'CLI-3', clienteNome: 'Ana Clara Lima', itens: [{ produtoId: 'PROD-4', nome: 'Fone Bluetooth Pro', foto: 'https://placeholder.com', qtd: 1, unitario: 150, entrada: 0, subtotal: 150, lucroUnit: 0 }], total: 150, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 3 },
        { id: 'VND-24', vendedorId: 'VEND-2', vendedorNome: 'Amanda Costa', data: '2026-12-22T17:20', tipoAcao: 'Devolução', clienteId: 'CLI-4', clienteNome: 'José Ferreira (Zé)', itens: [{ produtoId: 'PROD-5', nome: 'Caixa de Som Amplificada', foto: 'https://placeholder.com', qtd: 1, unitario: 850, entrada: 0, subtotal: 850, lucroUnit: 0 }], total: 850, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 4 },
        { id: 'VND-25', vendedorId: 'VEND-1', vendedorNome: 'Carlos Silva', data: '2026-12-23T17:10', tipoAcao: 'Devolução', clienteId: 'CLI-5', clienteNome: 'Fernanda Souza', itens: [{ produtoId: 'PROD-4', nome: 'Fone Bluetooth Pro', foto: 'https://placeholder.com', qtd: 1, unitario: 150, entrada: 0, subtotal: 150, lucroUnit: 0 }], total: 150, dinheiro: 0, pix: 0, cartao: 0, carne: 0, desconto: 0, acrescimo: 0, lucroVenda: 0, caixaId: 5 }
    ],


    parcelas: [
        // 3 PARCELAS JÁ PAGAS NO CARNÊ
        { id: 'PARC-1', vendaId: 'VND-6', clienteId: 'CLI-1', clienteNome: 'Maria Oliveira (Dona Maria)', numero: '1/2', vencimento: '2026-12-20', valorOriginal: 500, juros: 0, desconto: 0, status: 'Paga', dataPagamento: '2026-12-20', valorPago: 500, formaPagamento: 'Dinheiro', comprovante: '' },
        { id: 'PARC-3', vendaId: 'VND-7', clienteId: 'CLI-2', clienteNome: 'João Pedro Santos', numero: '1/3', vencimento: '2026-12-21', valorOriginal: 500, juros: 0, desconto: 0, status: 'Paga', dataPagamento: '2026-12-21', valorPago: 500, formaPagamento: 'Pix', comprovante: '' },
        { id: 'PARC-5', vendaId: 'VND-9', clienteId: 'CLI-4', clienteNome: 'José Ferreira (Zé)', numero: '1/2', vencimento: '2026-12-22', valorOriginal: 350, juros: 0, desconto: 0, status: 'Paga', dataPagamento: '2026-12-22', valorPago: 350, formaPagamento: 'Dinheiro', comprovante: '' },

        // PARCELAS PENDENTES (EM ABERTO / ATRASO / A VENCER)
        { id: 'PARC-2', vendaId: 'VND-6', clienteId: 'CLI-1', clienteNome: 'Maria Oliveira (Dona Maria)', numero: '2/2', vencimento: '2027-01-20', valorOriginal: 500, juros: 0, desconto: 0, status: 'Pendente', dataPagamento: '', valorPago: 0, formaPagamento: '', comprovante: '' },
        { id: 'PARC-4', vendaId: 'VND-8', clienteId: 'CLI-3', clienteNome: 'Ana Clara Lima', numero: '1/1', vencimento: '2026-12-18', valorOriginal: 350, juros: 0, desconto: 0, status: 'Pendente', dataPagamento: '', valorPago: 0, formaPagamento: '', comprovante: '' },
        { id: 'PARC-6', vendaId: 'VND-10', clienteId: 'CLI-5', clienteNome: 'Fernanda Souza', numero: '1/2', vencimento: '2026-12-23', valorOriginal: 500, juros: 0, desconto: 0, status: 'Pendente', dataPagamento: '', valorPago: 0, formaPagamento: '', comprovante: '' }
    ],
    movimentosCaixa: [
        // 5 ENTRADAS NO CAIXA
        { id: 'MOV-1', caixaId: 1, operacao: 'entrada', valor: 150, tipoEntrada: 'Pagamento de Cliente', forma: 'Dinheiro', detalhes: 'Pagamento avulso Maria', comprovante: '', data: '2026-12-19T11:00' },
        { id: 'MOV-2', caixaId: 2, operacao: 'entrada', valor: 500, tipoEntrada: 'Pagamento de Cliente', forma: 'Dinheiro', detalhes: 'Recebimento Parcela 1/2 Carnê VND-6 - Maria Oliveira', comprovante: '', data: '2026-12-20T09:15' },
        { id: 'MOV-3', caixaId: 3, operacao: 'entrada', valor: 500, tipoEntrada: 'Pagamento de Cliente', forma: 'Pix', detalhes: 'Recebimento Parcela 1/3 Carnê VND-7 - João Pedro', comprovante: '', data: '2026-12-21T13:40' },
        { id: 'MOV-4', caixaId: 4, operacao: 'entrada', valor: 350, tipoEntrada: 'Pagamento de Cliente', forma: 'Dinheiro', detalhes: 'Recebimento Parcela 1/2 Carnê VND-9 - José Ferreira', comprovante: '', data: '2026-12-22T08:50' },
        { id: 'MOV-5', caixaId: 5, operacao: 'entrada', valor: 250, tipoEntrada: 'Dinheiro Adicionado', forma: 'Pix', detalhes: 'Reforço de caixa proprietário', comprovante: '', data: '2026-12-23T12:10' },

        // 5 SAÍDAS DO CAIXA
        { id: 'MOV-6', caixaId: 1, operacao: 'saida', valor: 40, tipoEntrada: '', forma: 'Dinheiro', detalhes: 'Compra de café e água loja', comprovante: '', data: '2026-12-19T15:00' },
        { id: 'MOV-7', caixaId: 2, operacao: 'saida', valor: 65, tipoEntrada: '', forma: 'Pix', detalhes: 'Frete motoboy entrega', comprovante: '', data: '2026-12-20T14:20' },
        { id: 'MOV-8', caixaId: 3, operacao: 'saida', valor: 30, tipoEntrada: '', forma: 'Dinheiro', detalhes: 'Sacolas e embalagens', comprovante: '', data: '2026-12-21T11:10' },
        { id: 'MOV-9', caixaId: 4, operacao: 'saida', valor: 80, tipoEntrada: '', forma: 'Pix', detalhes: 'Manutenção impressora cupom', comprovante: '', data: '2026-12-22T15:00' },
        { id: 'MOV-10', caixaId: 5, operacao: 'saida', valor: 50, tipoEntrada: '', forma: 'Dinheiro', detalhes: 'Limpeza da loja', comprovante: '', data: '2026-12-23T16:00' }
    ],


    despesas: [
        { id: 'DESP-1', nome: 'Internet Fibra Loja', categoria: 'Fixa', valor: 100, tipoPeriodo: 'Por Mês', dias: 30, valorDiario: 3.33, dataInicio: '2026-12-01', status: 'Pendente' },
        { id: 'DESP-2', nome: 'Energia Elétrica', categoria: 'Fixa', valor: 300, tipoPeriodo: 'Por Mês', dias: 30, valorDiario: 10.00, dataInicio: '2026-12-01', status: 'Pendente' }
    ],
    caixas: [
        { id: 1, responsavelAbertura: 'Carlos Silva', dataAbertura: '2026-12-19T08:00', turno: 'MANHÃ', valorAbertura: 100, obsAbertura: 'Caixa 1 ok', status: 'Fechado', responsavelFechamento: 'Carlos Silva', dataFechamento: '2026-12-19T18:00', vendasDinheiro: 350, vendasPix: 0, vendasCartao: 0, vendasCarne: 1000, totalSemCarne: 350, saidas: 40, descontos: 0, entradas: 150, totalCaixa: 560, totalLucro: 470, proximoCaixa: 150 },
        { id: 2, responsavelAbertura: 'Amanda Costa', dataAbertura: '2026-12-20T08:00', turno: 'MANHÃ', valorAbertura: 150, obsAbertura: 'Troco conferido', status: 'Fechado', responsavelFechamento: 'Amanda Costa', dataFechamento: '2026-12-20T18:00', vendasDinheiro: 0, vendasPix: 750, vendasCartao: 0, vendasCarne: 1500, totalSemCarne: 750, saidas: 65, descontos: 0, entradas: 500, totalCaixa: 1335, totalLucro: 1015, proximoCaixa: 150 },
        { id: 3, responsavelAbertura: 'Carlos Silva', dataAbertura: '2026-12-21T08:00', turno: 'TARDE', valorAbertura: 150, obsAbertura: 'Turno normal', status: 'Fechado', responsavelFechamento: 'Carlos Silva', dataFechamento: '2026-12-21T18:00', vendasDinheiro: 100, vendasPix: 0, vendasCartao: 1200, vendasCarne: 350, totalSemCarne: 1300, saidas: 30, descontos: 0, entradas: 500, totalCaixa: 1920, totalLucro: 900, proximoCaixa: 200 },
        { id: 4, responsavelAbertura: 'Amanda Costa', dataAbertura: '2026-12-22T08:00', turno: 'MANHÃ', valorAbertura: 200, obsAbertura: 'Início semana', status: 'Fechado', responsavelFechamento: 'Amanda Costa', dataFechamento: '2026-12-22T18:00', vendasDinheiro: 300, vendasPix: 150, vendasCartao: 0, vendasCarne: 700, totalSemCarne: 450, saidas: 80, descontos: 0, entradas: 350, totalCaixa: 920, totalLucro: 610, proximoCaixa: 200 },
        { id: 5, responsavelAbertura: 'Carlos Silva', dataAbertura: '2026-12-23T08:00', turno: 'TARDE', valorAbertura: 200, obsAbertura: 'Movimento alto', status: 'Fechado', responsavelFechamento: 'Carlos Silva', dataFechamento: '2026-12-23T18:00', vendasDinheiro: 200, vendasPix: 850, vendasCartao: 0, vendasCarne: 1000, totalSemCarne: 1050, saidas: 50, descontos: 0, entradas: 250, totalCaixa: 1450, totalLucro: 470, proximoCaixa: 200 }
    ],
    caixaAtual: null,
    proximoCaixaValor: 200,
    contadores: {
        cliente: 6,
        produto: 6,
        vendedor: 3,
        venda: 26,
        caixa: 6,
        movimento: 11,
        despesa: 3
    }
};


let db = carregarBanco();

function carregarBanco() {
    const salvo = localStorage.getItem(CHAVE_BANCO);
    if (salvo) {
        try {
            return JSON.parse(salvo);
        } catch (e) {
            return JSON.parse(JSON.stringify(bancoPadrao));
        }
    }
    const inicial = JSON.parse(JSON.stringify(bancoPadrao));
    localStorage.setItem(CHAVE_BANCO, JSON.stringify(inicial));
    return inicial;
}

function salvarBanco() {
    localStorage.setItem(CHAVE_BANCO, JSON.stringify(db));
}

function formatarMoeda(valor) {
    const numero = Number(valor) || 0;
    return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function gerarNovoId(tipo, prefixo) {
    const numero = db.contadores[tipo] || 1;
    db.contadores[tipo] = numero + 1;
    salvarBanco();
    return `${prefixo}-${numero}`;
}

function obterDataHoraAtualISO() {
    const agora = new Date();
    agora.setMinutes(agora.getMinutes() - agora.getTimezoneOffset());
    return agora.toISOString().slice(0, 16);
}

function obterDataHojeISO() {
    const agora = new Date();
    agora.setMinutes(agora.getMinutes() - agora.getTimezoneOffset());
    return agora.toISOString().slice(0, 10);
}

function calcularDiasAtraso(dataVencimentoISO) {
    if (!dataVencimentoISO) return 0;
    const hoje = new Date(obterDataHojeISO() + 'T00:00:00');
    const venc = new Date(dataVencimentoISO + 'T00:00:00');
    const diffMs = hoje - venc;
    const dias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    return dias > 0 ? dias : 0;
}

function calcularJurosParcela(valorOriginal, dataVencimentoISO) {
    const diasAtraso = calcularDiasAtraso(dataVencimentoISO);
    if (diasAtraso <= 0) return 0;
    const juros = Number(valorOriginal) * 0.0033 * diasAtraso;
    return Number(juros.toFixed(2));
}


