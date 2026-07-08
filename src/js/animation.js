// Registra o componente global de animação de rolagem no Alpine.js
document.addEventListener('alpine:init', () => {
  Alpine.data('animarAoRolar', (limite = 0.15) => ({
    visible: false,
    init() {
      // Monitora a rolagem da tela
      let obs = new IntersectionObserver((entries) => {
        this.visible = entries[0].isIntersecting;
      }, { threshold: limite });
      
      obs.observe(this.$el);

      // Reinicia a animação caso o usuário troque de aba no navegador e volte
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.$el.getBoundingClientRect().top < window.innerHeight && this.$el.getBoundingClientRect().bottom > 0) {
          this.visible = false;
          setTimeout(() => { this.visible = true; }, 50);
        }
      });
    }
  }));
});