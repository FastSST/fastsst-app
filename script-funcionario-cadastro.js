// ===== Config =====
const LIST_URL = 'list-funcionarios.html'; // pra onde voltar
const PROFILE_URL = 'funcionario.html?id='; // caso você crie a tela de perfil

// ===== Seletores =====
const form = document.getElementById('formFuncionario');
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

const nomeError = document.getElementById('nomeError');
const empresaError = document.getElementById('empresaError');
const cpfError = document.getElementById('cpfError');
const statusError = document.getElementById('statusError');
const emailError = document.getElementById('emailError');

// ===== Utils & Máscaras =====
const onlyDigits = (s) => (s || '').replace(/\D+/g, '');
const isEmail = (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function maskCPF(v){
  v = onlyDigits(v).slice(0,11);
  return v
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2');
}
function maskPhone(v){
  v = onlyDigits(v).slice(0,11);
  if (v.length <= 10) return v.replace(/^(\d{2})(\d{4})(\d)/, '($1) $2-$3');
  return v.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
}

// ===== Dados de empresas (mock/localStorage) =====
function loadEmpresasOptions(){
  // Carrega empresas persistidas (cadastro) + mock do seu list-empresas
  let list = [];
  try { list = JSON.parse(localStorage.getItem('empresas') || '[]'); } catch {}
  // fallback simples: se não tiver nada, oferece exemplos
  if (!list.length) {
    list = [
      { id:'1', nome:'VB Transportes', fantasia:'VB' },
      { id:'2', nome:'Bonsucesso Indústria', fantasia:'Bonsucesso' },
    ];
  }
  empresa.innerHTML = '<option value="">Selecione…</option>' + list.map(e => (
    `<option value="${e.id}">${e.fantasia || e.nome}</option>`
  )).join('');
}

// ===== Validação =====
function validate(show){
  let ok = true;

  if(!empresa.value){ ok=false; if(show) empresaError.textContent = 'Selecione a empresa.'; } else empresaError.textContent = '';
  if(!statusEl.value){ ok=false; if(show) statusError.textContent = 'Informe o status.'; } else statusError.textContent = '';
  if(!nome.value.trim()){ ok=false; if(show) nomeError.textContent = 'Informe o nome.'; } else nomeError.textContent = '';

  const cpfDigits = onlyDigits(cpf.value);
  if(cpfDigits.length !== 11){ ok=false; if(show) cpfError.textContent = 'CPF inválido.'; } else cpfError.textContent = '';

  if(!isEmail(email.value)){ ok=false; if(show) emailError.textContent = 'E-mail inválido.'; } else emailError.textContent = '';

  salvarBtn.disabled = !ok;
  salvarBtn.setAttribute('aria-disabled', String(!ok));
  return ok;
}

// ===== Eventos =====
cpf.addEventListener('input', ()=> { cpf.value = maskCPF(cpf.value); validate(false); });
telefone.addEventListener('input', ()=> { telefone.value = maskPhone(telefone.value); });
[empresa, statusEl, nome, email].forEach(el => el.addEventListener('input', ()=> validate(false)));
cancelarBtn.addEventListener('click', ()=> { history.length > 1 ? history.back() : location.href = LIST_URL; });

// ===== Edição (se ?id=...) =====
const params = new URLSearchParams(location.search);
const idParam = params.get('id');

function resolveFuncionario(){
  // 1) empresaSelecionada não se aplica aqui; usaremos uma lista local de funcionários (se houver)
  try {
    const list = JSON.parse(localStorage.getItem('funcionarios') || '[]');
    return list.find(f => String(f.id) === String(idParam)) || null;
  } catch { return null; }
}

function fillForm(f){
  funcId.value = f.id;
  empresa.value = f.empresaId || '';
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
}

// ===== Submit =====
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if(!validate(true)) return;

  salvarBtn.classList.add('loading');
  salvarBtn.disabled = true;

  try{
    await new Promise(r => setTimeout(r, 600)); // simula POST/PUT

    const item = {
      id: funcId.value || Date.now().toString(),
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

    // salva/atualiza em localStorage (para a sua listagem ler)
    let list = [];
    try { list = JSON.parse(localStorage.getItem('funcionarios') || '[]'); } catch {}
    const idx = list.findIndex(f => String(f.id) === String(item.id));
    if (idx >= 0) list[idx] = item; else list.push(item);
    localStorage.setItem('funcionarios', JSON.stringify(list));

    feedback.textContent = 'Salvo com sucesso!';
    feedback.classList.remove('error'); feedback.classList.add('success');

    // redireciona
    setTimeout(()=> location.href = LIST_URL, 700);
    // ou, se já tiver perfil: location.href = PROFILE_URL + encodeURIComponent(item.id);

  } catch(err){
    feedback.textContent = 'Não foi possível salvar. Tente novamente.';
    feedback.classList.remove('success'); feedback.classList.add('error');
  } finally {
    salvarBtn.classList.remove('loading');
  }
});

// ===== init =====
loadEmpresasOptions();
if (idParam) {
  const f = resolveFuncionario();
  if (f) {
    // muda título se estiver editando
    document.querySelector('.header-title').textContent = 'Editar Funcionário';
    document.getElementById('titulo').innerHTML = '<i class="fa-solid fa-id-card-clip"></i> Editar Funcionário';
    fillForm(f);
    // aplica máscaras iniciais
    cpf.value = maskCPF(cpf.value);
    telefone.value = maskPhone(telefone.value);
  }
}
validate(false);
