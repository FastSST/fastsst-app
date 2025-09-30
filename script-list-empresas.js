// ------- Sidebar/overlay/logout já vem do script-home.js -------

// Mock de empresas (troque por fetch/axios quando tiver API)
let EMPRESAS = [
  { id: 1, nome: 'VB Transportes',      fantasia: 'VB',          cnpj: '12.345.678/0001-90', status: 'Ativa',   funcionarios: 220,
    endereco:'Rua Central, 123', tel:'(11) 3333-2222', email:'contato@vb.com.br', setor:'Transporte' },
  { id: 2, nome: 'Bonsucesso Indústria',fantasia: 'Bonsucesso',  cnpj: '98.765.432/0001-11', status: 'Ativa',   funcionarios: 85,
    endereco:'Av. Indústria, 500', tel:'(11) 4444-5555', email:'rh@bonsucesso.com', setor:'Têxtil' },
  { id: 3, nome: 'Cliente X Serviços',  fantasia: 'Cliente X',   cnpj: '55.111.222/0001-77', status: 'Inativa', funcionarios: 0,
    endereco:'Rua B, 50', tel:'(11) 9999-1111', email:'comercial@clientex.com', setor:'Serviços' },
  { id: 4, nome: 'TransLog Brasil',     fantasia: 'TransLog',    cnpj: '33.222.111/0001-55', status: 'Ativa',   funcionarios: 40,
    endereco:'Rod. BR 101, km 20', tel:'(21) 2222-3333', email:'contato@translog.com', setor:'Logística' },
];

const qEl       = document.getElementById('q');
const statusEl  = document.getElementById('status');
const gridEl    = document.getElementById('grid');

const stLoad = document.getElementById('stateLoading');
const stEmpty = document.getElementById('stateEmpty');
const stError = document.getElementById('stateError');

const clearBtn = document.getElementById('clearSearch');
const novaBtn  = document.getElementById('novaEmpresa');
const addFirst = document.getElementById('addFirst');
const retryBtn = document.getElementById('retry');

init();

async function init(){
  showOnly('loading');
  try{
    await new Promise(r => setTimeout(r, 600)); // simula delay
    render();
  }catch(e){
    showOnly('error');
  }
}

function showOnly(which){
  stLoad.hidden = stEmpty.hidden = stError.hidden = gridEl.hidden = true;
  if(which === 'loading') stLoad.hidden = false;
  if(which === 'empty') stEmpty.hidden = false;
  if(which === 'error') stError.hidden = false;
  if(which === 'grid') gridEl.hidden = false;
}

function applyFilters(list){
  const q = (qEl?.value || '').trim().toLowerCase();
  const st = (statusEl?.value || '');

  return list.filter(item => {
    const hitQ = !q || [item.nome, item.fantasia, item.cnpj].some(v => v.toLowerCase().includes(q));
    const hitSt = !st || item.status === st;
    return hitQ && hitSt;
  });
}

function render(){
  const items = applyFilters(EMPRESAS);
  if(!items.length){
    gridEl.innerHTML = '';
    showOnly('empty');
    return;
  }
  gridEl.innerHTML = items.map(toCard).join('');

  // listeners das ações
  gridEl.querySelectorAll('[data-act="view"]').forEach(btn => btn.addEventListener('click', onView));
  gridEl.querySelectorAll('[data-act="edit"]').forEach(btn => btn.addEventListener('click', onEdit));
  gridEl.querySelectorAll('[data-act="doc"]').forEach(btn => btn.addEventListener('click', onDoc));

  showOnly('grid');
}

function toCard(emp){
  const sigla = (emp.fantasia || emp.nome).slice(0,2).toUpperCase();
  const statusClass = emp.status === 'Ativa' ? 'status-ativa' : 'status-inativa';

  return `
    <article class="card-item" data-id="${emp.id}" tabindex="0" aria-label="Empresa ${emp.nome}">
      <div class="card-logo" aria-hidden="true">${sigla}</div>
      <div>
        <h3 class="card-title">${emp.nome}</h3>
        <p class="card-sub">${emp.fantasia} • CNPJ ${emp.cnpj}</p>
        <p class="card-meta">
          <span class="badge ${statusClass}">${emp.status}</span>
          &nbsp;•&nbsp; Funcionários: <strong>${emp.funcionarios}</strong>
        </p>
      </div>
      <div class="card-actions">
        <!-- ABRIR PERFIL -->
        <button class="icon-btn" data-act="view" data-id="${emp.id}" title="Abrir perfil">
          <i class="fa-regular fa-folder-open"></i>
        </button>
        <!-- EDITAR -->
        <button class="icon-btn" data-act="edit" data-id="${emp.id}" title="Editar">
          <i class="fa-regular fa-pen-to-square"></i>
        </button>
        <!-- DOCUMENTOS -->
        <button class="icon-btn" data-act="doc" data-id="${emp.id}" title="Docs">
          <i class="fa-regular fa-file-lines"></i>
        </button>
      </div>
    </article>
  `;
}

// ======= Ações =======
function onView(e){
  const id = e.currentTarget.dataset.id 
          || e.currentTarget.closest('.card-item')?.dataset.id;

  const emp = EMPRESAS.find(x => String(x.id) === String(id));
  if (!emp) { alert('Empresa não encontrada'); return; }

  // salva empresa selecionada (carregamento instantâneo na próxima página)
  try { localStorage.setItem('empresaSelecionada', JSON.stringify(emp)); } catch {}

  // navega para a página de perfil
  window.location.href = `empresa.html?id=${encodeURIComponent(id)}`;
}

function onEdit(e){
  const id = e.currentTarget.dataset.id;
  window.location.href = `empresa-editar.html?id=${encodeURIComponent(id)}`; // crie depois
}

function onDoc(e){
  const id = e.currentTarget.dataset.id;
  alert('Abrir documentos da empresa id ' + id);
}

// Eventos
[qEl, statusEl].forEach(el => el?.addEventListener('input', debounce(render, 120)));
clearBtn?.addEventListener('click', () => { if(!qEl) return; qEl.value=''; qEl.focus(); render(); });
novaBtn?.addEventListener('click', () => alert('Ir para cadastro de nova empresa'));
addFirst?.addEventListener('click', () => alert('Adicionar primeira empresa'));
retryBtn?.addEventListener('click', () => init());

// util: debounce
function debounce(fn, ms){
  let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a), ms); };
}

// Carrega do localStorage (se existir) antes do mock
try {
  const extra = JSON.parse(localStorage.getItem('empresas') || '[]');
  if (Array.isArray(extra) && extra.length) {
    // normaliza para o formato usado na listagem
    const mapped = extra.map(e => ({
      id: e.id,
      nome: e.nome,
      fantasia: e.fantasia,
      cnpj: e.cnpj,
      status: e.status || 'Ativa',
      funcionarios: Number(e.funcionarios) || 0,
      endereco: (e.endereco || {}).logradouro || '',
      tel: e.telefone || '',
      email: e.email || '',
      setor: e.setor || ''
    }));
    EMPRESAS = [...mapped, ...EMPRESAS];
  }
} catch {}
