(() => {
    // 1. Configurações
    const CONFIG = {
        PRODUTOS_JSON_PATH: '/assets/produtos.json',
        INSTA_JSON_PATH: '/assets/post_instagram.json',
        SELECTORS: {
            PRODUTOS_CONTAINER: '#produtos-carousel',
            INSTA_CONTAINER: '#insta-carousel-content',
            BTN_PREV: '#btn-prev',
            BTN_NEXT: '#btn-next',
            INSTA_BTN_PREV: '#insta-btn-prev',
            INSTA_BTN_NEXT: '#insta-btn-next'
        },
        AUTOPLAY_INTERVAL: 2000,
        INSTA_INTERVAL: 2500
    };

    // 2. Serviço de Busca de Dados
    const DataService = {
        async fetchJSON(url) {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Erro na requisição: ${response.status}`);
            return response.json();
        }
    };

    // 3. Templates (UI)
    const createProductCard = (item) => {
        const tagDestaque = item.beneficios && item.beneficios.length > 0 ? item.beneficios[0] : 'Exclusivo';
        return `
        <div class="flex-shrink-0 w-[85%] sm:w-[345px] snap-center bg-pure-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1.5 hover:scale-[1.04] border border-gray-100 overflow-hidden flex flex-col group cursor-pointer">
            <div class="relative w-full h-64 overflow-hidden bg-gray-200">
                <span class="absolute top-3 left-3 bg-red-600 text-white font-extrabold text-xs uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-md z-10">${tagDestaque}</span>
                <img src="${item.imagem}" alt="${item.titulo}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
            </div>
            <div class="p-6 flex flex-col flex-grow items-center text-center justify-between">
                <div class="w-full">
                    <h3 class="uppercase text-xl font-bold text-industrial-black mb-1.5">${item.titulo}</h3>
                    <p class="text-xs sm:text-sm text-gray-500 font-medium mb-6">Pedido mínimo: <strong class="text-industrial-black font-bold">${item.quantidade_minima} unidades</strong></p>
                </div>
                <a href="https://wa.me/5584996819098?text=Quero orçar um pedido de ${item.titulo} (mínimo de ${item.quantidade_minima} peças iguais)" target="_blank" class="flex items-center justify-center gap-2 bg-success-green hover:bg-success-green/90 text-pure-white font-bold py-3 px-10 rounded-xl transition duration-300 btn-shine text-sm sm:text-base shadow-sm hover:shadow">
                    <img src="/svg/whatsapp.svg" alt="WhatsApp" class="w-5 h-5 shrink-0" />
                    <span>SOLICITAR ORÇAMENTO</span>
                </a>
            </div>
        </div>`;
    };

    const createInstaCard = (post) => {
        return `
    <a href="${post.link}" target="_blank" rel="noopener noreferrer" 
       class="w-[70vw] sm:w-[240px] md:w-[280px] mx-2 aspect-[4/5] relative group transition-all duration-500 hover:-translate-y-3 shadow-sm hover:shadow-xl rounded-xl overflow-hidden bg-gray-100 block shrink-0">
        <img src="${post.imagem}" alt="Instagram Post" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" onerror="this.src='https://placehold.co/300x300/e2e8f0/64748b?text=Instagram'" />
    </a>`;
    };

    // 4. Lógica do Carrossel
    const CarouselManager = {
        init(containerId, intervalSpeed, isInsta = false) {
            const container = document.querySelector(containerId);
            if (!container) {
                console.warn(`CarouselManager: Container ${containerId} não encontrado.`);
                return;
            }

            const btnPrev = document.querySelector(isInsta ? CONFIG.SELECTORS.INSTA_BTN_PREV : CONFIG.SELECTORS.BTN_PREV);
            const btnNext = document.querySelector(isInsta ? CONFIG.SELECTORS.INSTA_BTN_NEXT : CONFIG.SELECTORS.BTN_NEXT);

            let autoPlayTimer = null;

            const scroll = (direction) => {
                const firstCard = container.firstElementChild;
                if (!firstCard) return;
                
                const cardWidth = firstCard.offsetWidth + parseInt(window.getComputedStyle(container).gap || 16);
                
                if (direction === 'next') {
                    if (container.scrollLeft + container.clientWidth >= container.scrollWidth - 10) {
                        container.scrollTo({ left: 0, behavior: 'smooth' });
                    } else {
                        container.scrollBy({ left: cardWidth, behavior: 'smooth' });
                    }
                } else {
                    if (container.scrollLeft <= 10) {
                        container.scrollTo({ left: container.scrollWidth, behavior: 'smooth' });
                    } else {
                        container.scrollBy({ left: -cardWidth, behavior: 'smooth' });
                    }
                }
            };

            const startAutoPlay = () => {
                if (!autoPlayTimer) {
                    autoPlayTimer = setInterval(() => scroll('next'), intervalSpeed);
                }
            };

            const stopAutoPlay = () => {
                if (autoPlayTimer) {
                    clearInterval(autoPlayTimer);
                    autoPlayTimer = null; // <- O Segredo estava aqui! Precisamos zerar a variável.
                }
            };

            const resetAutoPlay = () => {
                stopAutoPlay();
                startAutoPlay();
            };

            // Ação dos Botões (Clica, move e reinicia o timer)
            if (btnNext) {
                btnNext.addEventListener('click', () => {
                    scroll('next');
                    resetAutoPlay();
                });
            }
            if (btnPrev) {
                btnPrev.addEventListener('click', () => {
                    scroll('prev');
                    resetAutoPlay();
                });
            }

            // Pausar ao passar o mouse ou tocar na tela (Celular)
            container.addEventListener('mouseenter', stopAutoPlay);
            container.addEventListener('mouseleave', startAutoPlay);
            container.addEventListener('touchstart', stopAutoPlay, { passive: true });
            container.addEventListener('touchend', startAutoPlay, { passive: true });

            // Inicia o carrossel na primeira vez
            startAutoPlay();
        }
    };

    // 5. Renderizador e Inicialização
document.addEventListener('DOMContentLoaded', async () => {
    // Bloco isolado para os PRODUTOS
    try {
        const produtos = await DataService.fetchJSON(CONFIG.PRODUTOS_JSON_PATH);
        const pContainer = document.querySelector(CONFIG.SELECTORS.PRODUTOS_CONTAINER);
        if (pContainer && produtos) {
            pContainer.innerHTML = produtos.concat(produtos).map(createProductCard).join('');
            CarouselManager.init(CONFIG.SELECTORS.PRODUTOS_CONTAINER, CONFIG.AUTOPLAY_INTERVAL, false);
        }
    } catch (err) { 
        console.error("Erro ao carregar dados dos produtos:", err); 
    }

    // Bloco isolado para o INSTAGRAM
    try {
        const insta = await DataService.fetchJSON(CONFIG.INSTA_JSON_PATH);
        const iContainer = document.querySelector(CONFIG.SELECTORS.INSTA_CONTAINER);
        if (iContainer && insta) {
            iContainer.innerHTML = insta.concat(insta).map(createInstaCard).join('');
            CarouselManager.init(CONFIG.SELECTORS.INSTA_CONTAINER, CONFIG.INSTA_INTERVAL, true);
        }
    } catch (err) { 
        console.error("Erro ao carregar dados do Instagram:", err); 
    }
});
})();