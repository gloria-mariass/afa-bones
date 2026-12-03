(() => {
    const CONFIG = {
        PRODUTOS_JSON_PATH: '/assets/produtos.json',
        INSTA_JSON_PATH: '/assets/post_instagram.json',
        SELECTORS: {
            PRODUTOS_CONTAINER: '#produtos-carousel',
            INSTA_CONTAINER: '#insta-carousel-content',
            INSTA_CLONE_CONTAINER: '#insta-carousel-content-clone',
            BTN_PREV: '#btn-prev',
            BTN_NEXT: '#btn-next'
        },
        AUTOPLAY_INTERVAL: 2000
    };

    const DataService = {
        async fetchJSON(url) {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Erro na requisição: ${response.status}`);
            return response.json();
        }
    };

    // DISPARA O FETCH IMEDIATAMENTE (não espera o DOMContentLoaded)
    const produtosPromise = DataService.fetchJSON(CONFIG.PRODUTOS_JSON_PATH);
    const instaPromise = DataService.fetchJSON(CONFIG.INSTA_JSON_PATH);

    // Adicionado parâmetro isPriority para priorizar as imagens que aparecem primeiro
    const createProductCard = (item, isPriority = false) => {
        const tagDestaque = item.beneficios && item.beneficios.length > 0 ? item.beneficios[0] : 'Exclusivo';
        const imgAttrs = isPriority 
            ? 'fetchpriority="high" decoding="sync"' 
            : 'loading="lazy" decoding="async"';

        return `
        <div class="flex-shrink-0 w-[85%] sm:w-[345px] snap-center bg-pure-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1.5 hover:scale-[1.04] border border-gray-100 overflow-hidden flex flex-col group cursor-pointer">
            <div class="relative w-full h-64 overflow-hidden bg-gray-200">
                <span class="absolute top-3 left-3 bg-red-600 text-white font-extrabold text-xs uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-md z-10">${tagDestaque}</span>
                <img src="${item.imagem}" alt="${item.titulo}" ${imgAttrs} class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
            </div>
            <div class="p-6 flex flex-col flex-grow items-center text-center justify-between">
                <div class="w-full">
                    <h3 class="uppercase text-xl font-bold text-industrial-black mb-1.5">${item.titulo}</h3>
                    <p class="text-xs sm:text-sm text-gray-500 font-medium mb-6">Pedido mínimo: <strong class="text-industrial-black font-bold">${item.quantidade_minima} unidades</strong></p>
                </div>
                <a onclick="if(typeof fbq !== 'undefined') fbq('track', 'Purchase');" href="https://wa.me/5584996819098?text=Quero orçar um pedido de ${item.titulo} (mínimo de ${item.quantidade_minima} peças iguais)" target="_blank" class="flex items-center justify-center gap-2 bg-success-green hover:bg-success-green/90 text-pure-white font-bold py-3 px-10 rounded-xl transition duration-300 btn-shine text-sm sm:text-base shadow-sm hover:shadow">
                    <img src="/svg/whatsapp.svg" alt="WhatsApp" class="w-5 h-5 shrink-0" />
                    <span>SOLICITAR ORÇAMENTO</span>
                </a>
            </div>
        </div>`;
    };

    const createInstaCard = (post) => {
        return `
        <a href="${post.link}" target="_blank" rel="noopener noreferrer" 
           class="group relative w-[70vw] sm:w-[240px] md:w-[280px] aspect-[4/5] shrink-0 mx-2 overflow-hidden rounded-2xl block bg-zinc-800 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2">
            <img src="${post.imagem}" alt="Instagram Post" 
                 class="w-full h-full object-cover transition-all duration-500 group-hover:scale-110 group-hover:grayscale group-hover:brightness-50" 
                 onerror="this.src='https://placehold.co/300x300/e2e8f0/64748b?text=Instagram'" />
            <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <svg class="w-12 h-12 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"></path>
                </svg>
            </div>
        </a>`;
    };

    // 4. Lógica do Carrossel (Scroll Virtual Perfeito sem manipular o DOM)
    const CarouselManager = {
        init(containerId, intervalSpeed, numItemsBase) {
            const container = document.querySelector(containerId);
            if (!container) return;

            const btnPrev = document.querySelector(CONFIG.SELECTORS.BTN_PREV);
            const btnNext = document.querySelector(CONFIG.SELECTORS.BTN_NEXT);

            let autoPlayTimer = null;
            let isJumping = false; // Impede cálculos duplos no teleporte

            // 1. Posiciona o carrossel no BLOCO DO MEIO silenciosamente
            setTimeout(() => {
                const firstCard = container.firstElementChild;
                if (!firstCard) return;
                const gap = parseInt(window.getComputedStyle(container).gap) || 0;
                const cardWidth = firstCard.offsetWidth + gap;
                const setWidth = cardWidth * numItemsBase;
                
                // Rola instantaneamente para o meio
                container.scrollTo({ left: setWidth, behavior: 'auto' });
            }, 50);

            // 2. O Monitor Silencioso (Teleporte invisível)
            container.addEventListener('scroll', () => {
                if (isJumping) return;
                
                const firstCard = container.firstElementChild;
                const gap = parseInt(window.getComputedStyle(container).gap) || 0;
                const cardWidth = firstCard.offsetWidth + gap;
                const setWidth = cardWidth * numItemsBase;

                // Se voltar demais (entrou no Bloco 1) -> Pula pra frente
                if (container.scrollLeft <= cardWidth / 2) {
                    isJumping = true;
                    container.scrollLeft += setWidth;
                    requestAnimationFrame(() => isJumping = false);
                } 
                // Se avançar demais (entrou no Bloco 3) -> Pula pra trás
                else if (container.scrollLeft >= (setWidth * 2) - (cardWidth / 2)) {
                    isJumping = true;
                    container.scrollLeft -= setWidth;
                    requestAnimationFrame(() => isJumping = false);
                }
            }, { passive: true });

            // 3. Função padrão de clicar nos botões (Usa a animação natural do navegador)
            const scroll = (direction) => {
                const firstCard = container.firstElementChild;
                if (!firstCard) return;
                
                const gap = parseInt(window.getComputedStyle(container).gap) || 0;
                const cardWidth = firstCard.offsetWidth + gap;
                
                if (direction === 'next') {
                    container.scrollBy({ left: cardWidth, behavior: 'smooth' });
                } else {
                    container.scrollBy({ left: -cardWidth, behavior: 'smooth' });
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
                    autoPlayTimer = null;
                }
            };

            const resetAutoPlay = () => {
                stopAutoPlay();
                startAutoPlay();
            };

            if (btnNext) btnNext.addEventListener('click', () => { scroll('next'); resetAutoPlay(); });
            if (btnPrev) btnPrev.addEventListener('click', () => { scroll('prev'); resetAutoPlay(); });

            container.addEventListener('mouseenter', stopAutoPlay);
            container.addEventListener('mouseleave', startAutoPlay);
            container.addEventListener('touchstart', stopAutoPlay, { passive: true });
            container.addEventListener('touchend', startAutoPlay, { passive: true });

            startAutoPlay();
        }
    };

    // 5. Renderizador e Inicialização
    document.addEventListener('DOMContentLoaded', async () => {
        // --- PRODUTOS ---
        try {
            const produtos = await produtosPromise; // Já estava baixando em paralelo!
            const pContainer = document.querySelector(CONFIG.SELECTORS.PRODUTOS_CONTAINER);
            if (pContainer && produtos && produtos.length > 0) {
                let baseArray = [...produtos];
                while (baseArray.length < 5) {
                    baseArray = [...baseArray, ...produtos];
                }
                
                const numItemsBase = baseArray.length;
                const fullArray = [...baseArray, ...baseArray, ...baseArray];
                
                // Dá prioridade alta apenas ao bloco do meio (onde o carrossel inicia)
                pContainer.innerHTML = fullArray.map((item, index) => {
                    const isBlocoCentral = index >= numItemsBase && index < (numItemsBase * 2);
                    return createProductCard(item, isBlocoCentral);
                }).join('');
                
                CarouselManager.init(CONFIG.SELECTORS.PRODUTOS_CONTAINER, CONFIG.AUTOPLAY_INTERVAL, numItemsBase);
            }
        } catch (err) { 
            console.error("Erro ao carregar dados dos produtos:", err); 
        }

        // --- INSTAGRAM ---
        try {
            const insta = await instaPromise;
            const iContainer = document.querySelector(CONFIG.SELECTORS.INSTA_CONTAINER);
            const iCloneContainer = document.querySelector(CONFIG.SELECTORS.INSTA_CLONE_CONTAINER);
            
            if (iContainer && insta) {
                const cardsHTML = insta.map(createInstaCard).join('');
                iContainer.innerHTML = cardsHTML;
                if(iCloneContainer) iCloneContainer.innerHTML = cardsHTML;
            }
        } catch (err) { 
            console.error("Erro ao carregar dados do Instagram:", err); 
        }
    });
})();