// 1. SERVIÇO DE DADOS
class SocialProofService {
    constructor(jsonUrl) { this.jsonUrl = jsonUrl; }
    async fetchMedia() {
        try {
            const resposta = await fetch(this.jsonUrl);
            const dados = await resposta.json();
            return dados.depoimentos || [];
        } catch (erro) {
            console.error("Erro ao carregar o JSON:", erro);
            return [];
        }
    }
}

// 2. CONTROLADOR DO CARROSSEL FÍSICO
class InlineStoriesController {
    constructor(service) {
        this.service = service;
        this.items = [];
        this.virtualSets = 7; // Reduzido de 15 para 7 (Economiza 50% de RAM de cara)
        this.absoluteIndex = 0; 
        
        this.timer = null;
        this.currentVideo = null;
        this.isVideoFirstClick = true;
        
        // Elementos DOM
        this.trackContainer = document.getElementById('story-track');
        this.bubblesContainer = document.getElementById('stories-bubbles');
    }

    async init() {
        this.items = await this.service.fetchMedia();
        if (this.items.length === 0) return;
        
        this.absoluteIndex = Math.floor(this.virtualSets / 2) * this.items.length;
        
        this.renderTrack();
        this.renderBubbles();
        
        setTimeout(() => this.playCurrentStory(false), 100);
    }

    getPlaceholderHTML(item) {
        if (item.tipo === 'video' && !item.thumb) {
            return `
                <div class="absolute inset-0 bg-black flex items-center justify-center">
                    <video src="${item.src}#t=0.1" class="w-full h-full object-cover opacity-70 pointer-events-none" muted playsinline preload="metadata"></video>
                </div>
            `;
        }
        const imgSrc = item.thumb ? item.thumb : item.src;
        // loading="lazy" adicionado para não travar o carregamento da página
        return `
            <div class="absolute inset-0 z-0 bg-black">
                <img src="${imgSrc}" loading="lazy" class="w-full h-full object-cover blur-xl opacity-40 scale-125">
            </div>
            <img src="${imgSrc}" loading="lazy" class="w-full h-full object-contain relative z-10 pointer-events-none">
        `;
    }

    renderTrack() {
        this.trackContainer.innerHTML = '';
        
        const startSpacer = document.createElement('div');
        startSpacer.className = "shrink-0 w-[calc(50vw-120px)] md:w-[calc(50vw-160px)] pointer-events-none opacity-0";
        this.trackContainer.appendChild(startSpacer);

        let absIndexCount = 0;
        for (let set = 0; set < this.virtualSets; set++) {
            this.items.forEach((item) => {
                const card = document.createElement('div');
                
                card.className = "story-card shrink-0 w-[240px] md:w-[320px] aspect-[9/16] bg-black rounded-[2.5rem] border-[6px] border-gray-900 shadow-xl overflow-hidden transition-all duration-500 scale-90 opacity-0 pointer-events-none hover:opacity-95 cursor-pointer flex flex-col relative select-none";
                card.dataset.absIndex = absIndexCount;
                card.dataset.loaded = "false"; // Controle de Memória

                // O content-area agora começa VAZIO para não explodir o carregamento
                card.innerHTML = `
                    <div class="progress-container absolute top-0 left-0 w-full h-1.5 bg-gray-600/50 z-50 flex opacity-0 transition-opacity duration-300">
                        <div class="progress-bar h-full bg-success-green w-0 transition-none"></div>
                    </div>
                    
                    <div class="unmute-overlay absolute inset-0 z-40 hidden flex-col items-center justify-center bg-black/20 pointer-events-none">
                        <div class="flex flex-col items-center justify-center bg-black/70 text-white p-4 rounded-full backdrop-blur-md shadow-lg">
                            <svg class="w-8 h-8 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
                            <span class="text-xs font-bold uppercase tracking-wider">Ouvir</span>
                        </div>
                    </div>
                    
                    <div class="pause-overlay absolute inset-0 z-40 hidden flex-col items-center justify-center bg-black/40 pointer-events-none">
                        <div class="bg-black/70 text-white p-5 rounded-full backdrop-blur-md shadow-lg"><svg class="w-10 h-10 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></div>
                    </div>
                    
                    <div class="content-area w-full h-full flex items-center justify-center bg-black relative z-30 overflow-hidden pointer-events-none">
                        <!-- Será injetado apenas quando chegar perto do centro -->
                    </div>
                `;
                
                card.addEventListener('click', (e) => this.handleCardClick(e, card, parseInt(card.dataset.absIndex)));
                
                this.trackContainer.appendChild(card);
                absIndexCount++;
            });
        }
        
        const endSpacer = document.createElement('div');
        endSpacer.className = "shrink-0 w-[calc(50vw-120px)] md:w-[calc(50vw-160px)] pointer-events-none opacity-0";
        this.trackContainer.appendChild(endSpacer);
    }

