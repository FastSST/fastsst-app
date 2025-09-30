// ====== Helpers ======
const qs = (sel) => document.querySelector(sel);
const onlyDigits = s => (s||'').replace(/\D+/g,'');
const fmtCPF = v => v ? v : '—';

const params = new URLSearchParams(location.search);
const idParam = params.get('id');

// carrega empresa pelo id para exibir nome
function getEmpresaNomeById(id){
  if (!id) return '—';
  try {
    const list = JSON.parse(localStorage.getItem('empresas') || '[]');
    const e = list.find(x => String(x.id) === String(id));
    return e ? (e.fantasia || e.nome) : '—';
  } catch { return '—'; }
}

// carrega funcionário
function getFuncionario(){
  try {
    const list = JSON.parse(localStorage.getItem('funcionarios') || '[]');
    const f = list.find(x => String(x.id) === String(idParam));
    if (f) return f;
  } catch {}
  // fallback mock se não encontrar
  const MOCK = [
    { id:'f1', nome:'Cristian Souza', empresaId:'1', empresa:'Cristian LTDA', cpf:'553.530.670-00', registro:'001', status:'Ativo', funcao:'Motorista', admissao:'2023-02-01', nascimento:'1990-01-05', email:'csouza@empresa.com', telefone:'(11) 99999-0000', sexo:'Masculino' }
  ];
  return MOCK.find(x => String(x.id) === String(idParam)) || null;
}

// preenche UI
function hydrate(f){
  const inic = (f.nome || '??').split(' ').map(p=>p[0]).slice(0,2).join('').toUpperCase() || '??';
  const empresaNome = f.empresa || getEmpresaNomeById(f.empresaId);

  qs('#funcHeader').textContent = f.nome || 'Funcionário';
  qs('#funcAvatar').textContent = inic;
  qs('#funcNome').textContent = f.nome || '—';
  qs('#funcEmpresa').textContent = empresaNome + ' • CPF ';
  qs('#funcCPF').textContent = fmtCPF(f.cpf);
  qs('#funcMatricula').textContent = f.registro || '—';

  const badge = qs('#funcStatus');
  badge.textContent = f.status || 'Ativo';
  badge.classList.remove('ativo','inativo');
  badge.classList.add((f.status === 'Ativo') ? 'ativo' : 'inativo');

  // dados
  qs('#d_nome').textContent = f.nome || '—';
  qs('#d_empresa').textContent = empresaNome || '—';
  qs('#d_cpf').textContent = fmtCPF(f.cpf);
  qs('#d_nascimento').textContent = f.nascimento || '—';
  qs('#d_registro').textContent = f.registro || '—';
  qs('#d_funcao').textContent = f.funcao || '—';
  qs('#d_admissao').textContent = f.admissao || '—';
  qs('#d_status').textContent = f.status || '—';
  qs('#d_email').textContent = f.email || '—';
  qs('#d_tel').textContent = f.telefone || '—';
  qs('#d_sexo').textContent = f.sexo || '—';

  // ações
  qs('#btnEditar').href = `funcionario-editar.html?id=${encodeURIComponent(f.id)}`;

  // histórico (mock simples)
  const hist = [
    { data:'2024-05-10', texto:'Admissão registrada' },
    { data:'2024-08-15', texto:'Treinamento NR-12 concluído' },
    { data:'2025-01-10', texto:'ASO periódico realizado' },
  ];
  const ul = qs('#histList');
  ul.innerHTML = hist.map(h=>`<li><div></div><div><strong>${h.data}</strong><br/>${h.texto}</div></li>`).join('');
}

// ====== Tabs ======
document.addEventListener('click', (e)=>{
  const btn = e.target.closest('.tab');
  if (!btn) return;
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  btn.classList.add('active');
  qs('#tab-'+btn.dataset.tab).classList.add('active');
});

// ====== Emissão rápida (simulação) ======
document.addEventListener('click', (e)=>{
  if (e.target.closest('#btnGerarDoc')) {
    alert('Emissão rápida (simulação)');
  }
});

// ====== Init ======
(function(){
  const f = getFuncionario();
  if (!f) {
    document.querySelector('.content').innerHTML =
      '<section class="perfil-card"><p>Funcionário não encontrado.</p></section>';
    return;
  }
  hydrate(f);
})();
