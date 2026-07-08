(() => {
    // Configurações
    const CONFIG = {
        PRODUTOS_JSON_PATH: '/assets/produtos.json',
        SELECTORS: {
            PRODUTOS_CONTAINER: '#produtos-carousel',
            BTN_PREV: '#btn-prev',
            BTN_NEXT: '#btn-next'
        },
        AUTOPLAY_INTERVAL: 2000 // 1.5 segundos
    };

    // Criação do HTML do Card de Produto (Com novo design centralizado e tag única)
    const createProductCard = (item) => {
        // Pegamos apenas a primeira tag da lista do JSON para não poluir
        const tagDestaque = item.beneficios && item.beneficios.length > 0 ? item.beneficios[0] : 'Exclusivo';

        return `
        <div class="flex-shrink-0 w-[85%] sm:w-[320px] snap-center bg-pure-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1.5 hover:scale-[1.04] border border-gray-100 overflow-hidden flex flex-col group cursor-pointer">
            
            <div class="relative w-full h-64 overflow-hidden bg-gray-200">
                <span class="absolute top-3 left-3 bg-red-600 text-white font-extrabold text-xs uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-md z-10">
                    ${tagDestaque}
                </span>
                
                <img src="${item.imagem}" alt="${item.titulo}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy">
            </div>

            <div class="p-6 flex flex-col flex-grow items-center text-center justify-between">
                <div class="w-full">
                    <h3 class="uppercase text-xl font-bold text-industrial-black mb-1.5">${item.titulo}</h3>
                    
                    <p class="text-xs sm:text-sm text-gray-500 font-medium mb-6">
                        Pedido mínimo: <strong class="text-industrial-black font-bold">${item.quantidade_minima} unidades</strong>
                    </p>
                </div>
                
                <a href="https://wa.me/55SEUNUMERO?text=Olá, tenho interesse no modelo: ${item.titulo}" 
                   target="_blank" 
                   class="flex items-center justify-center gap-2 bg-success-green hover:bg-success-green/90 text-pure-white font-bold py-3 px-10 rounded-xl transition duration-300 text-sm sm:text-base shadow-sm hover:shadow">
                    <img src="src/svg/whatsapp-social-media-svgrepo-com.svg" alt="WhatsApp" class="w-5 h-5 shrink-0" />
                    <span>COMPRE AGORA</span>
                </a>
            </div>
        </div>
        `;
    };

    // Serviço de Busca de Dados
    const DataService = {
        async fetchJSON(url) {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Erro na requisição: ${response.status}`);
            return response.json();
        }
    };

    // Motor do Carrossel com Controle de Setas Laterais
    const CarouselManager = {
        init(containerId) {
            const container = document.querySelector(containerId);
            const btnPrev = document.querySelector(CONFIG.SELECTORS.BTN_PREV);
            const btnNext = document.querySelector(CONFIG.SELECTORS.BTN_NEXT);

            if (!container) return;

            let autoPlayTimer = null;
            let isHovered = false;

            // Rola para a Direita (Próximo)
            const scrollNext = () => {
                if (isHovered) return;
                const firstCard = container.firstElementChild;
                if (!firstCard) return;

                const cardWidth = firstCard.offsetWidth + parseInt(window.getComputedStyle(container).gap || 24);
                
                // Efeito loop: Volta pro início se chegou no final
                if (container.scrollLeft + container.clientWidth >= container.scrollWidth - 10) {
                    container.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    container.scrollBy({ left: cardWidth, behavior: 'smooth' });
                }
            };

            // Rola para a Esquerda (Anterior)
            const scrollPrev = () => {
                const firstCard = container.firstElementChild;
                if (!firstCard) return;

                const cardWidth = firstCard.offsetWidth + parseInt(window.getComputedStyle(container).gap || 24);
                
                if (container.scrollLeft <= 10) {
                    container.scrollTo({ left: container.scrollWidth, behavior: 'smooth' });
                } else {
                    container.scrollBy({ left: -cardWidth, behavior: 'smooth' });
                }
            };

            const startAutoPlay = () => {
                if (!autoPlayTimer) {
                    autoPlayTimer = setInterval(scrollNext, CONFIG.AUTOPLAY_INTERVAL);
                }
            };

            const stopAutoPlay = () => {
                if (autoPlayTimer) {
                    clearInterval(autoPlayTimer);
                    autoPlayTimer = null;
                }
            };

            // Ação dos Botões Laterais
            if (btnNext) {
                btnNext.addEventListener('click', () => {
                    stopAutoPlay();
                    isHovered = false; // Força a liberação da rolagem
                    const firstCard = container.firstElementChild;
                    const cardWidth = firstCard ? firstCard.offsetWidth + parseInt(window.getComputedStyle(container).gap || 24) : 340;
                    container.scrollBy({ left: cardWidth, behavior: 'smooth' });
                    setTimeout(startAutoPlay, 3000); // Pausa por 3 segundos após clicar na seta e depois retoma
                });
            }

            if (btnPrev) {
                btnPrev.addEventListener('click', () => {
                    stopAutoPlay();
                    scrollPrev();
                    setTimeout(startAutoPlay, 3000);
                });
            }

            // Pausa o carrossel automático ao passar o mouse ou tocar na tela
            container.addEventListener('mouseenter', () => { isHovered = true; stopAutoPlay(); });
            container.addEventListener('mouseleave', () => { isHovered = false; startAutoPlay(); });
            container.addEventListener('touchstart', () => { isHovered = true; stopAutoPlay(); }, { passive: true });
            container.addEventListener('touchend', () => { 
                isHovered = false; 
                setTimeout(startAutoPlay, 2000); 
            }, { passive: true });

            startAutoPlay();
        }
    };

    // Renderizador na Tela
    const UIRenderer = {
        renderProdutos(containerId, data) {
            const container = document.querySelector(containerId);
            if (container) {
                // Duplicamos os dados para rolagem contínua infinita
                const loopData = data.concat(data);
                container.innerHTML = loopData.map(item => createProductCard(item)).join('');
                
                CarouselManager.init(containerId);
            }
        },
        showError(containerId) {
            const container = document.querySelector(containerId);
            if (container) container.innerHTML = `<p class="text-gray-500 text-center w-full py-10">Falha ao carregar os produtos.</p>`;
        }
    };

    // Controlador Principal
    const AppController = {
        async init() {
            try {
                const dataProdutos = await DataService.fetchJSON(CONFIG.PRODUTOS_JSON_PATH);
                UIRenderer.renderProdutos(CONFIG.SELECTORS.PRODUTOS_CONTAINER, dataProdutos);
            } catch (err) {
                console.error("Erro ao carregar produtos:", err);
                UIRenderer.showError(CONFIG.SELECTORS.PRODUTOS_CONTAINER);
            }
        }
    };

    document.addEventListener('DOMContentLoaded', () => AppController.init());

})();