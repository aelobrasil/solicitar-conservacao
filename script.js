// VARIÁVEL GLOBAL PARA ARMAZENAR O CLIENTE ENCONTRADO NA BUSCA
let clienteEncontrado = null;
const whatsappEmpresa = "5514981150675"; // Formato internacional sem caracteres

// ===================================================
// LÓGICA GERAL: BUSCA E VERIFICAÇÃO DE STATUS (index.html)
// ===================================================

async function buscarAssinatura() {
    const emailInput = document.getElementById('email-cliente').value.trim();
    const statusClienteSection = document.getElementById('status-cliente');
    
    // Esconde a área de status para a nova busca
    statusClienteSection.style.display = 'none';

    if (!emailInput) {
        alert('Por favor, insira seu email de cadastro.');
        return;
    }

    try {
        // 1. O SISTEMA LÊ O SEU 'BANCO DE DADOS' (clientes.json)
        const response = await fetch('clientes.json');
        const clientes = await response.json();

        // 2. O SISTEMA PROCURA O CLIENTE PELO EMAIL
        clienteEncontrado = clientes.find(c => c.email.toLowerCase() === emailInput.toLowerCase());

        const dadosClienteDiv = document.getElementById('dados-cliente');
        const btnSolicitar = document.getElementById('btn-solicitar');
        const mensagemSolicitacao = document.getElementById('mensagem-solicitacao');
        const statusChamadoP = document.getElementById('status-chamado');

        if (clienteEncontrado) {
            // Cliente encontrado, mostra a área de status
            statusClienteSection.style.display = 'block';

            // Monta a exibição dos dados do cliente
            dadosClienteDiv.innerHTML = `
                <p><strong>Nome:</strong> ${clienteEncontrado.nome}</p>
                <p><strong>Endereço:</strong> ${clienteEncontrado.endereco}</p>
                <p><strong>Plano:</strong> ${clienteEncontrado.plano} (${clienteEncontrado.chamados_mes}/${clienteEncontrado.limite_chamados} serviços usados)</p>
            `;

            // 3. O SISTEMA VERIFICA AS REGRAS Hocc (STATUS PIX e LIMITE DE CHAMADOS)
            
            let podeSolicitar = false;
            let mensagem = "";
            let classeStatus = "";

            if (clienteEncontrado.status_pix === 'PAGO') {
                classeStatus = 'status-pago';
                
                // Checa o limite de chamados para o plano R$ 25
                if (clienteEncontrado.plano === 'R$ 25' && clienteEncontrado.chamados_mes >= clienteEncontrado.limite_chamados) {
                    // LIMITE ATINGIDO
                    mensagem = 'Limite de serviços (2) atingido neste ciclo. Considere o Plano Livre (R$ 29,90).';
                    classeStatus = 'status-pendente'; 
                    podeSolicitar = false;
                } else {
                    // TUDO OK - PODE SOLICITAR
                    mensagem = `Seu PIX está em dia. Clique abaixo para solicitar sua conservação. CNPJ PIX: 60.676.25/0001-47.`;
                    classeStatus = 'status-pago';
                    podeSolicitar = true;
                }
            } else {
                // PIX PENDENTE - BLOQUEIA
                classeStatus = 'status-pendente';
                mensagem = `Seu PIX está PENDENTE. Regularize seu pagamento para solicitar o serviço. CNPJ PIX: 60.676.25/0001-47.`;
                podeSolicitar = false;
            }
            
            // Exibe o status do PIX e a mensagem de solicitação
            dadosClienteDiv.innerHTML += `
                <p class="mensagem-alerta ${classeStatus}">
                    <strong>Status PIX:</strong> ${clienteEncontrado.status_pix}
                </p>
            `;
            mensagemSolicitacao.textContent = mensagem;
            mensagemSolicitacao.className = `mensagem-alerta ${classeStatus}`;
            btnSolicitar.style.display = podeSolicitar ? 'block' : 'none';

            // 4. MOSTRA O STATUS DE EXECUÇÃO
            statusChamadoP.textContent = `Status Atual: ${clienteEncontrado.status_servico}`;


        } else {
            // Cliente não encontrado
            alert('Assinante não encontrado. Verifique o email ou clique em "Cadastro da Empresa".');
        }

    } catch (error) {
        console.error('Erro ao buscar dados:', error);
        alert('Erro ao carregar dados. Tente novamente mais tarde.');
    }
}


// FUNÇÃO SIMULADA: SOLICITAR SERVIÇO
function solicitarServico() {
    if (clienteEncontrado && clienteEncontrado.status_pix === 'PAGO') {
        
        alert(`Solicitação de conservação enviada para ${clienteEncontrado.endereco}. Você receberá uma mensagem de confirmação no WhatsApp.`);
        
        const statusChamadoP = document.getElementById('status-chamado');
        statusChamadoP.textContent = 'Status Atual: AGUARDANDO (Sua solicitação foi registrada)';

        // Abre o WhatsApp para enviar a mensagem de confirmação
        window.open(`https://wa.me/${whatsappEmpresa}?text=Olá!%20Acabei%20de%20fazer%20uma%20solicitação%20de%20conservação%20para%20o%20email:%20${clienteEncontrado.email}.%20Obrigado!`, '_blank');

        document.getElementById('btn-solicitar').style.display = 'none';
        document.getElementById('mensagem-solicitacao').textContent = 'Sua solicitação foi registrada. Acompanhe o status abaixo.';

        // NOTA Hocc: AQUI ENTRARIA A CHAMADA PARA A API PARA REGISTRAR O CHAMADO ABERTO

    } else {
        alert('A solicitação falhou. Seu pagamento não está em dia ou o limite de serviços foi atingido.');
    }
}


