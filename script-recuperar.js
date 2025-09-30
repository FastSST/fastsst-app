// =====================
// CONFIG
// =====================
const LOGIN_URL = 'index.html'; // para onde voltar após sucesso
const REDIRECT_SECONDS = 6;     // contagem para redirecionar

// =====================
// Seletores
// =====================
const form = document.getElementById('resetForm');
const emailEl = document.getElementById('email');
const emailErr = document.getElementById('emailError');
const sendBtn = document.getElementById('sendBtn');
const feedback = document.getElementById('formFeedback');

// =====================
// Helpers
// =====================
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v || '').trim());

function setFeedback(msg, type){
  feedback.textContent = msg || '';
  feedback.classList.remove('success','error');
  if(type === 'success') feedback.classList.add('success');
  if(type === 'error')   feedback.classList.add('error');
}

function updateBtnState(){
  const ok = isEmail(emailEl.value);
  sendBtn.disabled = !ok;
  sendBtn.setAttribute('aria-disabled', String(!ok));
}

// =====================
// Listeners
// =====================
emailEl.addEventListener('input', () => {
  const v = emailEl.value;
  if(!v){
    emailErr.textContent = '';
    setFeedback('', null);
  } else if(!isEmail(v)){
    emailErr.textContent = 'Digite um e-mail válido.';
    setFeedback('', null);
  } else {
    emailErr.textContent = '';
  }
  updateBtnState();
});

// =====================
// Submit (simulação)
// =====================
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (sendBtn.disabled) return;

  // reset feedback
  setFeedback('', null);
  emailErr.textContent = '';

  // loading on
  sendBtn.classList.add('loading');
  sendBtn.disabled = true;
  sendBtn.setAttribute('aria-disabled', 'true');

  try {
    const email = (emailEl.value || '').trim().toLowerCase();

    if(!isEmail(email)){
      throw new Error('Digite um e-mail válido.');
    }

    // Simula chamada ao backend
    await new Promise(r => setTimeout(r, 900));

    // Mensagem de sucesso + contagem regressiva
    let seconds = REDIRECT_SECONDS;
    setFeedback(`Enviamos um link para ${email}. Você será redirecionado em ${seconds}s…`, 'success');

    const timer = setInterval(() => {
      seconds -= 1;
      if (seconds <= 0) {
        clearInterval(timer);
        window.location.href = LOGIN_URL;
      } else {
        setFeedback(`Enviamos um link para ${email}. Você será redirecionado em ${seconds}s…`, 'success');
      }
    }, 1000);

  } catch (err) {
    setFeedback(err?.message || 'Não foi possível enviar o link. Tente novamente.', 'error');
  } finally {
    // Se houve erro, reabilita o botão conforme o input
    sendBtn.classList.remove('loading');
    updateBtnState();
  }
});

// estado inicial
updateBtnState();

// Atalho Ctrl/Cmd + Enter para enviar
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    if (!sendBtn.disabled) form.requestSubmit();
  }
});
