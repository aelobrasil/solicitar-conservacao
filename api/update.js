// Este arquivo é o backend (secretária) rodando no Vercel

const fs = require('fs').promises; // Módulo para ler e escrever arquivos
const path = require('path'); // Módulo para lidar com caminhos

// O caminho para o seu banco de dados (clientes.json)
const dbPath = path.resolve(process.cwd(), 'clientes.json');

module.exports = async (req, res) => {
    // 1. O Vercel só aceitará requisições POST para segurança
    if (req.method !== 'POST') {
        res.status(405).send('Método não permitido. Use POST.');
        return;
    }

    try {
        const { id, campo, valor, email, nome, endereco, plano } = req.body;

        if (campo === 'CADASTRO') {
            // Lógica para CADASTRAR NOVO CLIENTE
            const dbContent = await fs.readFile(dbPath, 'utf8');
            const clientes = JSON.parse(dbContent);

            const novoClienteData = {
                id: new Date().getTime().toString(), 
                email: email,
                nome: nome,
                endereco: endereco,
                plano: plano,
                status_pix: "PENDENTE", 
                data_vencimento: "A DEFINIR",
                chamados_mes: 0,
                limite_chamados: plano === 'R$ 25' ? 2 : 99,
                status_servico: "NENHUM"
            };

            clientes.push(novoClienteData);
            await fs.writeFile(dbPath, JSON.stringify(clientes, null, 4), 'utf8');

            return res.status(200).json({ success: true, message: 'Cadastro realizado com sucesso!', cliente: novoClienteData });

        } else if (id && campo && valor) {
            // Lógica para ATUALIZAR STATUS DE CLIENTE EXISTENTE (PIX/ROTA)

            // 2. Lê o banco de dados atual
            const dbContent = await fs.readFile(dbPath, 'utf8');
            let clientes = JSON.parse(dbContent);

            // 3. Encontra o cliente e faz a atualização
            const clienteIndex = clientes.findIndex(c => c.id === id);

            if (clienteIndex === -1) {
                return res.status(404).json({ success: false, message: 'Cliente não encontrado.' });
            }
            
            // Lógica Especial para Campo:
            if (campo === 'status_pix') {
                // Se for PIX, apenas atualiza o status
                clientes[clienteIndex].status_pix = valor;
            } else if (campo === 'status_servico') {
                // Se for serviço, atualiza o status E incrementa a contagem se for "CONCLUIDO"
                clientes[clienteIndex].status_servico = valor;
                
                if (valor === 'CONCLUIDO' && clientes[clienteIndex].status_pix === 'PAGO') {
                    clientes[clienteIndex].chamados_mes += 1; // Incrementa a contagem de serviços usados
                }
            } else {
                // Para qualquer outro campo (para futuras expansões)
                clientes[clienteIndex][campo] = valor;
            }

            // 4. Escreve o banco de dados atualizado
            await fs.writeFile(dbPath, JSON.stringify(clientes, null, 4), 'utf8');

            return res.status(200).json({ success: true, message: 'Dados atualizados com sucesso.', cliente: clientes[clienteIndex] });

        } else {
            res.status(400).json({ success: false, message: 'Dados insuficientes para atualização.' });
        }

    } catch (error) {
        console.error('Erro no Serverless:', error);
        res.status(500).json({ success: false, message: 'Erro interno no servidor Hocc.' });
    }
};