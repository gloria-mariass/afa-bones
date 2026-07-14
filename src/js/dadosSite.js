window.SiteData = Object.freeze({
    // Contatos e Redes Sociais
    whatsappLinkVinculo: "https://wa.me/558386881429?text=Ol%C3%A1%2C%20vim%20do%20site%20da%20AFA%20Bon%C3%A9s%20e%20tenho%20interesse%20em%20fazer%20o%20site%20da%20minha%20empresa%20para%20divulgar%20meu%20neg%C3%B3cio%20e%20vender%20mais%20na%20internet.",
    mensagemCliente: "Olá! Vim pelo site da AFA Bonés e gostaria de um orçamento para bonés personalizados.",
    numeroCliente: "5584996819098",
    email: "afabones01@gmail.com",
    instagramLink: "https://www.instagram.com/afa.bones/",
    instagramArroba: "@afa.bones",
    
    // Empresa
    nomeEmpresa: "AFA Bonés",
    cnpj: "34.839.079/0001-60",
    enderecoEmpresa: "Rua Ananias Monteiro Mariz, 627 - Serra Negra do Norte - RN, 59318-000",
    linkRotaMaps: "https://maps.app.goo.gl/szmZjpkVsZ2NyNiJ9",

    // FAQ e Avaliações
    faq: [
        {
            pergunta: "Qual a quantidade mínima para pedidos?",
            resposta: "Trabalhamos com um lote mínimo de 30 unidades por modelo e cor. Isso nos permite garantir o alto padrão de maquinário e o acabamento premium que a sua marca merece."
        },
        {
            pergunta: "Eu não tenho a arte final pronta, vocês ajudam?",
            resposta: "Com certeza! Nossa equipe de design auxilia na vetorização do seu logotipo e cria um layout virtual (mockup) para você aprovar todos os detalhes antes da produção iniciar."
        },
        {
            pergunta: "Qual é o prazo de produção e entrega?",
            resposta: "Nosso prazo de produção é de 15 a 20 dias úteis após a aprovação do layout. Como temos confecção própria, otimizamos o processo ao máximo para despachar seu pedido com rapidez para todo o Brasil."
        }
    ],

    reviews: [
        {
            autor: "Thiago M.",
            foto: "https://randomuser.me/api/portraits/men/10.jpg",
            nota: 5,
            texto: "Muito top! Os bonés ficaram perfeitos pra nossa marca. Atendimento show de bola pelo zap."
        },
        {
            autor: "Camila R.",
            foto: "https://randomuser.me/api/portraits/women/51.jpg",
            nota: 5,
            texto: "Qualidade braba demais! Chegou antes do prazo e a galera do evento curtiu muito. Recomendo super."
        },
        {
            autor: "Bruno F.",
            foto: "https://randomuser.me/api/portraits/men/37.jpg",
            nota: 5,
            texto: "Material muito bom, bordado ficou bem nítido. Peguei 100 peças e veio tudo certinho, sem defeito."
        },
        {
            autor: "Juliana A.",
            foto: "https://randomuser.me/api/portraits/women/67.jpg",
            nota: 5,
            texto: "Fiz os bonés da minha empresa com eles e não me arrependo. O pessoal foi super paciente pra fechar o layout."
        },
        {
            autor: "Rafael V.",
            foto: "https://randomuser.me/api/portraits/men/22.jpg",
            nota: 5,
            texto: "Padrão altíssimo! O custo-benefício compensa demais, material não amassa e veste bem."
        }
    ],

    resumoGoogle: {
        status: "EXCELENTE",
        nota: 5,
        totalAvaliacoes: 127
    },

    // --- PROPRIEDADES COMPUTADAS (Getters) ---
    get emailLink() {
        return `mailto:${this.email}`;
    },
    get whatsappLink() {
        return `https://wa.me/${this.numeroCliente}?text=${encodeURIComponent(this.mensagemCliente)}`;
    },
    get whatsappNumero() {
        const cleanNumber = this.numeroCliente.replace(/\D/g, '');
        return `(${cleanNumber.slice(2, 4)}) ${cleanNumber.slice(4, 9)}-${cleanNumber.slice(9)}`;
    }
});