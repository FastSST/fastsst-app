// auth-guard.js
(function () {
  const LOGIN_URL = 'index.html'; // ajuste se seu login tiver outro nome

  function getUser() {
    try { return JSON.parse(localStorage.getItem('authUser') || 'null'); }
    catch { return null; }
  }

  // Bloqueia página se não estiver logado
  const user = getUser();
  if (!user) {
    // opcional: guardar rota para pós-login
    sessionStorage.setItem('redirectAfterLogin', location.pathname + location.search);
    location.replace(LOGIN_URL);
  }
})();
