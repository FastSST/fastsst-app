// ===== Utils & máscaras =====
const onlyDigits = (s) => (s || '').replace(/\D+/g, '');
const isEmail = (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function maskCPF(v){
  v = onlyDigits(v).slice(0,11);
  return v.replace(/^(\d{3})(\d)/, '$1.$2')
          .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
          .replace(/\.(\d{3})(\d)/, '.$1-$2');
}
function maskPhone(v){
  v = onlyDigits(v).slice(0,11);
  if (v.length <= 10) return v.replace(/^(\d{2})(\d{4})(\d)/, '($1) $2-$3');
  return v.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
}

// ===== Elementos =====
const form = document.getElementById('formFuncionarioEdit');
const funcId = document.getElementById('funcId');

const empresa = document.getElementById('empresa');
const statusEl = document.getElementById('status');

const nome = document.getElementById('nome');
const cpf = document.getElementById('cpf');
const nascimento = document.getElementById('nascimento');

const registro = document.getElementById('registro');
const funcao = document.getElementById('funcao');
const admissao = document.getElementById('admissao');

const email = document.getElementById('email');
const telefone = document.getElementById('telefone');
const sexo = document.getElementById('sexo');

const salvarBtn = document.getElementById('salvarBtn');
const cancelarBtn = document.getElementById('cancelarBtn');
const feedback = document.getElementById('formFeedback');

const empresaError = document.getElementById('empresaError');
const statusError = document.getElementById('statusError');
const nomeError = document.getElementById('nomeError');
const cpfError = document.getElementById('cpfError');
const emailError = document.getElementById('emailError');

// ===== Helpers de storage (simulação) =====
function loadEmpresasOptions(){
  let list = [];
  try { list = JSON.parse(localStorage.getItem('empresas') || '[]'); } catch {}
  if (!list.length) {
    list = [
      { id:'1', nome:'VB Transportes', fantasia:'VB Transportes' },
      { id:'2', nome:'Bonsucesso Indústria', fantasia:'Bonsucesso Indústria' },
      { id:'3', nome:'Cliente X Serviços', fantasia:'Cliente X Serviços' },
    ];
  }
  empresa.innerHTML = '<option value="">Selecione…</option>' + list.map(e =>
    `<option value="${e.id}">${e.fantasia || e.nome}</option>`
  ).join('');
}

function getFuncionario(id){
  try {
    const list = JSON.parse(localStorage.getItem('funcionarios') || '[]');
    return list.find(f => String(f.id) === String(id)) || null;
  } catch { return null; }
}

function saveFuncionario(item){
  let list = [];
  try { list = JSON.parse(localStorage.getItem('funcionarios') || '[]'); } catch {}
  const idx = list.findIndex(f => String(f.id) === String(item.id));
  if (idx >= 0) list[idx] = item; else list.push(item);
  localStorage.setItem('funcionarios', JSON.stringify(list));
}

// ===== Validação =====
function validate(show){
  let ok = true;
  if(!empresa.value){ ok=false; if(show) empresaError.textContent = 'Selecione a empresa.'; } else empresaError.textContent = '';
  if(!statusEl.value){ ok=false; if(show) statusError.textContent = 'Informe o status.'; } else statusError.textContent = '';
  if(!nome.value.trim()){ ok=false; if(show) nomeError.textContent = 'Informe o nome.'; } else nomeError.textContent = '';
  if(onlyDigits(cpf.value).length !== 11){ ok=false; if(show) cpfError.textContent = 'CPF inválido.'; } else cpfError.textContent = '';
  if(!isEmail(email.value)){ ok=false; if(show) emailError.textContent = 'E-mail inválido.'; } else emailError.textContent = '';
  salvarBtn.disabled = !ok; salvarBtn.setAttribute('aria-disabled', String(!ok));
  return ok;
}

cpf.addEventListener('input', ()=> { cpf.value = maskCPF(cpf.value); validate(false); });
telefone.addEventListener('input', ()=> { telefone.value = maskPhone(telefone.value); });
[empresa, statusEl, nome, email].forEach(el => el.addEventListener('input', ()=> validate(false)));

cancelarBtn.addEventListener('click', () => {
  history.length > 1 ? history.back() : location.href = 'list-funcionarios.html';
});

// ===== Carregar dados (edição) =====
const params = new URLSearchParams(location.search);
const idParam = params.get('id');

function fillForm(f){
  funcId.value = f.id;
  empresa.value = f.empresaId || f.empresa || '';
  statusEl.value = f.status || '';
  nome.value = f.nome || '';
  cpf.value = f.cpf || '';
  nascimento.value = f.nascimento || '';
  registro.value = f.registro || '';
  funcao.value = f.funcao || '';
  admissao.value = f.admissao || '';
  email.value = f.email || '';
  telefone.value = f.telefone || '';
  sexo.value = f.sexo || '';
  // máscaras iniciais
  cpf.value = maskCPF(cpf.value);
  telefone.value = maskPhone(telefone.value);
}

(function init(){
  loadEmpresasOptions();
  if (!idParam){
    feedback.classList.add('error');
    feedback.textContent = 'ID do funcionário não informado.';
    salvarBtn.disabled = true;
    return;
  }
  const f = getFuncionario(idParam);
  if (!f){
    feedback.classList.add('error');
    feedback.textContent = 'Funcionário não encontrado.';
    salvarBtn.disabled = true;
    return;
  }
  fillForm(f);
  validate(false);
})();

// ===== Submit =====
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if(!validate(true)) return;

  salvarBtn.classList.add('loading');
  salvarBtn.disabled = true;

  try{
    await new Promise(r => setTimeout(r, 500)); // simulação de PUT

    const item = {
      id: funcId.value,
      empresaId: empresa.value,
      status: statusEl.value,
      nome: nome.value.trim(),
      cpf: cpf.value,
      nascimento: nascimento.value,
      registro: registro.value.trim(),
      funcao: funcao.value.trim(),
      admissao: admissao.value,
      email: email.value.trim(),
      telefone: telefone.value.trim(),
      sexo: sexo.value
    };

    saveFuncionario(item);

    feedback.classList.remove('error'); feedback.classList.add('success');
    feedback.textContent = 'Alterações salvas com sucesso!';
    setTimeout(() => location.href = 'list-funcionarios.html', 700);

  } catch (err){
    feedback.classList.remove('success'); feedback.classList.add('error');
    feedback.textContent = 'Não foi possível salvar. Tente novamente.';
  } finally {
    salvarBtn.classList.remove('loading');
  }
});
