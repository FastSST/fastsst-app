// Elementos
const menuToggle = document.getElementById('menu-toggle');
const sidebar    = document.getElementById('sidebar');
const closeBtn   = document.getElementById('close-btn');
const overlay    = document.getElementById('overlay');

const focusableSelectors = [
  'a[href]', 'button:not([disabled])', 'input:not([disabled])',
  'select:not([disabled])','textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
];

function lockScroll(lock){
  document.body.style.overflow = lock ? 'hidden' : '';
}

function openMenu(){
  if (!sidebar) return;
  sidebar.classList.add('active');
  if (overlay) {
    overlay.hidden = false;
    overlay.classList.add('active');
  }
  lockScroll(true);

  sidebar.setAttribute('aria-hidden','false');
  menuToggle?.setAttribute('aria-expanded','true');

  // Foco no primeiro item do menu
  const f = sidebar.querySelectorAll(focusableSelectors.join(','));
  if (f.length) f[0].focus();
}

function closeMenu(){
  if (!sidebar) return;
  sidebar.classList.remove('active');
  overlay?.classList.remove('active');
  lockScroll(false);

  sidebar.setAttribute('aria-hidden','true');
  menuToggle?.setAttribute('aria-expanded','false');
  if (overlay) setTimeout(()=> overlay.hidden = true, 160);
  menuToggle?.focus();
}

menuToggle?.addEventListener('click', openMenu);
closeBtn?.addEventListener('click', closeMenu);
overlay?.addEventListener('click', closeMenu);

// Teclado: Esc fecha; Tab faz trap de foco
document.addEventListener('keydown', (e)=>{
  if (e.key === 'Escape' && sidebar?.classList.contains('active')) {
    closeMenu();
  }

  if (e.key === 'Tab' && sidebar?.classList.contains('active')) {
    const f = [...sidebar.querySelectorAll(focusableSelectors.join(','))];
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first){ last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last){ first.focus(); e.preventDefault(); }
  }
});

// -------- Logout (limpa sessão e volta ao login) --------
const logoutLink = document.getElementById('logout-link');
if (logoutLink) {
  logoutLink.addEventListener('click', (e) => {
    e.preventDefault();
    try {
      localStorage.removeItem('authUser');
      localStorage.removeItem('empresaSelecionada');
    } catch {}
    window.location.href = 'index.html';
  });
}

// -------- Exibir nome do usuário no header (se existir .username) --------
(function hydrateUserName(){
  try {
    const user = JSON.parse(localStorage.getItem('authUser') || 'null');
    const el = document.querySelector('.username'); // ex.: “João!”
    if (user && el && !el.textContent.includes('@')) {
      el.textContent = (user.name || 'Usuário') + '!';
    }
  } catch {}
})();