    renderBubbles() {
        this.bubblesContainer.innerHTML = '';
        let absIndexCount = 0;
        for (let set = 0; set < this.virtualSets; set++) {
            this.items.forEach((item) => {
                const bubble = document.createElement('div');
                bubble.className = "bubble-item w-16 h-16 md:w-20 md:h-20 shrink-0 rounded-full p-1 cursor-pointer transition-all duration-300 shadow-sm transform scale-100 bg-gray-300 opacity-50 relative z-10";
                bubble.dataset.absIndex = absIndexCount;

                // OTIMIZAÇÃO: Remove vídeos tentando carregar nas bolinhas! Usa Ícone se não tiver thumb.
                if (item.tipo === 'video' && !item.thumb) {
                    bubble.innerHTML = `
                        <div class="w-full h-full rounded-full bg-gray-800 flex items-center justify-center border-2 border-white">
                            <svg class="w-6 h-6 text-white ml-1 opacity-80" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                        </div>
                    `;
                } else {
                    const imgSrc = item.thumb ? item.thumb : item.src;
                    bubble.innerHTML = `
                        <div class="w-full h-full rounded-full overflow-hidden bg-white border-2 border-white">
                            <img src="${imgSrc}" loading="lazy" class="w-full h-full object-cover">
                        </div>
                    `;
                }

                bubble.addEventListener('click', () => { this.absoluteIndex = parseInt(bubble.dataset.absIndex); this.playCurrentStory(); });
                this.bubblesContainer.appendChild(bubble);
                absIndexCount++;
            });
        }
    }

    updateVisuals(useSmoothScroll = true) {
        const cards = this.trackContainer.querySelectorAll('.story-card');
        
        cards.forEach(card => {
            const cardIndex = parseInt(card.dataset.absIndex);
            const distanciaDoCentro = Math.abs(cardIndex - this.absoluteIndex);
            const item = this.items[cardIndex % this.items.length];

            // 1. OTIMIZAÇÃO EXTREMA: Só carrega a imagem/vídeo se o celular estiver visível
            if (distanciaDoCentro <= 1) {
                // Se está perto e não foi carregado, carrega!
                if (card.dataset.loaded === "false") {
                    card.querySelector('.content-area').innerHTML = this.getPlaceholderHTML(item);
                    card.dataset.loaded = "true";
                }
            } else if (distanciaDoCentro > 2) {
                // Se foi pra longe, joga fora o HTML para liberar Memória RAM!
                if (card.dataset.loaded === "true") {
                    card.querySelector('.content-area').innerHTML = ''; 
                    card.dataset.loaded = "false";
                }
            }

            // 2. CONTROLE VISUAL CSS
            card.classList.remove(
                'scale-100', 'scale-90', 
                'opacity-100', 'opacity-40', 'opacity-0', 'md:opacity-40', 
                'shadow-2xl', 
                'pointer-events-none', 'md:pointer-events-auto'
            );

            if (distanciaDoCentro === 0) {
                card.classList.add('scale-100', 'opacity-100', 'shadow-2xl');
                const containerCentro = this.trackContainer.clientWidth / 2;
                const cardCentro = card.offsetLeft + (card.clientWidth / 2);
                this.trackContainer.scrollTo({ left: cardCentro - containerCentro, behavior: useSmoothScroll ? 'smooth' : 'auto' });
                
            } else if (distanciaDoCentro === 1) {
                card.classList.add('scale-90', 'opacity-0', 'md:opacity-40', 'pointer-events-none', 'md:pointer-events-auto');
            } else {
                card.classList.add('scale-90', 'opacity-0', 'pointer-events-none');
            }
        });

        // Atualiza as Bolhas
        const bubbles = this.bubblesContainer.querySelectorAll('.bubble-item');
        bubbles.forEach(bubble => {
            if (parseInt(bubble.dataset.absIndex) === this.absoluteIndex) {
                bubble.classList.add('bg-gradient-to-tr', 'from-success-green', 'to-green-400', 'scale-110', 'opacity-100');
                bubble.classList.remove('bg-gray-300', 'opacity-50', 'scale-100');
                
                const bCentro = this.bubblesContainer.clientWidth / 2;
                const bolhaCentro = bubble.offsetLeft + (bubble.clientWidth / 2);
                this.bubblesContainer.scrollTo({ left: bolhaCentro - bCentro, behavior: useSmoothScroll ? 'smooth' : 'auto' });
            } else {
                bubble.classList.add('bg-gray-300', 'opacity-50', 'scale-100');
                bubble.classList.remove('bg-gradient-to-tr', 'from-success-green', 'to-green-400', 'scale-110', 'opacity-100');
            }
        });
    }

