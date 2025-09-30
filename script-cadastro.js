// =====================
// CONFIG
// =====================
const LOGIN_URL = 'index.html'; // para onde voltar após criar conta (ajuste se necessário)

// =====================
// Seletores
// =====================
const form = document.getElementById('signupForm');

const nomeEl = document.getElementById('nome');
const emailEl = document.getElementById('email');
const passEl = document.getElementById('password');
const confirmEl = document.getElementById('confirm');
const perfilEl = document.getElementById('perfil');
const aceiteEl = document.getElementById('aceite');

const nomeErr = document.getElementById('nomeError');
const emailErr = document.getElementById('emailError');
const passErr = document.getElementById('passwordError');
const confirmErr = document.getElementById('confirmError');

const createBtn = document.getElementById('createBtn');
const feedback = document.getElementById('formFeedback');

const togglePasswordBtn = document.getElementById('togglePassword');
const toggleConfirmBtn = document.getElementById('toggleConfirm');

const strengthBar = document.getElementById('strengthBar');
const strengthLabel = document.getElementById('strengthLabel');

const ruleLen = document.getElementById('ruleLen');
const ruleNum = document.getElementById('ruleNum');
const ruleUpper = document.getElementById('ruleUpper');
const ruleSpecial = document.getElementById('ruleSpecial');

// =====================
// Helpers
// =====================
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const hasNum = (v) => /\d/.test(v);
const hasUpper = (v) => /[A-Z]/.test(v);
const hasSpecial = (v) => /[^A-Za-z0-9]/.test(v);

function scorePassword(pw){
  let s = 0;
  if(pw.length >= 8) s++;
  if(hasNum(pw)) s++;
  if(hasUpper(pw)) s++;
  if(hasSpecial(pw)) s++;
  return s; // 0..4
}
function updateStrengthUI(pw){
  const s = scorePassword(pw);
  const pct = [0, 25, 50, 75, 100][s];
  const colors = ['#E5E7EB','#DC2626','#F59E0B','#10B981','#059669'];
  strengthBar.style.setProperty('--w', pct + '%');
  strengthBar.style.position = 'relative';
  strengthBar.style.setProperty('--c', colors[Math.min(s,4)]);

  // usa CSS custom via inline
  strengthBar.style.setProperty('background', '#E5E7EB');
  strengthBar.style.setProperty('overflow', 'hidden');
  strengthBar.innerHTML = `<span style="
    display:block;height:100%;width:${pct}%;
    background:${colors[Math.min(s,4)]};
    border-radius:999px;transition:width .2s ease, background .2s ease;"></span>`;

  const labels = ['—','Fraca','Ok','Boa','Forte'];
  strengthLabel.textContent = `Força: ${labels[s]}`;

  // regras
  toggleRule(ruleLen, pw.length >= 8);
  toggleRule(ruleNum, hasNum(pw));
  toggleRule(ruleUpper, hasUpper(pw));
  toggleRule(ruleSpecial, hasSpecial(pw));
}
function toggleRule(el, ok){
  el.classList.toggle('ok', !!ok);
}

function setFormFeedback(msg, type){
  feedback.textContent = msg || '';
  feedback.classList.remove('success','error');
  if(type === 'success') feedback.classList.add('success');
  if(type === 'error') feedback.classList.add('error');
}

function validateFields(showMsgs = false){
  let ok = true;

  // nome
  if(!nomeEl.value.trim()){
    ok = false;
    if(showMsgs) nomeErr.textContent = 'Informe seu nome completo.';
  } else {
    nomeErr.textContent = '';
  }

  // email
  if(!emailEl.value.trim() || !isEmail(emailEl.value.trim())){
    ok = false;
    if(showMsgs) emailErr.textContent = 'Digite um e-mail válido.';
  } else {
    emailErr.textContent = '';
  }

  // senha
  const pw = passEl.value;
  const s = scorePassword(pw);
  if(s < 3){
    ok = false;
    if(showMsgs) passErr.textContent = 'Sua senha está fraca. Atenda aos requisitos.';
  } else {
    passErr.textContent = '';
  }

  // confirm
  if(confirmEl.value !== pw){
    ok = false;
    if(showMsgs) confirmErr.textContent = 'As senhas não conferem.';
  } else {
    confirmErr.textContent = '';
  }

  // perfil
  const perfilOk = !!perfilEl.value;
  if(!perfilOk){
    ok = false;
    if(showMsgs) document.getElementById('perfilError').textContent = 'Selecione um perfil.';
  } else {
    document.getElementById('perfilError').textContent = '';
  }

  // termos
  if(!aceiteEl.checked){
    ok = false;
    if(showMsgs) setFormFeedback('É necessário aceitar os termos para prosseguir.', 'error');
  } else if(showMsgs) {
    setFormFeedback('');
  }

  createBtn.disabled = !ok;
  createBtn.setAttribute('aria-disabled', String(!ok));
  return ok;
}

// =====================
// Eventos
// =====================
[nomeEl, emailEl, passEl, confirmEl, perfilEl, aceiteEl].forEach(el => {
  el.addEventListener('input', () => {
    if(el === passEl) updateStrengthUI(passEl.value);
    validateFields(false);
  });
});

// Mostrar/ocultar senha
togglePasswordBtn.addEventListener('click', () => {
  const isHidden = passEl.type === 'password';
  passEl.type = isHidden ? 'text' : 'password';
  togglePasswordBtn.setAttribute('aria-pressed', String(isHidden));
  togglePasswordBtn.setAttribute('aria-label', isHidden ? 'Ocultar senha' : 'Mostrar senha');
  togglePasswordBtn.innerHTML = isHidden
    ? '<i class="fa-solid fa-eye-slash" aria-hidden="true"></i>'
    : '<i class="fa-solid fa-eye" aria-hidden="true"></i>';
  passEl.focus();
});
toggleConfirmBtn.addEventListener('click', () => {
  const isHidden = confirmEl.type === 'password';
  confirmEl.type = isHidden ? 'text' : 'password';
  toggleConfirmBtn.setAttribute('aria-pressed', String(isHidden));
  toggleConfirmBtn.setAttribute('aria-label', isHidden ? 'Ocultar confirmação' : 'Mostrar confirmação');
  toggleConfirmBtn.innerHTML = isHidden
    ? '<i class="fa-solid fa-eye-slash" aria-hidden="true"></i>'
    : '<i class="fa-solid fa-eye" aria-hidden="true"></i>';
  confirmEl.focus();
});

// Submissão (simulação)
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  setFormFeedback('', null);

  const ok = validateFields(true);
  if(!ok) return;

  // loading
  createBtn.classList.add('loading');
  createBtn.disabled = true;
  createBtn.setAttribute('aria-disabled', 'true');

  try{
    // Simula verificação de e-mail existente
    await new Promise(r => setTimeout(r, 800));
    const email = emailEl.value.trim().toLowerCase();

    // Simulação: bloquear se email terminar com @teste.com
    if(email.endsWith('@teste.com')){
      throw new Error('Este e-mail já está cadastrado. Use outro.');
    }

    // Aqui você chamaria sua API (POST /users)
    // await fetch('/api/users', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({...}) })

    setFormFeedback('Conta criada com sucesso! Redirecionando…', 'success');

    // Redireciona de volta ao login
    setTimeout(() => { window.location.href = LOGIN_URL; }, 900);

  } catch(err){
    setFormFeedback(err?.message || 'Não foi possível criar a conta. Tente novamente.', 'error');
  } finally {
    createBtn.classList.remove('loading');
    validateFields(false);
  }
});

// Inicializa força da senha e estado do botão
updateStrengthUI('');
validateFields(false);
