import Alpine from 'alpinejs';

// Deixa o Alpine acessível no console (útil para debug)
window.Alpine = Alpine;

// Registra o componente global de animação de rolagem no Alpine.js ANTES do start()
document.addEventListener('alpine:init', () => {
  Alpine.data('animarAoRolar', () => ({
    visible: false,
    esconderTimer: null, // Variável para guardar o cronômetro

    init() {
      // Define o valor do limite (0.4 significa que dispara quando 40% do elemento aparecer)
      const limite = 0.4; 

      // Monitora a rolagem da tela
      let obs = new IntersectionObserver((entries) => {
        const naTela = entries[0].isIntersecting;

        if (naTela) {
          // O usuário ROLOU PARA A SEÇÃO
          // Cancela a contagem de 10 segundos (caso ele tenha saído e voltado rápido)
          clearTimeout(this.esconderTimer);
          // Dispara a animação instantaneamente
          this.visible = true;
        } else {
          // O usuário SAIU DA SEÇÃO
          // Inicia a contagem de 10 segundos antes de esconder o item e permitir que ele anime de novo
          this.esconderTimer = setTimeout(() => {
            this.visible = false;
          }, 5000); // 5000 milissegundos = 5 segundos
        }
      }, { threshold: limite });
      
      obs.observe(this.$el);

      // Reinicia a animação caso o usuário troque de aba no navegador e volte
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.$el.getBoundingClientRect().top < window.innerHeight && this.$el.getBoundingClientRect().bottom > 0) {
          clearTimeout(this.esconderTimer); // Segurança extra
          this.visible = false;
          setTimeout(() => { this.visible = true; }, 50);
        }
      });
    }
  }));
});

// Adicione isso junto dos seus outros componentes Alpine
  Alpine.data('maquinaDeEscrever', () => ({
  frases: [
    'Ainda tem alguma dúvida sobre os modelos?', 
    'Quer personalizar bonés com a logo da sua empresa?', 
    'Precisa de um orçamento exclusivo para o seu negócio?'
  ],
  textoAtual: '',
  indiceFrase: 0,
  indiceChar: 0,
  apagando: false,

  init() {
    this.digitar();
  },

  digitar() {
    const fraseCompleta = this.frases[this.indiceFrase];
    if (this.apagando) {
      this.textoAtual = fraseCompleta.substring(0, this.indiceChar - 1);
      this.indiceChar--;
    } else {
      this.textoAtual = fraseCompleta.substring(0, this.indiceChar + 1);
      this.indiceChar++;
    }

    let velocidade = this.apagando ? 40 : 80; // Um pouco mais suave

    if (!this.apagando && this.textoAtual === fraseCompleta) {
      velocidade = 3000; // Frase fica 3 segundos na tela
      this.apagando = true;
    } else if (this.apagando && this.textoAtual === '') {
      this.apagando = false;
      this.indiceFrase = (this.indiceFrase + 1) % this.frases.length;
      velocidade = 500;
    }

    setTimeout(() => this.digitar(), velocidade);
  }
}));

// Inicia a biblioteca POR ÚLTIMO
Alpine.start();