    checkBounds() {
        const minBounds = this.items.length * 2;
        const maxBounds = this.items.length * (this.virtualSets - 3);
        if (this.absoluteIndex < minBounds || this.absoluteIndex > maxBounds) {
            const logicalIndex = this.absoluteIndex % this.items.length;
            this.absoluteIndex = (Math.floor(this.virtualSets / 2) * this.items.length) + logicalIndex;
            this.updateVisuals(false); 
        }
    }

    playCurrentStory(smooth = true) {
        this.clearTimer();
        this.currentVideo = null;
        
        const allCards = this.trackContainer.querySelectorAll('.story-card');
        allCards.forEach(c => {
            const prog = c.querySelector('.progress-bar');
            if (prog) { prog.style.transition = 'none'; prog.style.width = '0%'; }
            c.querySelector('.unmute-overlay').classList.replace('flex', 'hidden');
            c.querySelector('.pause-overlay').classList.replace('flex', 'hidden');
            c.querySelector('.progress-container').classList.add('opacity-0');
            
            if (c.dataset.isPlaying === "true") {
                const item = this.items[parseInt(c.dataset.absIndex) % this.items.length];
                c.querySelector('.content-area').innerHTML = this.getPlaceholderHTML(item);
                c.dataset.isPlaying = "false";
                // Marcamos que ele continua carregado, pois o placeholder acabou de ser injetado
                c.dataset.loaded = "true";
            }
        });

        this.updateVisuals(smooth);

        const activeCard = Array.from(allCards).find(c => parseInt(c.dataset.absIndex) === this.absoluteIndex);
        if (!activeCard) return;

        activeCard.dataset.isPlaying = "true";
        activeCard.querySelector('.progress-container').classList.remove('opacity-0');
        
        const contentArea = activeCard.querySelector('.content-area');
        const progressBar = activeCard.querySelector('.progress-bar');
        const item = this.items[this.absoluteIndex % this.items.length];

        if (item.tipo === 'video') {
            contentArea.innerHTML = `<video src="${item.src}" class="w-full h-full object-cover relative z-10 pointer-events-none" playsinline autoplay muted></video>`;
            const video = contentArea.querySelector('video');
            this.currentVideo = video;
            this.isVideoFirstClick = true; 

            activeCard.querySelector('.unmute-overlay').classList.replace('hidden', 'flex');

            video.addEventListener('timeupdate', () => {
                const percent = (video.currentTime / video.duration) * 100;
                progressBar.style.width = `${percent}%`;
            });
            video.addEventListener('ended', () => this.nextStory());
            video.addEventListener('error', () => { this.timer = setTimeout(() => this.nextStory(), 3000); });
        } else {
            const tempoExibicao = 6000;
            setTimeout(() => {
                progressBar.style.transition = `width ${tempoExibicao}ms linear`;
                progressBar.style.width = '100%';
            }, 50);
            this.timer = setTimeout(() => this.nextStory(), tempoExibicao);
        }
    }

    nextStory() {
        this.absoluteIndex++;
        this.checkBounds();
        this.playCurrentStory();
    }

    prevStory() {
        this.absoluteIndex--;
        this.checkBounds();
        this.playCurrentStory();
    }

    handleCardClick(e, card, index) {
        if (index !== this.absoluteIndex) {
            this.absoluteIndex = index;
            this.checkBounds();
            this.playCurrentStory();
            return;
        }

        const rect = card.getBoundingClientRect();
        const xClicado = e.clientX - rect.left;
        
        if (xClicado < rect.width * 0.25) {
            this.prevStory(); 
        } else if (xClicado > rect.width * 0.75) {
            this.nextStory(); 
        } else {
            if (!this.currentVideo) return;

            if (this.isVideoFirstClick) {
                this.currentVideo.muted = false;
                this.currentVideo.currentTime = 0;
                this.currentVideo.play();
                
                this.isVideoFirstClick = false;
                card.querySelector('.unmute-overlay').classList.replace('flex', 'hidden');
            } else {
                if (this.currentVideo.paused) {
                    this.currentVideo.play();
                    card.querySelector('.pause-overlay').classList.replace('flex', 'hidden');
                } else {
                    this.currentVideo.pause();
                    card.querySelector('.pause-overlay').classList.replace('hidden', 'flex');
                }
            }
        }
    }

    clearTimer() {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}

// 3. INICIALIZAÇÃO
document.addEventListener("DOMContentLoaded", () => {
    const caminhoDoArquivo = "/assets/depoimentos.json"; 
    const dataService = new SocialProofService(caminhoDoArquivo);
    const appStories = new InlineStoriesController(dataService);
    appStories.init();
});