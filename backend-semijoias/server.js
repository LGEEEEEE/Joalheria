// server.js
const express = require('express');
const cors = require('cors');
const mercadopago = require('mercadopago');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Rota de teste
app.get('/', (req, res) => {
    res.send('Servidor do backend de semi joias está rodando!');
});

// --- CONFIGURAÇÃO MERCADO PAGO ---
const client = new mercadopago.MercadoPagoConfig({
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN,
    options: { timeout: 5000 }
});

const preference = new mercadopago.Preference(client);

// Rota para criar a preferência de pagamento
app.post('/api/criar-pagamento', async (req, res) => {
    try {
        const { produtos, infoCliente } = req.body;

        const itens = produtos.map(item => ({
            title: item.nome,
            unit_price: Number(item.preco),
            quantity: Number(item.quantidade),
        }));

        const body = {
            items: itens,
            payer: {
                name: infoCliente.nome,
                surname: infoCliente.sobrenome,
                email: infoCliente.email,
            },
            back_urls: {
                success: 'http://127.0.0.1:5500/sucesso.html',
                failure: 'http://127.0.0.1:5500/falha.html',
                pending: 'http://127.0.0.1:5500/pendente.html'
            },
            // A propriedade auto_return foi removida para resolver o erro
        };

        const resposta = await preference.create({ body });

        res.status(200).json({ id: resposta.id || resposta.response.id });

    } catch (error) {
        // Tratamento de erro mais específico do Mercado Pago
        if (error.status && error.message) {
            console.error('Erro na API do Mercado Pago:', error);
            return res.status(error.status).json({
                error: error.message,
                cause: error.cause,
            });
        }
        
        console.error('Erro ao criar a preferência de pagamento:', error);
        res.status(500).json({ error: 'Erro ao processar o pagamento.' });
    }
});

// --- NOVO CÓDIGO ---
// Endpoint para receber notificações do Mercado Pago
app.post("/webhook", async (req, res) => {
    try {
        const { type, "data.id": id } = req.body;

        if (type === "payment") {
            console.log(`Notificação de pagamento recebida! ID do pagamento: ${id}`);
            // Aqui você pode adicionar a lógica para consultar o status do pagamento
            // e atualizar o seu pedido no banco de dados.
            // Exemplo:
            // const payment = await mercadopago.payments.get({ id });
            // console.log("Status do pagamento:", payment.status);
            // Salvar status em um banco de dados
        }

        res.status(200).send("OK");
    } catch (error) {
        console.error("Erro ao processar webhook:", error);
        res.status(500).send("Erro");
    }
});
// --- FIM DO NOVO CÓDIGO ---

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});