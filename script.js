// Inicializa o SDK do Mercado Pago no front
// Use a sua chave pública (public key) do Mercado Pago
const mp = new MercadoPago("TEST-b8b83d8c-f5ec-451d-92ff-a0dc25fb7191", {
    locale: "pt-BR",
});

// Função para finalizar pedido
async function finalizarPedido(event) {
    event.preventDefault(); // 🚀 evita que o form recarregue a página
    try {
        const nome = document.querySelector("#nome").value;
        const sobrenome = document.querySelector("#sobrenome").value;
        const email = document.querySelector("#email").value;

        // Produtos simulados (poderia vir do carrinho)
        const produtos = [
            { nome: "Pulseira de Prata", preco: 120, quantidade: 1 }
        ];

        const infoCliente = {
            nome: nome,
            sobrenome: sobrenome,
            email: email
        };

        // Chamada ao backend
        const response = await fetch("http://localhost:3000/api/criar-pagamento", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ produtos, infoCliente })
        });

        if (!response.ok) {
            throw new Error("Erro ao criar pagamento no servidor");
        }

        const data = await response.json();
        console.log("Preferência criada:", data);

        if (!data.id) {
            throw new Error("Nenhum ID de preferência retornado.");
        }

        // Cria o checkout do Mercado Pago
        mp.checkout({
            preference: { id: data.id },
            autoOpen: true, // Abre automaticamente o checkout
        });

    } catch (error) {
        console.error("Erro:", error);
        alert("Não foi possível iniciar o pagamento. Tente novamente.");
    }
}

// 🚀 Captura o submit do formulário
document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#form-compra");
    if (form) {
        form.addEventListener("submit", finalizarPedido);
    }
});