(function () {
  const TM = (window.TM = window.TM || {});

  TM.routes = [
    { id: 'panel', label: 'Panel', icon: 'layout-dashboard' },
    { id: 'clientes', label: 'Clientes', icon: 'users' },
    { id: 'rutinas', label: 'Rutinas', icon: 'dumbbell' },
    { id: 'retos', label: 'Retos', icon: 'target' },
    { id: 'progreso', label: 'Progreso', icon: 'trending-up' },
    { id: 'agenda', label: 'Agenda', icon: 'calendar-days' },
    { id: 'pagos', label: 'Pagos', icon: 'wallet' }
  ];

  TM.persist = () => {
    if (TM.currentEmail) TM.saveData(TM.currentEmail, TM.currentData);
  };

  let currentRoute = 'panel';

  const screens = { landing: null, auth: null, app: null };
  let viewEl, titleEl;

  function show(name) {
    Object.keys(screens).forEach((k) => {
      screens[k].hidden = k !== name;
    });
    window.scrollTo(0, 0);
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(TM.themeKey, theme);
    document.querySelectorAll('[data-theme-toggle]').forEach((b) => {
      const icon = b.querySelector('i');
      if (icon) {
        icon.setAttribute('data-lucide', theme === 'dark' ? 'sun' : 'moon');
      }
    });
    TM.icons();
  }

  function initTheme() {
    const saved = localStorage.getItem(TM.themeKey);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));
    document.querySelectorAll('[data-theme-toggle]').forEach((b) =>
      b.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
      })
    );
  }

  function skeleton() {
    return `
      <div class="stagger">
        <div class="skel-block skel-lg"></div>
        <div class="stats-grid">
          <div class="skel-block skel-stat"></div>
          <div class="skel-block skel-stat"></div>
          <div class="skel-block skel-stat"></div>
          <div class="skel-block skel-stat"></div>
        </div>
        <div class="skel-block skel-xl"></div>
        <div class="skel-block skel-lg"></div>
      </div>`;
  }

  function navigate(route, first) {
    const view = TM.routes.find((r) => r.id === route) || TM.routes[0];
    currentRoute = view.id;
    titleEl.textContent = view.label;
    document.querySelectorAll('[data-route]').forEach((b) => {
      b.classList.toggle('active', b.dataset.route === view.id);
    });
    if (first || TM.reducedMotion()) {
      viewEl.classList.remove('view-anim');
      renderView(view.id);
      return;
    }
    viewEl.classList.remove('view-anim');
    viewEl.innerHTML = skeleton();
    setTimeout(() => {
      viewEl.classList.add('view-anim');
      renderView(view.id);
    }, TM.reducedMotion() ? 0 : 320);
  }

  function renderView(id) {
    const v = TM.views[id] || TM.views.panel;
    v.render(viewEl, TM.currentData);
    TM.icons();
  }

  function buildNav() {
    const items = TM.routes
      .map(
        (r) =>
          `<button class="nav-item" data-route="${r.id}"><i data-lucide="${r.icon}"></i><span>${r.label}</span></button>`
      )
      .join('');
    document.getElementById('sidebar-nav').innerHTML = items;
    document.getElementById('bottomnav').innerHTML = items;
    document.querySelectorAll('[data-route]').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.route !== currentRoute) navigate(b.dataset.route);
      })
    );
  }

  function enterApp(email) {
    TM.currentEmail = email;
    TM.currentData = TM.getData(email);
    const user = TM.getUsers().find((u) => u.email === email);
    document.getElementById('trainer-name').textContent = user ? user.nombre : email;
    document.getElementById('trainer-email').textContent = email;
    const initials = user ? TM.initials(user.nombre) : 'TM';
    document.getElementById('trainer-avatar').textContent = initials;
    show('app');
    buildNav();
    navigate('panel', true);
    TM.icons();
  }

  function setAuthError(id, msg) {
    const el = document.getElementById(id);
    el.textContent = msg || '';
    el.classList.toggle('show', !!msg);
  }

  function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
    document.getElementById('auth-login').hidden = tab !== 'login';
    document.getElementById('auth-register').hidden = tab !== 'register';
    document.getElementById('auth-recover').hidden = true;
    document.getElementById('login-form').hidden = tab === 'login' ? false : true;
    setAuthError('login-err', '');
    setAuthError('register-err', '');
  }

  function initAuth() {
    document.querySelectorAll('.auth-tab').forEach((t) =>
      t.addEventListener('click', () => switchAuthTab(t.dataset.tab))
    );

    document.getElementById('to-recover').addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('login-form').hidden = true;
      document.getElementById('auth-recover').hidden = false;
      setAuthError('login-err', '');
    });
    document.getElementById('recover-cancel').addEventListener('click', () => switchAuthTab('login'));

    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const pass = document.getElementById('login-pass').value;
      const user = TM.getUsers().find((u) => u.email === email);
      if (!user || user.pass !== pass) {
        setAuthError('login-err', 'Correo o contraseña incorrectos.');
        return;
      }
      TM.setSession(email);
      enterApp(email);
      TM.toast(`¡Bienvenido de nuevo, ${user.nombre}!`);
    });

    document.getElementById('register-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = document.getElementById('reg-nombre').value.trim();
      const email = document.getElementById('reg-email').value.trim().toLowerCase();
      const pass = document.getElementById('reg-pass').value;
      const users = TM.getUsers();
      if (!nombre || !email || pass.length < 6) {
        setAuthError('register-err', 'Complete los datos. La contraseña necesita al menos 6 caracteres.');
        return;
      }
      if (users.some((u) => u.email === email)) {
        setAuthError('register-err', 'Ya existe una cuenta con ese correo.');
        return;
      }
      users.push({ nombre, email, pass, proveedor: 'correo' });
      TM.saveUsers(users);
      TM.setSession(email);
      enterApp(email);
      TM.toast('¡Cuenta creada! Cargamos datos de ejemplo para que explore.');
    });

    const googleLogin = () => {
      const email = 'entrenador.demo@gmail.com';
      const users = TM.getUsers();
      if (!users.some((u) => u.email === email)) {
        users.push({ nombre: 'Entrenador Google', email, pass: '', proveedor: 'google' });
        TM.saveUsers(users);
      }
      TM.setSession(email);
      enterApp(email);
      TM.toast('Sesión iniciada con Google');
    };
    document.getElementById('google-btn').addEventListener('click', googleLogin);
    document.getElementById('google-btn-reg').addEventListener('click', googleLogin);

    document.getElementById('recover-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('rec-email').value.trim().toLowerCase();
      const ok = TM.getUsers().some((u) => u.email === email);
      document.getElementById('recover-msg').textContent = ok
        ? 'Le enviamos un enlace de recuperación a su correo (demo simulada).'
        : 'Si ese correo está registrado, recibirá un enlace de recuperación (demo simulada).';
      document.getElementById('recover-msg').classList.add('show');
    });

    const logout = () => {
      TM.clearSession();
      TM.currentEmail = null;
      TM.currentData = null;
      location.hash = '#/';
      show('landing');
      TM.toast('Sesión cerrada', 'info');
    };
    document.getElementById('logout-btn').addEventListener('click', logout);
    document.getElementById('logout-btn-m').addEventListener('click', logout);

    document.getElementById('auth-logo-btn').addEventListener('click', () => {
      location.hash = '#/';
      show('landing');
    });
  }

  function initLanding() {
    document.querySelectorAll('[data-goto]').forEach((b) =>
      b.addEventListener('click', () => {
        const dest = b.dataset.goto;
        location.hash = dest === 'app' && TM.getSession() ? '#/panel' : '#/auth';
        if (dest !== 'app' || !TM.getSession()) show('auth');
        switchAuthTab(dest === 'register' ? 'register' : 'login');
      })
    );

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add('in-view');
              io.unobserve(e.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    } else {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in-view'));
    }
  }

  function initRouter() {
    window.addEventListener('hashchange', () => {
      const h = location.hash;
      if (h.startsWith('#/app') || h.startsWith('#/panel') || TM.routes.some((r) => h === '#/' + r.id)) {
        if (!TM.getSession()) {
          location.hash = '#/auth';
          show('auth');
          return;
        }
        show('app');
        const route = (h.replace('#/', '') || 'panel');
        if (TM.routes.some((r) => r.id === route)) navigate(route, false);
        else navigate('panel', true);
      } else if (h === '#/auth') {
        show('auth');
      } else {
        show('landing');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    screens.landing = document.getElementById('landing');
    screens.auth = document.getElementById('auth');
    screens.app = document.getElementById('app');
    viewEl = document.getElementById('view');
    titleEl = document.getElementById('page-title');

    TM.seedUsers();
    initTheme();
    initLanding();
    initAuth();
    initRouter();

    const session = TM.getSession();
    const h = location.hash;
    if (session && (h.startsWith('#/app') || h.startsWith('#/panel') || TM.routes.some((r) => h === '#/' + r.id))) {
      enterApp(session);
    } else if (h === '#/auth') {
      show('auth');
    } else {
      show('landing');
    }
    TM.icons();
  });
})();
