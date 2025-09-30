// =====================
// CONFIG
// =====================
const HOME_URL_DEFAULT = 'home.html'; // rota padrão após login

// =====================
// Seletores
// =====================
const form = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');
const loginBtn = document.getElementById('loginBtn');
const togglePasswordBtn = document.getElementById('togglePassword');
const formFeedback = document.getElementById('formFeedback');

// =====================
// Helpers
// =====================
const isValidEmailFormat = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const hasAllowedDomain = (v) => v.toLowerCase().endsWith('@empresa.com'); // regra simulada

function setFeedback(msg, type = 'neutral'){
  formFeedback.textContent = msg || '';
  formFeedback.classList.remove('error', 'success');
  if (type === 'error') formFeedback.classList.add('error');
  if (type === 'success') formFeedback.classList.add('success');
}

function updateButtonState() {
  const ok = isValidEmailFormat(emailInput.value.trim()) && passwordInput.value.trim().length >= 1;
  loginBtn.disabled = !ok;
  loginBtn.setAttribute('aria-disabled', String(!ok));
}

// =====================
// Listeners de input
// =====================
emailInput.addEventListener('input', () => {
  const v = emailInput.value.trim();
  if (!v) {
    emailError.textContent = '';
    setFeedback('');
  } else if (!isValidEmailFormat(v)) {
    emailError.textContent = 'Digite um e-mail válido.';
    setFeedback('');
  } else {
    emailError.textContent = '';
  }
  updateButtonState();
});

passwordInput.addEventListener('input', () => {
  if (!passwordInput.value) {
    passwordError.textContent = '';
  } else {
    passwordError.textContent = '';
  }
  updateButtonState();
});

// =====================
// Mostrar/Ocultar senha
// =====================
togglePasswordBtn.addEventListener('click', () => {
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';

  togglePasswordBtn.setAttribute('aria-pressed', String(isHidden));
  togglePasswordBtn.setAttribute('aria-label', isHidden ? 'Ocultar senha' : 'Mostrar senha');
  togglePasswordBtn.innerHTML = isHidden
    ? '<i class="fa-solid fa-eye-slash" aria-hidden="true"></i>'
    : '<i class="fa-solid fa-eye" aria-hidden="true"></i>';

  passwordInput.focus();
});

// =====================
// Submissão (simulação + sessão)
// =====================
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (loginBtn.disabled) return;

  // Reset feedback
  emailError.textContent = '';
  passwordError.textContent = '';
  setFeedback('');

  // Loading on
  loginBtn.classList.add('loading');
  loginBtn.disabled = true;
  loginBtn.setAttribute('aria-disabled', 'true');

  try {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // 1) validações
    if (!isValidEmailFormat(email)) throw new Error('Digite um e-mail válido.');
    if (!hasAllowedDomain(email))  throw new Error('Apenas e-mails @empresa.com são permitidos nesta simulação.');
    if (!password)                 throw new Error('Informe sua senha.');

    // 2) chamada simulada ao backend
    await new Promise((r) => setTimeout(r, 900));

    // 3) sucesso: salva sessão
    const name = email.split('@')[0];
    localStorage.setItem('authUser', JSON.stringify({ email, name, ts: Date.now() }));

    setFeedback('Login realizado com sucesso (simulação).', 'success');

    // 4) redireciona respeitando a rota que o guard guardou
    const go = sessionStorage.getItem('redirectAfterLogin') || HOME_URL_DEFAULT;
    sessionStorage.removeItem('redirectAfterLogin');
    window.location.href = go;

  } catch (err) {
    setFeedback(err?.message || 'Não foi possível entrar. Verifique seus dados e tente novamente.', 'error');
  } finally {
    // Se não navegou (erro), reabilita o botão conforme inputs
    loginBtn.classList.remove('loading');
    updateButtonState();
  }
});

// estado inicial do botão
updateButtonState();

// Atalho Ctrl/Cmd + Enter
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    if (!loginBtn.disabled) form.requestSubmit();
  }
});
