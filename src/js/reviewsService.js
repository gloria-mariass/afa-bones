// 1. SERVIÇO DE DADOS (Busca os dados no window.SiteData)
class GoogleReviewsService {
    constructor(data) { 
        this.data = data || {}; 
    }
    
    async fetchReviews() {
        return Promise.resolve(this.data.reviews || []);
    }
    
    async fetchResumo() {
        return Promise.resolve(this.data.resumoGoogle || null);
    }
}

// 2. FÁBRICA DE TEMPLATES (Cria os elementos com a animação global do seu site)
class ReviewUIFactory {
    static criarCardResumo(resumo, delayMs) {
        const card = document.createElement('div');
        
        // Classes base do visual
        card.className = "bg-white p-8 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center justify-center gap-2 text-center hover:-translate-y-2 transition-transform duration-300";
        
        // Atributos da animação padrão (Alpine.js)
        card.setAttribute(':class', "visible ? 'animate-drop' : 'opacity-0'");
        card.style.animationDelay = `${delayMs}ms`;
        
        const estrelas = '★'.repeat(resumo.nota || 5) + '☆'.repeat(5 - (resumo.nota || 5));
        
        card.innerHTML = `
            <h3 class="text-gray-900 font-extrabold text-2xl tracking-wide mb-1 uppercase">${resumo.status}</h3>
            <div class="text-yellow-400 text-2xl mb-1 tracking-widest">${estrelas}</div>
            <p class="text-gray-500 text-sm mb-3">Com base em <strong class="text-gray-900">${resumo.totalAvaliacoes} avaliações</strong></p>
        `;
        return card;
    }

    static criarCardReview(review, delayMs) {
        const card = document.createElement('div');
        const nota = review.nota || 5; 
        const estrelas = '★'.repeat(nota) + '☆'.repeat(5 - nota);
        
        // Classes base do visual
        card.className = "bg-white p-8 rounded-2xl border border-gray-100 shadow-sm flex flex-col hover:-translate-y-2 transition-transform duration-300 flex-shrink-0 w-[85%] sm:w-[320px] md:w-auto snap-center";
        
        // Atributos da animação padrão (Alpine.js)
        card.setAttribute(':class', "visible ? 'animate-drop' : 'opacity-0'");
        card.style.animationDelay = `${delayMs}ms`;
        
        card.innerHTML = `
            <div class="mb-4">
                <span class="text-yellow-400 text-xl tracking-widest">${estrelas}</span>
            </div>
            <p class="text-gray-700 italic mb-6 flex-1 texto-review"></p>
            <div class="flex items-center gap-3">
                <img src="${review.foto}" alt="" class="w-10 h-10 rounded-full object-cover bg-gray-200" onerror="this.style.display='none'">
                <div>
                    <p class="font-bold text-sm text-gray-900 autor-nome"></p>
                    <p class="text-xs text-gray-500">Google Reviews</p>
                </div>
            </div>
        `;

        card.querySelector('.autor-nome').textContent = review.autor;
        card.querySelector('.texto-review').textContent = `"${review.texto}"`;

        return card;
    }
}

// 3. CONTROLADOR (Apenas coordena a criação e injeta na tela)
class ReviewController {
    constructor(containerId, service, uiFactory) {
        this.container = document.getElementById(containerId);
        this.service = service;
        this.uiFactory = uiFactory;
    }

    async render() {
        if (!this.container) return;
        
        const [reviews, resumo] = await Promise.all([
            this.service.fetchReviews(),
            this.service.fetchResumo()
        ]);
        
        const fragment = document.createDocumentFragment();
        
        // O delay inicial será 150ms a mais que o título da seção
        let delayAtual = 300; 

        if (resumo) {
            const cardResumo = this.uiFactory.criarCardResumo(resumo, delayAtual);
            fragment.appendChild(cardResumo);
            delayAtual += 150; // Adiciona +150ms pro próximo card
        }

        reviews.forEach((review) => {
            const cardReview = this.uiFactory.criarCardReview(review, delayAtual);
            fragment.appendChild(cardReview);
            delayAtual += 150;
        });

        this.container.appendChild(fragment);
    }
}

// INICIALIZAÇÃO
document.addEventListener("DOMContentLoaded", () => {
    const dataService = new GoogleReviewsService(window.SiteData);
    
    // Controlador não precisa mais saber da animação, só dos dados e da UI
    const reviewApp = new ReviewController("reviews-container", dataService, ReviewUIFactory);
    
    reviewApp.render();
});