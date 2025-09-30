// Captura ID da empresa via URL (empresa.html?id=1)
const params = new URLSearchParams(location.search);
const idParam = params.get('id');

// Mock local (se tiver API, remova isto e faça fetch pelo id)
const EMPRESAS = [
  { id: '1', nome:'VB Transportes', fantasia:'VB', cnpj:'12.345.678/0001-90',
    status:'Ativa', endereco:'Rua Central, 123', tel:'(11) 3333-2222',
    email:'contato@vb.com.br', setor:'Transporte', qtdFunc:220 },
  { id: '2', nome:'Bonsucesso Indústria', fantasia:'Bonsucesso', cnpj:'98.765.432/0001-11',
    status:'Ativa', endereco:'Av. Indústria, 500', tel:'(11) 4444-5555',
    email:'rh@bonsucesso.com', setor:'Têxtil', qtdFunc:85 },
  { id: '3', nome:'Cliente X Serviços', fantasia:'Cliente X', cnpj:'55.111.222/0001-77',
    status:'Inativa', endereco:'Rua B, 50', tel:'(11) 9999-1111',
    email:'comercial@clientex.com', setor:'Serviços', qtdFunc:0 },
  { id: '4', nome:'TransLog Brasil', fantasia:'TransLog', cnpj:'33.222.111/0001-55',
    status:'Ativa', endereco:'Rod. BR 101, km 20', tel:'(21) 2222-3333',
    email:'contato@translog.com', setor:'Logística', qtdFunc:40 },
];

// Tenta usar a empresa salva ao clicar no card; se divergir do ?id, ignora
function getSelectedEmpresa(){
  try {
    const raw = localStorage.getItem('empresaSelecionada');
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (idParam && String(obj?.id) !== String(idParam)) return null;
    return obj;
  } catch { return null; }
}

function loadEmpresa(){
  let emp = getSelectedEmpresa();

  // fallback: buscar pelo id do mock (ou da API)
  if (!emp && idParam) {
    emp = EMPRESAS.find(e => String(e.id) === String(idParam));
  }

  if (!emp) {
    document.querySelector('.content').innerHTML =
      '<div class="card" style="padding:1rem;">Empresa não encontrada.</div>';
    return;
  }

  // Preenche a UI
  document.getElementById('empresaNome').textContent = emp.nome;
  document.getElementById('empresaFantasia').textContent = emp.fantasia;
  document.getElementById('empresaRazao').textContent = emp.nome;
  document.getElementById('empresaCnpj').textContent = 'CNPJ: ' + emp.cnpj;

  const statusEl = document.getElementById('empresaStatus');
  statusEl.textContent = emp.status;
  statusEl.className = 'badge ' + (emp.status === 'Ativa' ? 'status-ativa' : 'status-inativa');

  document.getElementById('empresaLogo').textContent = (emp.fantasia || emp.nome).slice(0,2).toUpperCase();

  document.getElementById('empresaEndereco').textContent = emp.endereco || '-';
  document.getElementById('empresaTel').textContent      = emp.tel || '-';
  document.getElementById('empresaEmail').textContent    = emp.email || '-';
  document.getElementById('empresaSetor').textContent    = emp.setor || '-';
  document.getElementById('empresaQtdFunc').textContent  = emp.qtdFunc ?? 0;

  // Limpa a seleção para não “vazar” quando abrir outra empresa depois
  try { localStorage.removeItem('empresaSelecionada'); } catch {}
}

// Tabs
document.querySelectorAll('.tab').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.tab').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// Inicia
loadEmpresa();
