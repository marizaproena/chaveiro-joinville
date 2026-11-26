// Formulário, API ViaCEP e armazenamento local.
// const Seleciona no HTML
const form = document.querySelector('#formulario');
const cep = document.querySelector('#cep');
const endereco = document.querySelector('#endereco');
const mensagem = document.querySelector('#mensagem');
const servico = document.querySelector('#servico');

// localStorage Recupera o último serviço selecionado do usuario
servico.value = localStorage.getItem('ultimoServico') || '';
servico.addEventListener('change', () => localStorage.setItem('ultimoServico', servico.value));

cep.addEventListener('input', () => { endereco.value = ''; mensagem.textContent = ''; });

// Consulta a API
document.querySelector('#buscar').addEventListener('click', async () => {
  const cepDigitado = cep.value;
  endereco.value = '';
  if (!/^[0-9]{5}-?[0-9]{3}$/.test(cepDigitado)) {
    mensagem.textContent = 'Digite um CEP no formato 00000000 ou 00000-000.';
    return;
  }
  const numero = cepDigitado.replace('-', '');
  mensagem.textContent = 'Buscando...';
  // try/catch: qualquer erro lançado abaixo cai no catch e é mostrado ao usuário
  try {
    // fetch() faz a requisição à API; "await" espera a resposta chegar
    const resposta = await fetch(`https://viacep.com.br/ws/${numero}/json/`);
    // resposta.ok é falso quando o servidor devolve um erro HTTP
    if (!resposta.ok) throw new Error('Falha na consulta.');
    const dados = await resposta.json(); // Objeto recebido da API.
    // Quando o CEP não existe, a ViaCEP responde com { erro: true }
    if (dados.erro) throw new Error('CEP não encontrado.');
    // Ignora a resposta se o usuário já digitou outro CEP durante a busca
    if (cep.value !== cepDigitado) return;
    const partes = [dados.logradouro, dados.bairro, dados.localidade, dados.uf]; // Array.
    // filter(Boolean) descarta partes vazias; join junta as demais separadas por vírgula
    endereco.value = partes.filter(Boolean).join(', ');
    mensagem.textContent = 'Endereço encontrado!';
  } catch (erro) {
    if (cep.value !== cepDigitado) return;
    mensagem.textContent = erro.message;
  }
});
// Valida e prepara a mensagem para o WhatsApp.
form.addEventListener('submit', (evento) => {
  // Impede o envio padrão do formulário (recarregar a página)
  evento.preventDefault();
  const nome = document.querySelector('#nome').value.trim();
  // Validação: exige nome, serviço escolhido e endereço já consultado
  if (nome.length < 2 || !servico.value || !endereco.value) {
    mensagem.textContent = 'Preencha nome, serviço e consulte o CEP.';
    return;
  }
  const pedido = { nome, servico: servico.value, endereco: endereco.value }; // Objeto.
  // Monta o texto da mensagem usando template string (crase e ${})
  const texto = `Olá! Sou ${pedido.nome}. Preciso de ${pedido.servico}. Endereço: ${pedido.endereco}.`;
  // encodeURIComponent deixa o texto seguro para URL; wa.me abre o WhatsApp com a mensagem pronta (55 = Brasil, 41 = DDD)
  window.location.href = `https://wa.me/5541920077230?text=${encodeURIComponent(texto)}`;
});