// ===================================================
// LÓGICA DO PAINEL DE GESTÃO (painel.html)
// ===================================================

// Função para carregar a lista de clientes no painel de gestão
async function carregarPainelClientes() {
    const listaClientesDiv = document.getElementById('lista-clientes');
    
    try {
        const response = await fetch('clientes.json');
        const clientes = await response.json();
        
        listaClientesDiv.innerHTML = ''; 

        if (clientes.length === 0) {
            listaClientesDiv.innerHTML = '<p>Nenhum cliente cadastrado ainda.</p>';
            return;
        }

        clientes.forEach(cliente => {
            const pixStatusClass = cliente.status_pix === 'PAGO' ? 'status-pago' : 'status-pendente';
            const statusServico = cliente.status_servico || 'NENHUM'; 

            const limiteInfo = cliente.plano === 'R$ 25' 
                ? `${cliente.chamados_mes}/${cliente.limite_chamados} (Máx. 2)`
                : `LIVRE (${cliente.chamados_mes} usados)`;

            const cardHTML = `
                <div class="cliente-card">
                    <p><strong>${cliente.nome}</strong> (${cliente.email})</p>
                    <p>Endereço: ${cliente.endereco}</p>
                    <p>Plano: ${cliente.plano} | Usos: ${limiteInfo}</p>
                    <p class="mensagem-alerta ${pixStatusClass}">Status PIX: ${cliente.status_pix}</p>
                    <p><strong>Chamado:</strong> ${statusServico}</p>

                    <hr style="margin: 10px 0;">

                    <button class="btn-pix" onclick="mudarStatusPIX('${cliente.id}', '${cliente.status_pix}')">
                        ${cliente.status_pix === 'PENDENTE' ? '✅ MARCAR COMO PAGO' : '❌ MARCAR COMO PENDENTE'}
                    </button>
                    
                    <button onclick="mudarStatusServico('${cliente.id}', 'EM ROTA')">
                        ${statusServico === 'EM ROTA' ? 'JÁ ESTOU EM ROTA' : 'SAIR PARA ROTA'}
                    </button>
                    
                    <button onclick="mudarStatusServico('${cliente.id}', 'CONCLUIDO')">
                        CONCLUÍDO
                    </button>
                </div>
            `;
            listaClientesDiv.innerHTML += cardHTML;
        });

    } catch (error) {
        console.error('Erro ao carregar painel:', error);
        listaClientesDiv.innerHTML = '<p>Erro: Não foi possível carregar a lista de clientes.</p>';
    }
}


// ===================================================
// FUNÇÕES DE ESCRITA NO SERVIDOR (CHAMADA SERVERLESS)
// ===================================================

// 3.1. Função para CADASTRAR NOVOS CLIENTES
async function cadastrarNovoCliente() {
    const nome = document.getElementById('novo-nome').value.trim();
    const email = document.getElementById('novo-email').value.trim();
    const endereco = document.getElementById('novo-endereco').value.trim();
    const plano = document.getElementById('novo-plano').value;

    if (!nome || !email || !endereco) {
        alert('Preencha todos os campos do cadastro.');
        return;
    }

    try {
        const response = await fetch('/api/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                campo: 'CADASTRO',
                email, nome, endereco, plano
            })
        });

        const result = await response.json();

        if (result.success) {
            alert(`✅ Cliente ${nome} cadastrado! Status: PIX PENDENTE. Atualize o pagamento no painel.`);
            // Limpa o formulário e recarrega a lista do painel
            document.getElementById('cadastro-form').reset();
            carregarPainelClientes(); 
        } else {
            alert(`❌ Erro no cadastro: ${result.message}`);
        }

    } catch (error) {
        alert('Erro de conexão ao cadastrar. Tente novamente mais tarde.');
    }
}

// 3.2. Função para MUDAR O STATUS DO PIX
async function mudarStatusPIX(clienteId, statusAtual) {
    const novoStatus = statusAtual === 'PAGO' ? 'PENDENTE' : 'PAGO';
    
    try {
        const response = await fetch('/api/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: clienteId,
                campo: 'status_pix',
                valor: novoStatus
            })
        });

        const result = await response.json();

        if (result.success) {
            alert(`✅ Status PIX do Cliente ${result.cliente.nome} alterado para: ${result.cliente.status_pix}`);
            carregarPainelClientes(); // Recarrega o painel para refletir a mudança
        } else {
            alert(`❌ Erro ao mudar PIX: ${result.message}`);
        }

    } catch (error) {
        alert('Erro de conexão. Verifique o servidor Hocc.');
    }
}

// 3.3. Função para MUDAR O STATUS DO SERVIÇO
async function mudarStatusServico(clienteId, novoStatus) {
    
    try {
        const response = await fetch('/api/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: clienteId,
                campo: 'status_servico',
                valor: novoStatus
            })
        });

        const result = await response.json();

        if (result.success) {
            let mensagem = `✅ Status de Rota do Cliente ${result.cliente.nome} alterado para: ${result.cliente.status_servico}`;
            if (novoStatus === 'CONCLUIDO') {
                mensagem += `. Contagem de serviços agora é: ${result.cliente.chamados_mes}`;
            }
            alert(mensagem);
            carregarPainelClientes(); // Recarrega o painel para refletir a mudança
        } else {
            alert(`❌ Erro ao mudar Status de Rota: ${result.message}`);
        }

    } catch (error) {
        alert('Erro de conexão. Verifique o servidor Hocc.');
    }
}


// Inicia o carregamento do painel apenas se estiver na página 'painel.html'
if (window.location.pathname.includes('painel.html')) {
    carregarPainelClientes();
}