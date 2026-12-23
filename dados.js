const CHAVE_DB = "horlando_celulares_db_v1";

const dadosIniciais = {
  produtos: [
    {
      id: 1,
      nome: "iPhone 13 128GB",
      categoria: "Celulares",
      custo: 3100,
      preco: 3890,
      estoque: 4,
      foto: "https://unsplash.com"
    },
    {
      id: 2,
      nome: "Carregador Turbo USB-C 20W",
      categoria: "Acessórios",
      custo: 35,
      preco: 89.90,
      estoque: 2,
      foto: "https://unsplash.com"
    },
    {
      id: 3,
      nome: "Película 3D Privacidade",
      categoria: "Acessórios",
      custo: 8,
      preco: 35.00,
      estoque: 15,
      foto: "https://unsplash.com"
    }
  ],
  clientes: [
    {
      id: 1,
      nome: "Cliente Balcão",
      telefone: "(00) 00000-0000",
      cpf: "000.000.000-00",
      foto: "https://flaticon.com"
    }
  ],
  vendas: [],
  carnes: [],
  ordensServico: []
};

function carregarBanco() {
  const salvo = localStorage.getItem(CHAVE_DB);
  if (!salvo) {
    salvarBanco(dadosIniciais);
    return JSON.parse(JSON.stringify(dadosIniciais));
  }
  return JSON.parse(salvo);
}

function salvarBanco(db) {
  localStorage.setItem(CHAVE_DB, JSON.stringify(db));
}
