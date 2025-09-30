// ====== CONFIG ======
const LIST_URL = 'list-empresas.html';

// ====== Seletores ======
const form = document.getElementById('formEmpresa');
const razao = document.getElementById('razao');
const fantasia = document.getElementById('fantasia');
const cnpj = document.getElementById('cnpj');
const statusSel = document.getElementById('status');

const email = document.getElementById('email');
const telefone = document.getElementById('telefone');
const setor = document.getElementById('setor');

const cep = document.getElementById('cep');
const logradouro = document.getElementById('logradouro');
const numero = document.getElementById('numero');
const bairro = document.getElementById('bairro');
const cidade = document.getElementById('cidade');
const uf = document.getElementById('uf');

const salvarBtn = document.getElementById('salvarBtn');
const cancelarBtn = document.getElementById('cancelarBtn');
const feedback = document.getElementById('formFeedback');

const razaoError = document.getElementById('razaoError');
const fantasiaError = document.getElementById('fantasiaError');
const cnpjError = document.getElementById('cnpjError');
const statusError = document.getElementById('statusError');
const emailError = document.getElementById('emailError');

// ====== Helpers ======
const onlyDigits = (s) => (s || '').replace(/\D+/g, '');
const isEmail = (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// máscara simples
function maskCNPJ(v){
  v = onlyDigits(v).slice(0,14);
  return v
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}
function maskCEP(v){
  v = onlyDigits(v).slice(0,8);
  return v.replace(/^(\d{5})(\d)/, '$1-$2');
}
function maskPhone(v){
  v = onlyDigits(v).slice(0,11);
  if (v.length <= 10) { // fixo
    return v.replace(/^(\d{2})(\d{4})(\d)/, '($1) $2-$3');
  }
  return v.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
}

// validações
function validate(showMsg = false){
  let ok = true;

  if(!razao.value.trim()){
    ok = false; if(showMsg) razaoError.textContent = 'Informe a razão social.';
  } else razaoError.textContent = '';

  if(!fantasia.value.trim()){
    ok = false; if(showMsg) fantasiaError.textContent = 'Informe o nome fantasia.';
  } else fantasiaError.textContent = '';

  const cnpjDigits = onlyDigits(cnpj.value);
  if(cnpjDigits.length !== 14){
    ok = false; if(showMsg) cnpjError.textContent = 'CNPJ inválido.';
  } else cnpjError.textContent = '';

  if(!statusSel.value){
    ok = false; if(showMsg) statusError.textContent = 'Selecione o status.';
  } else statusError.textContent = '';

  if(!isEmail(email.value)){
    ok = false; if(showMsg) emailError.textContent = 'E-mail inválido.';
  } else emailError.textContent = '';

  salvarBtn.disabled = !ok;
  salvarBtn.setAttribute('aria-disabled', String(!ok));
  return ok;
}

function setFeedback(msg, type){
  feedback.textContent = msg || '';
  feedback.classList.remove('success','error');
  if(type === 'success') feedback.classList.add('success');
  if(type === 'error') feedback.classList.add('error');
}

// ====== Eventos de máscara ======
cnpj.addEventListener('input', () => { cnpj.value = maskCNPJ(cnpj.value); validate(false); });
cep.addEventListener('input', () => { cep.value = maskCEP(cep.value); });
telefone.addEventListener('input', () => { telefone.value = maskPhone(telefone.value); });

// validação live
[razao, fantasia, cnpj, statusSel, email].forEach(el => el.addEventListener('input', () => validate(false)));

// cancelar
cancelarBtn.addEventListener('click', () => {
  history.length > 1 ? history.back() : location.href = LIST_URL;
});

// ====== Submit ======
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if(!validate(true)) return;

  // loading on
  salvarBtn.classList.add('loading');
  salvarBtn.disabled = true;
  salvarBtn.setAttribute('aria-disabled', 'true');
  setFeedback('', null);

  try{
    // simula “POST /empresas”
    await new Promise(r => setTimeout(r, 800));

    // monta o objeto
    const item = {
      id: Date.now().toString(),
      nome: razao.value.trim(),
      fantasia: fantasia.value.trim(),
      cnpj: cnpj.value,
      status: statusSel.value,
      email: email.value.trim(),
      telefone: telefone.value.trim(),
      setor: setor.value,
      endereco: {
        cep: cep.value, logradouro: logradouro.value, numero: numero.value,
        bairro: bairro.value, cidade: cidade.value, uf: uf.value
      },
      funcionarios: 0
    };

    // Persiste numa lista simples em localStorage (para sua listagem ler se quiser)
    let list = [];
    try { list = JSON.parse(localStorage.getItem('empresas') || '[]'); } catch {}
    list.push(item);
    localStorage.setItem('empresas', JSON.stringify(list));

    setFeedback('Empresa cadastrada com sucesso!', 'success');

    // redireciona para a lista
    setTimeout(() => location.href = LIST_URL, 700);

  } catch(err){
    setFeedback('Não foi possível salvar. Tente novamente.', 'error');
  } finally {
    salvarBtn.classList.remove('loading');
    validate(false);
  }
});

// estado inicial
validate(false);
