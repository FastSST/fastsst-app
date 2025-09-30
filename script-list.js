// ===== Mock + merge com localStorage (se houver) =====
let FUNCIONARIOS = [
  { id:'f1', nome:'Cristian Souza',    inic:'CS', empresa:'Cristian LTDA',        cpf:'553.530.670-00', matricula:'001', status:'Ativo'   },
  { id:'f2', nome:'Marina Pereira',    inic:'MP', empresa:'VB Transportes',       cpf:'123.456.789-10', matricula:'102', status:'Ativo'   },
  { id:'f3', nome:'Carlos Bonfim',     inic:'CB', empresa:'Bonsucesso Indústria', cpf:'987.654.321-00', matricula:'215', status:'Inativo' },
  { id:'f4', nome:'João Rodrigues',    inic:'JR', empresa:'Cliente X Serviços',   cpf:'222.333.444-55', matricula:'300', status:'Ativo'   },
];

// carrega extras criados pelo formulário
try {
  const extras = JSON.parse(localStorage.getItem('funcionarios') || '[]');
  if (extras?.length) {
    const mapped = extras.map(f => ({
      id: String(f.id),
      nome: f.nome,
      inic: (f.nome || '').split(' ').map(p=>p[0]).slice(0,2).join('').toUpperCase() || '??',
      empresa: f.empresaNome || f.empresaId || '—',
      cpf: f.cpf,
      matricula: f.registro || '',
      status: f.status || 'Ativo'
    }));
    // evita duplicados pelo id
    const ids = new Set(mapped.map(x=>x.id));
    FUNCIONARIOS = [...mapped, ...FUNCIONARIOS.filter(x=>!ids.has(x.id))];
  }
} catch {}

// ===== Elementos =====
const qEl = document.getElementById('q');
const empresaEl = document.getElementById('empresa');
const statusEl = document.getElementById('status');

const gridEl = document.getElementById('grid');
const stLoad = document.getElementById('stateLoading');
const stEmpty = document.getElementById('stateEmpty');
const stError = document.getElementById('stateError');
const retryBtn = document.getElementById('retry');
const clearBtn = document.getElementById('clearSearch');

// ===== Init =====
init();

async function init(){
  showOnly('loading');
  try{
    await new Promise(r=>setTimeout(r,400)); // simula delay
    render();
  }catch(e){
    console.error(e);
    showOnly('error');
  }
}

function showOnly(which){
  [gridEl, stLoad, stEmpty, stError].forEach(el => el.hidden = true);
  if (which === 'grid') gridEl.hidden = false;
  if (which === 'loading') stLoad.hidden = false;
  if (which === 'empty') stEmpty.hidden = false;
  if (which === 'error') stError.hidden = false;
}

function applyFilters(list){
  const q = (qEl?.value || '').trim().toLowerCase();
  const emp = empresaEl?.value || '';
  const st  = statusEl?.value || '';

  return list.filter(f => {
    const hitQ = !q || [f.nome, f.cpf, f.matricula].some(v => String(v).toLowerCase().includes(q));
    const hitEmp = !emp || f.empresa === emp;
    const hitSt = !st || f.status === st;
    return hitQ && hitEmp && hitSt;
  });
}

function render(){
  const items = applyFilters(FUNCIONARIOS);
  if (!items.length){
    gridEl.innerHTML = '';
    return showOnly('empty');
  }
  gridEl.innerHTML = items.map(toCard).join('');
  // bind actions
  gridEl.querySelectorAll('[data-act="view"]').forEach(btn => btn.addEventListener('click', onView));
  gridEl.querySelectorAll('[data-act="edit"]').forEach(btn => btn.addEventListener('click', onEdit));
  gridEl.querySelectorAll('[data-act="doc"]').forEach(btn => btn.addEventListener('click', onDoc));
  showOnly('grid');
}

function toCard(f){
  const statusClass = f.status === 'Ativo' ? 'ativo' : 'inativo';
  return `
    <article class="card-item" data-id="${f.id}" tabindex="0" aria-label="Funcionário ${f.nome}">
      <div class="card-logo" aria-hidden="true">${f.inic}</div>

      <div class="card-main">
        <h3 class="card-title">${f.nome}</h3>
        <p class="card-sub">${f.empresa} • CPF ${f.cpf || '—'}</p>
        <p class="card-meta">
          <span class="badge ${statusClass}">${f.status}</span>
          <span>•</span>
          Matrícula: <strong>${f.matricula || '—'}</strong>
        </p>
      </div>

      <div class="card-actions">
        <button class="icon-btn" data-act="view" title="Abrir perfil" aria-label="Abrir perfil de ${f.nome}">
          <i class="fa-regular fa-folder-open"></i>
        </button>
        <button class="icon-btn" data-act="edit" title="Editar" aria-label="Editar ${f.nome}">
          <i class="fa-regular fa-pen-to-square"></i>
        </button>
        <button class="icon-btn" data-act="doc" title="Documentos" aria-label="Documentos de ${f.nome}">
          <i class="fa-regular fa-file-lines"></i>
        </button>
      </div>
    </article>
  `;
}

// ===== Ações =====
function onView(e){
  const card = e.currentTarget.closest('.card-item');
  const id = card?.dataset.id;
  // se você tiver funcionario.html:
  // location.href = `funcionario.html?id=${encodeURIComponent(id)}`;
  alert('Abrir perfil do funcionário ' + id);
}
function onEdit(e){
  const card = e.currentTarget.closest('.card-item');
  const id = card?.dataset.id;
  location.href = `funcionario-cadastro.html?id=${encodeURIComponent(id)}`;
}
function onDoc(e){
  const card = e.currentTarget.closest('.card-item');
  const id = card?.dataset.id;
  alert('Abrir documentos do funcionário ' + id);
}

// ===== Eventos =====
[qEl, empresaEl, statusEl].forEach(el => el?.addEventListener('input', debounce(render, 120)));
clearBtn?.addEventListener('click', () => { if(!qEl) return; qEl.value=''; qEl.focus(); render(); });
retryBtn?.addEventListener('click', init);

// ===== Utils =====
function debounce(fn, ms){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a), ms); }; }
