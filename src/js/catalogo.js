document.addEventListener('DOMContentLoaded', () => {
  // Pega TODOS os botões que tiverem essa classe na página
  const openBtns = document.querySelectorAll('.open-catalog-btn');
  const closeBtn = document.getElementById('closeCatalogBtn');
  const modal = document.getElementById('catalogModal');
  const modalContent = document.getElementById('catalogModalContent');

  // Se não encontrar o modal ou o botão de fechar, para a execução
  if (!closeBtn || !modal || !modalContent) return;

  // Função para abrir
  const openModal = () => {
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; 
    
    requestAnimationFrame(() => {
      modal.classList.remove('opacity-0');
      modalContent.classList.remove('scale-95');
      modalContent.classList.add('scale-100');
    });
  };

  // Função para fechar
  const closeModal = () => {
    modal.classList.add('opacity-0');
    modalContent.classList.remove('scale-100');
    modalContent.classList.add('scale-95');

    setTimeout(() => {
      modal.classList.add('hidden');
      document.body.style.overflow = ''; 
    }, 300);
  };

  // Adiciona o evento de clique a CADA botão encontrado
  openBtns.forEach(btn => {
    btn.addEventListener('click', openModal);
  });

  closeBtn.addEventListener('click', closeModal);

  // Fechar clicando fora
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Fechar com a tecla ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closeModal();
    }
  });
});