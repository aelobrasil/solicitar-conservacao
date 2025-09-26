// VARIÁVEL GLOBAL PARA ARMAZENAR O CLIENTE ENCONTRADO
let clienteEncontrado = null;

// FUNÇÃO PRINCIPAL: BUSCAR ASSINATURA E VERIFICAR STATUS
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
        // No Vercel, o fetch funciona como leitura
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

            // Mostra os dados do cliente
            dadosClienteDiv.innerHTML = `
                <p><strong>Nome:</strong> ${clienteEncontrado.nome}</p>
                <p><strong>Endereço:</strong> ${clienteEncontrado.endereco}</p>
                <p><strong>Plano:</strong> ${clienteEncontrado.plano} (${clienteEncontrado.chamados_mes}/${clienteEncontrado.limite_chamados} serviços usados)</p>
                <p class="mensagem-alerta status-${clienteEncontrado.status_pix.toLowerCase()}">
                    <strong>Status PIX:</strong> ${clienteEncontrado.status_pix}
                </p>
            `;

            // 3. O SISTEMA VERIFICA AS REGRAS Hocc (STATUS PIX e LIMITE DE CHAMADOS)

            if (clienteEncontrado.status_pix === 'PAGO') {
                // Checa o limite de chamados para o plano R$ 25
                if (clienteEncontrado.plano === 'R$ 25' && clienteEncontrado.chamados_mes >= clienteEncontrado.limite_chamados) {
                    // LIMITE ATINGIDO
                    mensagemSolicitacao.textContent = 'Limite de serviços (2) atingido neste ciclo. Considere o Plano Livre (R$ 29,90).';
                    mensagemSolicitacao.className = 'mensagem-alerta status-pendente';
                    btnSolicitar.style.display = 'none';
                } else {
                    // TUDO OK - PODE SOLICITAR
                    mensagemSolicitacao.textContent = 'Seu PIX está em dia. Clique abaixo para solicitar sua conservação.';
                    mensagemSolicitacao.className = 'mensagem-alerta status-pago';
                    btnSolicitar.style.display = 'block';
                }
            } else {
                // PIX PENDENTE - BLOQUEIA
                mensagemSolicitacao.textContent = 'Seu PIX está PENDENTE. Regularize seu pagamento para solicitar o serviço.';
                mensagemSolicitacao.className = 'mensagem-alerta status-pendente';
                btnSolicitar.style.display = 'none';
            }
            
            // 4. MOSTRA O STATUS DE EXECUÇÃO
            statusChamadoP.textContent = `Status Atual: ${clienteEncontrado.status_servico}`;


        } else {
            alert('Assinante não encontrado. Verifique o email ou faça um novo cadastro.');
        }

    } catch (error) {
        console.error('Erro ao buscar dados:', error);
        alert('Erro ao carregar dados. Tente novamente mais tarde.');
    }
}


// FUNÇÃO SIMULADA: SOLICITAR SERVIÇO (APENAS UM TESTE DE LÓGICA POR ENQUANTO)
// NO PROJETO REAL, ESTA FUNÇÃO IRÁ SALVAR UM NOVO CHAMADO EM 'chamados_abertos.json'
function solicitarServico() {
    if (clienteEncontrado && clienteEncontrado.status_pix === 'PAGO') {
        // Lógica Hocc de Solicitação
        alert(`Solicitação de conservação enviada para ${clienteEncontrado.endereco}. Você receberá uma mensagem de confirmação no WhatsApp.`);
        
        // Simula a mudança de status do serviço para o cliente
        const statusChamadoP = document.getElementById('status-chamado');
        statusChamadoP.textContent = 'Status Atual: AGUARDANDO (Sua solicitação foi registrada)';

        // Esconde o botão após a solicitação para evitar duplicidade
        document.getElementById('btn-solicitar').style.display = 'none';
        document.getElementById('mensagem-solicitacao').textContent = 'Sua solicitação foi registrada. Acompanhe o status abaixo.';

        // **************** NOTA Hocc ****************
        // Aqui no Vercel (sem servidor), não podemos SALVAR no JSON.
        // Precisamos de uma "função serverless" para isso.
        // Por enquanto, esta função apenas SIMULA o sucesso.
        // *******************************************
    }
}