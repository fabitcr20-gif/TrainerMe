(function () {
  const TM = (window.TM = window.TM || {});
  const esc = TM.esc;
  const V = (TM.views = {});

  const clientName = (data, idc) => {
    const c = data.clients.find((x) => x.id === idc);
    return c ? c.nombre : 'Cliente eliminado';
  };

  const clientById = (data, idc) => data.clients.find((x) => x.id === idc);

  const whatsappLink = (tel, nombre) => {
    const clean = String(tel || '').replace(/\D/g, '');
    const num = clean.startsWith('506') ? clean : '506' + clean;
    const msg = encodeURIComponent(`¡Hola ${nombre}! Le escribe su entrenador por TrainerME.`);
    return `https://wa.me/${num}?text=${msg}`;
  };

  const avatar = (nombre, extra) => `<div class="avatar ${extra || ''}">${esc(TM.initials(nombre))}</div>`;

  const badgeEstado = (estado) =>
    `<span class="badge ${estado === 'pagado' ? 'badge-green' : 'badge-amber'}">${estado === 'pagado' ? 'Pagado' : 'Pendiente'}</span>`;

  V.panel = {
    title: 'Panel',
    render(el, data) {
      const today = TM.todayISO();
      const weekAgo = TM.addDays(today, -6);
      const calSemana = data.progreso
        .filter((p) => p.fecha >= weekAgo)
        .reduce((s, p) => s + (p.calorias || 0), 0);
      const pendientes = data.pagos.filter((p) => p.estado === 'pendiente');
      const totalPend = pendientes.reduce((s, p) => s + p.monto, 0);
      const retosCurso = data.retos.filter((r) => r.fin >= today);
      const prox = data.sesiones
        .filter((s) => !s.completada && s.fecha >= today)
        .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
        .slice(0, 6);

      const days = [];
      for (let i = 6; i >= 0; i--) {
        const f = TM.addDays(today, -i);
        const total = data.progreso.filter((p) => p.fecha === f).reduce((s, p) => s + (p.calorias || 0), 0);
        days.push({ f, total });
      }
      const chart = TM.barChart(
        days.map((d) => d.total),
        days.map((d) => new Intl.DateTimeFormat('es-CR', { weekday: 'short' }).format(new Date(d.f + 'T12:00:00')))
      );

      el.innerHTML = `
        <div class="stagger">
          <div class="quick-actions card">
            <div>
              <h2>¿Qué desea hacer?</h2>
              <p class="muted">Registre una sesión en dos toques.</p>
            </div>
            <div class="qa-buttons">
              <button class="btn btn-primary" data-qa="sesion"><i data-lucide="zap"></i> Registrar sesión</button>
              <button class="btn btn-ghost" data-qa="cliente"><i data-lucide="user-plus"></i> Nuevo cliente</button>
              <button class="btn btn-ghost" data-qa="pago"><i data-lucide="wallet"></i> Nuevo pago</button>
            </div>
          </div>

          <div class="stats-grid">
            <div class="stat-card card"><div class="stat-icon blue"><i data-lucide="users"></i></div>
              <div><span class="stat-num" data-count="${data.clients.length}">0</span><span class="stat-label">Clientes activos</span></div></div>
            <div class="stat-card card"><div class="stat-icon violet"><i data-lucide="target"></i></div>
              <div><span class="stat-num" data-count="${retosCurso.length}">0</span><span class="stat-label">Retos en curso</span></div></div>
            <div class="stat-card card"><div class="stat-icon lime"><i data-lucide="flame"></i></div>
              <div><span class="stat-num" data-count="${calSemana}">0</span><span class="stat-label">Calorías quemadas esta semana</span></div></div>
            <div class="stat-card card"><div class="stat-icon amber"><i data-lucide="hand-coins"></i></div>
              <div><span class="stat-num" data-count="${totalPend}" data-prefix="₡">0</span><span class="stat-label">Pagos pendientes (${pendientes.length})</span></div></div>
          </div>

          <div class="two-col">
            <div class="card pad">
              <div class="card-head"><h3><i data-lucide="bar-chart-3"></i> Progreso semanal (calorías)</h3></div>
              ${chart}
            </div>
            <div class="card pad">
              <div class="card-head"><h3><i data-lucide="calendar-clock"></i> Próximas sesiones</h3></div>
              ${
                prox.length
                  ? `<ul class="list">${prox
                      .map(
                        (s) => `<li class="list-row">
                        ${avatar(clientName(data, s.clienteId), 'sm')}
                        <div class="row-main"><strong>${esc(clientName(data, s.clienteId))}</strong>
                        <span class="muted">${TM.fmtDateShort(s.fecha)} · ${esc(s.hora)} · ${esc(s.tipo)}</span></div>
                        <button class="btn btn-sm btn-ghost" data-done="${s.id}"><i data-lucide="check"></i> Completar</button>
                      </li>`
                      )
                      .join('')}</ul>`
                  : '<div class="empty">No hay sesiones próximas. Agéndelas en la sección Agenda.</div>'
              }
            </div>
          </div>

          ${
            data.retos.length
              ? `<div class="card pad"><div class="card-head"><h3><i data-lucide="target"></i> Avance de retos</h3></div>
              <div class="reto-mini-grid">${data.retos
                .map(
                  (r) => `<div class="reto-mini">
                  <div class="reto-mini-top"><strong>${esc(r.titulo)}</strong><span class="pct">${TM.progressPct(r)}%</span></div>
                  <div class="progress"><div class="progress-fill lime" data-w="${TM.progressPct(r)}"></div></div>
                  <span class="muted small">${esc(r.actualValor)} de ${esc(r.metaValor)} ${esc(r.unidad)} · ${r.clienteIds
                    .map((c) => clientName(data, c))
                    .join(', ')}</span>
                </div>`
                )
                .join('')}</div></div>`
              : ''
          }
        </div>`;

      el.querySelectorAll('.stat-num').forEach((n) => {
        TM.countUp(n, parseFloat(n.dataset.count), { prefix: n.dataset.prefix || '' });
      });
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          el.querySelectorAll('.progress-fill').forEach((f) => (f.style.width = f.dataset.w + '%'))
        )
      );
      el.querySelectorAll('[data-done]').forEach((b) =>
        b.addEventListener('click', () => {
          const s = data.sesiones.find((x) => x.id === b.dataset.done);
          if (s) s.completada = true;
          TM.persist();
          TM.toast('Sesión marcada como completada');
          V.panel.render(el, data);
        })
      );
      el.querySelectorAll('[data-qa]').forEach((b) =>
        b.addEventListener('click', () => {
          if (b.dataset.qa === 'sesion') modalSesion(data, () => V.panel.render(el, data));
          if (b.dataset.qa === 'cliente') modalCliente(data, () => V.panel.render(el, data));
          if (b.dataset.qa === 'pago') modalPago(data, () => V.panel.render(el, data));
        })
      );
      TM.icons();
    }
  };

  function modalSesion(data, onDone) {
    if (!data.clients.length) {
      TM.toast('Primero registre un cliente', 'err');
      return;
    }
    TM.openModal({
      title: 'Registrar sesión',
      body: `
        <label class="field"><span>Cliente</span>
          <select id="q-cliente">${data.clients.map((c) => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></label>
        <div class="field-row">
          <label class="field"><span>Calorías quemadas</span><input type="number" id="q-cal" value="350" min="0"></label>
          <label class="field"><span>Duración (min)</span><input type="number" id="q-dur" value="60" min="0"></label>
        </div>
        <div class="field-row">
          <label class="field"><span>Peso del día (kg, opcional)</span><input type="number" step="0.1" id="q-peso" placeholder="Ej. 84.5"></label>
          <label class="field"><span>Fecha</span><input type="date" id="q-fecha" value="${TM.todayISO()}"></label>
        </div>`,
      saveLabel: 'Guardar sesión',
      onSave(back) {
        const clienteId = back.querySelector('#q-cliente').value;
        const calorias = parseInt(back.querySelector('#q-cal').value || '0', 10);
        const duracionMin = parseInt(back.querySelector('#q-dur').value || '0', 10);
        const peso = parseFloat((back.querySelector('#q-peso').value || '').replace(',', '.'));
        const fecha = back.querySelector('#q-fecha').value || TM.todayISO();
        data.progreso.push({
          id: TM.uid(), clienteId, fecha, calorias, duracionMin,
          peso: isNaN(peso) ? null : peso, medidas: null, notas: 'Registro rápido'
        });
        if (!isNaN(peso) && peso > 0) {
          const c = clientById(data, clienteId);
          if (c) c.pesoActual = peso;
        }
        TM.persist();
        TM.toast('Sesión registrada');
        onDone && onDone();
      }
    });
  }

  function modalCliente(data, onDone, cliente) {
    const c = cliente || { nombre: '', telefono: '', objetivo: '', pesoInicial: '', pesoActual: '', notas: '', medidas: {} };
    const m = c.medidas || {};
    TM.openModal({
      title: cliente ? 'Editar cliente' : 'Nuevo cliente',
      wide: true,
      body: `
        <div class="field-row">
          <label class="field"><span>Nombre completo</span><input id="c-nombre" value="${esc(c.nombre)}" placeholder="Ej. María Solís"></label>
          <label class="field"><span>Teléfono</span><input id="c-tel" value="${esc(c.telefono)}" placeholder="8888-0000"></label>
        </div>
        <label class="field"><span>Objetivo</span><input id="c-obj" value="${esc(c.objetivo)}" placeholder="Ej. Bajar 5 kg en 2 meses"></label>
        <div class="field-row">
          <label class="field"><span>Peso inicial (kg)</span><input type="number" step="0.1" id="c-p0" value="${c.pesoInicial || ''}"></label>
          <label class="field"><span>Peso actual (kg)</span><input type="number" step="0.1" id="c-p1" value="${c.pesoActual || ''}"></label>
        </div>
        <p class="field-title">Medidas (cm)</p>
        <div class="field-row five">
          <label class="field"><span>Pecho</span><input type="number" step="0.1" id="m-pecho" value="${m.pecho ?? ''}"></label>
          <label class="field"><span>Cintura</span><input type="number" step="0.1" id="m-cintura" value="${m.cintura ?? ''}"></label>
          <label class="field"><span>Cadera</span><input type="number" step="0.1" id="m-cadera" value="${m.cadera ?? ''}"></label>
          <label class="field"><span>Brazo</span><input type="number" step="0.1" id="m-brazo" value="${m.brazo ?? ''}"></label>
          <label class="field"><span>Muslo</span><input type="number" step="0.1" id="m-muslo" value="${m.muslo ?? ''}"></label>
        </div>
        <label class="field"><span>Notas</span><textarea id="c-notas" rows="3" placeholder="Lesiones, preferencias, horarios...">${esc(c.notas)}</textarea></label>`,
      saveLabel: cliente ? 'Guardar cambios' : 'Crear cliente',
      onSave(back) {
        const nombre = back.querySelector('#c-nombre').value.trim();
        if (!nombre) {
          TM.toast('El nombre es obligatorio', 'err');
          return false;
        }
        const num = (id) => {
          const v = parseFloat((back.querySelector('#' + id).value || '').replace(',', '.'));
          return isNaN(v) ? null : v;
        };
        const payload = {
          nombre,
          telefono: back.querySelector('#c-tel').value.trim(),
          objetivo: back.querySelector('#c-obj').value.trim(),
          pesoInicial: num('c-p0') || 0,
          pesoActual: num('c-p1') || 0,
          medidas: {
            pecho: num('m-pecho'), cintura: num('m-cintura'), cadera: num('m-cadera'), brazo: num('m-brazo'), muslo: num('m-muslo')
          },
          notas: back.querySelector('#c-notas').value.trim()
        };
        if (cliente) Object.assign(cliente, payload);
        else data.clients.push(Object.assign({ id: TM.uid(), createdAt: TM.todayISO() }, payload));
        TM.persist();
        TM.toast(cliente ? 'Cliente actualizado' : 'Cliente creado');
        onDone && onDone();
      }
    });
  }

  function modalPago(data, onDone) {
    if (!data.clients.length) {
      TM.toast('Primero registre un cliente', 'err');
      return;
    }
    TM.openModal({
      title: 'Registrar pago',
      body: `
        <label class="field"><span>Cliente</span>
          <select id="p-cliente">${data.clients.map((c) => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></label>
        <div class="field-row">
          <label class="field"><span>Monto (₡)</span><input type="number" id="p-monto" value="35000" min="0"></label>
          <label class="field"><span>Estado</span><select id="p-estado"><option value="pagado">Pagado</option><option value="pendiente">Pendiente</option></select></label>
        </div>
        <div class="field-row">
          <label class="field"><span>Método</span><select id="p-metodo"><option>Efectivo</option><option>SINPE Móvil</option><option>Transferencia</option></select></label>
          <label class="field"><span>Fecha</span><input type="date" id="p-fecha" value="${TM.todayISO()}"></label>
        </div>
        <label class="field"><span>Concepto</span><input id="p-concepto" value="Mensualidad"></label>`,
      saveLabel: 'Registrar pago',
      onSave(back) {
        const monto = parseInt(back.querySelector('#p-monto').value || '0', 10);
        if (!monto) {
          TM.toast('Ingrese un monto válido', 'err');
          return false;
        }
        data.pagos.push({
          id: TM.uid(),
          clienteId: back.querySelector('#p-cliente').value,
          monto,
          metodo: back.querySelector('#p-metodo').value,
          estado: back.querySelector('#p-estado').value,
          fecha: back.querySelector('#p-fecha').value || TM.todayISO(),
          concepto: back.querySelector('#p-concepto').value.trim() || 'Mensualidad'
        });
        TM.persist();
        TM.toast('Pago registrado');
        onDone && onDone();
      }
    });
  }

  V.clientes = {
    title: 'Clientes',
    render(el, data) {
      el.innerHTML = `
        <div class="view-toolbar card">
          <div class="search"><i data-lucide="search"></i><input id="cli-search" placeholder="Buscar cliente por nombre u objetivo..."></div>
          <button class="btn btn-primary" id="cli-new"><i data-lucide="user-plus"></i> Nuevo cliente</button>
        </div>
        <div id="cli-list" class="stagger"></div>`;

      const list = el.querySelector('#cli-list');
      const search = el.querySelector('#cli-search');
      const draw = (q) => {
        const term = (q || '').toLowerCase();
        const rows = data.clients.filter(
          (c) => c.nombre.toLowerCase().includes(term) || (c.objetivo || '').toLowerCase().includes(term)
        );
        list.innerHTML = rows.length
          ? rows
              .map(
                (c) => `
            <div class="client-row card" data-id="${c.id}">
              ${avatar(c.nombre)}
              <div class="row-main">
                <strong>${esc(c.nombre)}</strong>
                <span class="muted">${esc(c.objetivo || 'Sin objetivo definido')}</span>
              </div>
              <div class="client-peso">
                <span class="muted small">Peso</span>
                <strong>${c.pesoActual ? c.pesoActual + ' kg' : '—'}</strong>
                ${
                  c.pesoInicial && c.pesoActual
                    ? `<span class="delta ${c.pesoActual <= c.pesoInicial ? 'down' : 'up'}">${
                        c.pesoActual <= c.pesoInicial ? '▼' : '▲'
                      } ${Math.abs(+(c.pesoActual - c.pesoInicial).toFixed(1))} kg</span>`
                    : ''
                }
              </div>
              <div class="row-actions">
                ${c.telefono ? `<a class="icon-btn wa" href="${whatsappLink(c.telefono, c.nombre)}" target="_blank" rel="noopener" title="Abrir WhatsApp"><i data-lucide="message-circle"></i></a>` : ''}
                <button class="btn btn-sm btn-ghost" data-edit="${c.id}"><i data-lucide="pencil"></i> Ficha</button>
              </div>
            </div>`
              )
              .join('')
          : `<div class="empty card"><i data-lucide="user-search"></i><p>No se encontraron clientes.</p></div>`;
        TM.icons();
        list.querySelectorAll('[data-edit]').forEach((b) =>
          b.addEventListener('click', () => {
            const c = clientById(data, b.dataset.edit);
            modalFicha(data, c, () => draw(search.value));
          })
        );
      };
      draw('');
      search.addEventListener('input', (e) => draw(e.target.value));
      el.querySelector('#cli-new').addEventListener('click', () => modalCliente(data, () => V.clientes.render(el, data)));
      TM.icons();
    }
  };

  function modalFicha(data, c, onDone) {
    const historial = data.progreso
      .filter((p) => p.clienteId === c.id)
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .slice(0, 5);
    const rutinas = data.rutinas.filter((r) => r.clienteIds.includes(c.id));
    const retos = data.retos.filter((r) => r.clienteIds.includes(c.id));
    const m = c.medidas || {};
    const back = TM.openModal({
      title: 'Ficha de cliente',
      wide: true,
      body: `
        <div class="ficha-head">
          ${avatar(c.nombre, 'lg')}
          <div>
            <h3 class="ficha-nombre">${esc(c.nombre)}</h3>
            <p class="muted">${esc(c.objetivo || 'Sin objetivo')} · Cliente desde ${TM.fmtDate(c.createdAt)}</p>
          </div>
          ${c.telefono ? `<a class="btn btn-whatsapp" href="${whatsappLink(c.telefono, c.nombre)}" target="_blank" rel="noopener"><i data-lucide="message-circle"></i> WhatsApp</a>` : ''}
        </div>
        <div class="ficha-grid">
          <div class="mini-stat"><span>Teléfono</span><strong>${esc(c.telefono || '—')}</strong></div>
          <div class="mini-stat"><span>Peso inicial</span><strong>${c.pesoInicial ? c.pesoInicial + ' kg' : '—'}</strong></div>
          <div class="mini-stat"><span>Peso actual</span><strong>${c.pesoActual ? c.pesoActual + ' kg' : '—'}</strong></div>
          <div class="mini-stat"><span>Cambio</span><strong>${c.pesoInicial && c.pesoActual ? (c.pesoActual - c.pesoInicial > 0 ? '+' : '') + (c.pesoActual - c.pesoInicial).toFixed(1) + ' kg' : '—'}</strong></div>
        </div>
        <p class="field-title">Medidas actuales (cm)</p>
        <div class="ficha-grid">
          <div class="mini-stat"><span>Pecho</span><strong>${m.pecho ?? '—'}</strong></div>
          <div class="mini-stat"><span>Cintura</span><strong>${m.cintura ?? '—'}</strong></div>
          <div class="mini-stat"><span>Cadera</span><strong>${m.cadera ?? '—'}</strong></div>
          <div class="mini-stat"><span>Brazo</span><strong>${m.brazo ?? '—'}</strong></div>
          <div class="mini-stat"><span>Muslo</span><strong>${m.muslo ?? '—'}</strong></div>
        </div>
        <p class="field-title">Rutinas asignadas</p>
        ${rutinas.length ? rutinas.map((r) => `<span class="chip"><i data-lucide="dumbbell"></i>${esc(r.nombre)}</span>`).join(' ') : '<p class="muted small">Sin rutinas asignadas.</p>'}
        <p class="field-title">Retos activos</p>
        ${retos.length ? retos.map((r) => `<span class="chip lime-chip"><i data-lucide="target"></i>${esc(r.titulo)} · ${TM.progressPct(r)}%</span>`).join(' ') : '<p class="muted small">Sin retos.</p>'}
        <p class="field-title">Últimos registros</p>
        ${
          historial.length
            ? `<table class="table"><thead><tr><th>Fecha</th><th>Peso</th><th>Calorías</th></tr></thead><tbody>
            ${historial
              .map(
                (p) => `<tr><td>${TM.fmtDateShort(p.fecha)}</td><td>${p.peso ?? '—'} kg</td><td>${p.calorias ?? '—'}</td></tr>`
              )
              .join('')}</tbody></table>`
            : '<p class="muted small">Sin registros de progreso.</p>'
        }
        ${c.notas ? `<p class="field-title">Notas</p><p class="notas-box">${esc(c.notas)}</p>` : ''}`,
      saveLabel: 'Editar datos',
      onSave: () => {
        back.closeModal();
        modalCliente(data, onDone, c);
        return false;
      }
    });
    const del = document.createElement('button');
    del.className = 'btn btn-danger-ghost';
    del.innerHTML = '<i data-lucide="trash-2"></i> Eliminar cliente';
    del.addEventListener('click', () => {
      back.closeModal();
      TM.confirm(`¿Eliminar a ${c.nombre}? Se borrarán sus registros de progreso.`, () => {
        data.clients = data.clients.filter((x) => x.id !== c.id);
        data.progreso = data.progreso.filter((p) => p.clienteId !== c.id);
        data.rutinas.forEach((r) => (r.clienteIds = r.clienteIds.filter((x) => x !== c.id)));
        data.retos.forEach((r) => (r.clienteIds = r.clienteIds.filter((x) => x !== c.id)));
        TM.persist();
        TM.toast('Cliente eliminado');
        onDone && onDone();
      });
    });
    back.querySelector('.modal-foot').prepend(del);
    TM.icons();
  }

  V.rutinas = {
    title: 'Rutinas',
    render(el, data) {
      el.innerHTML = `
        <div class="view-toolbar card">
          <h2><i data-lucide="dumbbell"></i> Mis rutinas</h2>
          <button class="btn btn-primary" id="rut-new"><i data-lucide="plus"></i> Nueva rutina</button>
        </div>
        <div class="stagger" id="rut-list">
        ${
          data.rutinas.length
            ? data.rutinas
                .map(
                  (r) => `
          <div class="card pad rutina-card">
            <div class="card-head">
              <h3>${esc(r.nombre)}</h3>
              <div class="row-actions">
                <button class="btn btn-sm btn-ghost" data-assign="${r.id}"><i data-lucide="users"></i> Asignar</button>
                <button class="btn btn-sm btn-ghost" data-dup="${r.id}"><i data-lucide="copy"></i> Duplicar</button>
                <button class="btn btn-sm btn-ghost" data-editr="${r.id}"><i data-lucide="pencil"></i> Editar</button>
                <button class="icon-btn" data-delr="${r.id}" title="Eliminar"><i data-lucide="trash-2"></i></button>
              </div>
            </div>
            <div class="dias-chips">${r.dias.map((d) => `<span class="chip">${esc(d.dia)}</span>`).join('')}</div>
            <div class="ej-grid">
              ${r.dias
                .map(
                  (d) => `<div class="dia-block">
                    <p class="dia-title">${esc(d.dia)}</p>
                    <ul class="ej-list">${d.ejercicios
                      .map(
                        (e) => `<li><span>${esc(e.nombre)}</span><span class="muted">${e.series} × ${esc(e.reps)}</span></li>`
                      )
                      .join('')}</ul>
                  </div>`
                )
                .join('')}
            </div>
            <p class="muted small">
              <i data-lucide="users" class="inline-ic"></i>
              Asignada a: ${r.clienteIds.length ? r.clienteIds.map((c) => clientName(data, c)).join(', ') : 'nadie'}
            </p>
          </div>`
                )
                .join('')
            : '<div class="empty card"><i data-lucide="clipboard-list"></i><p>Aún no hay rutinas. Cree la primera.</p></div>'
        }
        </div>`;

      el.querySelector('#rut-new').addEventListener('click', () => modalRutina(data, () => V.rutinas.render(el, data)));
      el.querySelectorAll('[data-assign]').forEach((b) =>
        b.addEventListener('click', () => {
          const r = data.rutinas.find((x) => x.id === b.dataset.assign);
          TM.openModal({
            title: `Asignar "${r.nombre}"`,
            body: `<p class="muted small">Seleccione uno o varios clientes:</p>${TM.clientOptions(data, r.clienteIds)}`,
            saveLabel: 'Asignar',
            onSave(back) {
              r.clienteIds = TM.selectedClientIds(back);
              TM.persist();
              TM.toast('Rutina asignada');
              V.rutinas.render(el, data);
            }
          });
        })
      );
      el.querySelectorAll('[data-dup]').forEach((b) =>
        b.addEventListener('click', () => {
          const r = data.rutinas.find((x) => x.id === b.dataset.dup);
          const copia = JSON.parse(JSON.stringify(r));
          copia.id = TM.uid();
          copia.nombre = r.nombre + ' (copia)';
          copia.clienteIds = [];
          data.rutinas.push(copia);
          TM.persist();
          TM.toast('Rutina duplicada');
          V.rutinas.render(el, data);
        })
      );
      el.querySelectorAll('[data-editr]').forEach((b) =>
        b.addEventListener('click', () => {
          const r = data.rutinas.find((x) => x.id === b.dataset.editr);
          modalRutina(data, () => V.rutinas.render(el, data), r);
        })
      );
      el.querySelectorAll('[data-delr]').forEach((b) =>
        b.addEventListener('click', () => {
          const r = data.rutinas.find((x) => x.id === b.dataset.delr);
          TM.confirm(`¿Eliminar la rutina "${r.nombre}"?`, () => {
            data.rutinas = data.rutinas.filter((x) => x.id !== r.id);
            TM.persist();
            TM.toast('Rutina eliminada');
            V.rutinas.render(el, data);
          });
        })
      );
      TM.icons();
    }
  };

  function modalRutina(data, onDone, rutina) {
    const r = rutina
      ? JSON.parse(JSON.stringify(rutina))
      : { nombre: '', dias: [{ dia: 'Lunes', ejercicios: [{ nombre: '', series: 3, reps: '12' }] }], clienteIds: [] };
    const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const back = TM.openModal({
      title: rutina ? 'Editar rutina' : 'Nueva rutina',
      wide: true,
      body: `
        <label class="field"><span>Nombre de la rutina</span><input id="r-nombre" value="${esc(r.nombre)}" placeholder="Ej. Full Body Principiante"></label>
        <div id="r-dias"></div>
        <button type="button" class="btn btn-ghost btn-sm" id="r-add-day"><i data-lucide="plus"></i> Agregar día</button>
        <p class="field-title">Asignar a clientes</p>
        <div class="checks-grid">${TM.clientOptions(data, r.clienteIds)}</div>`,
      saveLabel: 'Guardar rutina',
      onSave(back) {
        const nombre = back.querySelector('#r-nombre').value.trim();
        if (!nombre) {
          TM.toast('Ponga un nombre a la rutina', 'err');
          return false;
        }
        const dias = [];
        back.querySelectorAll('.r-day').forEach((d) => {
          const dia = d.querySelector('.r-day-name').value;
          const ejercicios = [];
          d.querySelectorAll('.r-ej').forEach((row) => {
            const nombreEj = row.querySelector('.r-ej-nombre').value.trim();
            if (!nombreEj) return;
            ejercicios.push({
              nombre: nombreEj,
              series: parseInt(row.querySelector('.r-ej-series').value || '3', 10),
              reps: row.querySelector('.r-ej-reps').value.trim() || '12'
            });
          });
          if (ejercicios.length) dias.push({ dia, ejercicios });
        });
        if (!dias.length) {
          TM.toast('Agregue al menos un ejercicio', 'err');
          return false;
        }
        const clienteIds = TM.selectedClientIds(back);
        if (rutina) {
          rutina.nombre = nombre;
          rutina.dias = dias;
          rutina.clienteIds = clienteIds;
        } else {
          data.rutinas.push({ id: TM.uid(), nombre, dias, clienteIds });
        }
        TM.persist();
        TM.toast('Rutina guardada');
        onDone && onDone();
      }
    });

    const diasRoot = back.querySelector('#r-dias');
    const addDay = (d) => {
      const div = document.createElement('div');
      div.className = 'r-day card-lite';
      div.innerHTML = `
        <div class="r-day-head">
          <select class="r-day-name">${DIAS.map((x) => `<option ${x === d.dia ? 'selected' : ''}>${x}</option>`).join('')}</select>
          <button type="button" class="icon-btn r-del-day" title="Quitar día"><i data-lucide="x"></i></button>
        </div>
        <div class="r-ejs"></div>
        <button type="button" class="btn btn-sm btn-ghost r-add-ej"><i data-lucide="plus"></i> Ejercicio</button>`;
      const ejs = div.querySelector('.r-ejs');
      const addEj = (e) => {
        const row = document.createElement('div');
        row.className = 'r-ej';
        row.innerHTML = `
          <input class="r-ej-nombre" placeholder="Ejercicio" value="${esc(e.nombre || '')}">
          <input type="number" class="r-ej-series" min="1" value="${e.series || 3}">
          <input class="r-ej-reps" placeholder="Reps" value="${esc(e.reps || '12')}">
          <button type="button" class="icon-btn r-del-ej"><i data-lucide="x"></i></button>`;
        row.querySelector('.r-del-ej').addEventListener('click', () => row.remove());
        ejs.appendChild(row);
      };
      (d.ejercicios || []).forEach(addEj);
      div.querySelector('.r-add-ej').addEventListener('click', () => addEj({}));
      div.querySelector('.r-del-day').addEventListener('click', () => div.remove());
      diasRoot.appendChild(div);
      TM.icons();
    };
    r.dias.forEach(addDay);
    back.querySelector('#r-add-day').addEventListener('click', () => addDay({ dia: 'Lunes', ejercicios: [{}] }));
    TM.icons();
  }

  V.retos = {
    title: 'Retos',
    render(el, data) {
      const today = TM.todayISO();
      el.innerHTML = `
        <div class="view-toolbar card">
          <h2><i data-lucide="target"></i> Retos físicos</h2>
          <button class="btn btn-primary" id="ret-new"><i data-lucide="plus"></i> Nuevo reto</button>
        </div>
        <div class="stagger" id="ret-list">
        ${
          data.retos.length
            ? data.retos
                .map((r) => {
                  const pct = TM.progressPct(r);
                  const diasRest = TM.daysBetween(today, r.fin);
                  const activo = r.fin >= today;
                  return `
          <div class="card pad reto-card">
            <div class="card-head">
              <div>
                <h3>${esc(r.titulo)}</h3>
                <p class="muted small">${esc(r.meta)}</p>
              </div>
              <span class="badge ${activo ? 'badge-blue' : 'badge-gray'}">${activo ? 'En curso' : 'Finalizado'}</span>
            </div>
            <div class="reto-progress">
              <div class="progress big"><div class="progress-fill lime" data-w="${pct}"></div></div>
              <div class="reto-progress-labels">
                <strong class="pct-big">${pct}%</strong>
                <span class="muted small">${esc(r.actualValor)} / ${esc(r.metaValor)} ${esc(r.unidad)}</span>
                <span class="muted small">${activo ? `${diasRest} días restantes` : 'Terminó el ' + TM.fmtDate(r.fin)}</span>
              </div>
            </div>
            <p class="muted small">${TM.fmtDate(r.inicio)} → ${TM.fmtDate(r.fin)}</p>
            <div class="chips-wrap">${r.clienteIds.map((c) => `<span class="chip">${esc(clientName(data, c))}</span>`).join('')}</div>
            <div class="row-actions reto-actions">
              <button class="btn btn-sm btn-primary" data-adv="${r.id}"><i data-lucide="chevrons-up"></i> Actualizar avance</button>
              <button class="btn btn-sm btn-ghost" data-editret="${r.id}"><i data-lucide="pencil"></i> Editar</button>
              <button class="icon-btn" data-delret="${r.id}" title="Eliminar"><i data-lucide="trash-2"></i></button>
            </div>
          </div>`;
                })
                .join('')
            : '<div class="empty card"><i data-lucide="trophy"></i><p>Cree su primer reto para motivar a sus clientes.</p></div>'
        }
        </div>`;
      el.querySelector('#ret-new').addEventListener('click', () => modalReto(data, () => V.retos.render(el, data)));
      el.querySelectorAll('[data-adv]').forEach((b) =>
        b.addEventListener('click', () => {
          const r = data.retos.find((x) => x.id === b.dataset.adv);
          TM.openModal({
            title: `Avance: ${r.titulo}`,
            body: `<label class="field"><span>Valor actual (${esc(r.unidad)}) — meta ${esc(r.metaValor)}</span>
              <input type="number" step="0.1" id="adv-val" value="${r.actualValor}"></label>`,
            saveLabel: 'Actualizar',
            onSave(back2) {
              const v = parseFloat(back2.querySelector('#adv-val').value.replace(',', '.'));
              if (isNaN(v)) {
                TM.toast('Ingrese un valor válido', 'err');
                return false;
              }
              r.actualValor = v;
              TM.persist();
              TM.toast(v >= r.metaValor ? '¡Reto completado! 🎉' : 'Avance actualizado');
              V.retos.render(el, data);
            }
          });
        })
      );
      el.querySelectorAll('[data-editret]').forEach((b) =>
        b.addEventListener('click', () => {
          const r = data.retos.find((x) => x.id === b.dataset.editret);
          modalReto(data, () => V.retos.render(el, data), r);
        })
      );
      el.querySelectorAll('[data-delret]').forEach((b) =>
        b.addEventListener('click', () => {
          const r = data.retos.find((x) => x.id === b.dataset.delret);
          TM.confirm(`¿Eliminar el reto "${r.titulo}"?`, () => {
            data.retos = data.retos.filter((x) => x.id !== r.id);
            TM.persist();
            TM.toast('Reto eliminado');
            V.retos.render(el, data);
          });
        })
      );
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          el.querySelectorAll('.progress-fill').forEach((f) => (f.style.width = f.dataset.w + '%'))
        )
      );
      TM.icons();
    }
  };

  function modalReto(data, onDone, reto) {
    const r = reto || { titulo: '', meta: '', metaValor: '', actualValor: 0, unidad: 'kg', inicio: TM.todayISO(), fin: TM.addDays(TM.todayISO(), 30), clienteIds: [] };
    TM.openModal({
      title: reto ? 'Editar reto' : 'Nuevo reto',
      wide: true,
      body: `
        <label class="field"><span>Título</span><input id="rt-titulo" value="${esc(r.titulo)}" placeholder="Ej. Bajar 5 kg en 30 días"></label>
        <label class="field"><span>Descripción de la meta</span><input id="rt-meta" value="${esc(r.meta)}" placeholder="Ej. Perder 5 kg con 3 sesiones semanales"></label>
        <div class="field-row">
          <label class="field"><span>Meta numérica</span><input type="number" step="0.1" id="rt-metaV" value="${r.metaValor}"></label>
          <label class="field"><span>Unidad</span><input id="rt-unidad" value="${esc(r.unidad)}" placeholder="kg, sesiones, km..."></label>
          <label class="field"><span>Avance actual</span><input type="number" step="0.1" id="rt-actual" value="${r.actualValor}"></label>
        </div>
        <div class="field-row">
          <label class="field"><span>Fecha de inicio</span><input type="date" id="rt-inicio" value="${r.inicio}"></label>
          <label class="field"><span>Fecha de fin</span><input type="date" id="rt-fin" value="${r.fin}"></label>
        </div>
        <p class="field-title">Participantes</p>
        <div class="checks-grid">${TM.clientOptions(data, r.clienteIds)}</div>`,
      saveLabel: 'Guardar reto',
      onSave(back) {
        const titulo = back.querySelector('#rt-titulo').value.trim();
        const metaValor = parseFloat((back.querySelector('#rt-metaV').value || '').replace(',', '.'));
        if (!titulo || isNaN(metaValor) || metaValor <= 0) {
          TM.toast('Complete título y meta numérica', 'err');
          return false;
        }
        const num = (id) => parseFloat((back.querySelector('#' + id).value || '').replace(',', '.')) || 0;
        const payload = {
          titulo,
          meta: back.querySelector('#rt-meta').value.trim(),
          metaValor,
          actualValor: num('rt-actual'),
          unidad: back.querySelector('#rt-unidad').value.trim() || 'unidades',
          inicio: back.querySelector('#rt-inicio').value,
          fin: back.querySelector('#rt-fin').value,
          clienteIds: TM.selectedClientIds(back)
        };
        if (reto) Object.assign(reto, payload);
        else data.retos.push(Object.assign({ id: TM.uid() }, payload));
        TM.persist();
        TM.toast('Reto guardado');
        onDone && onDone();
      }
    });
  }

  V.progreso = {
    title: 'Progreso',
    render(el, data) {
      if (!data.clients.length) {
        el.innerHTML = '<div class="empty card"><i data-lucide="trending-up"></i><p>Registre un cliente para llevar su progreso.</p></div>';
        TM.icons();
        return;
      }
      const selId = data.clients[0].id;
      el.innerHTML = `
        <div class="view-toolbar card">
          <h2><i data-lucide="trending-up"></i> Progreso</h2>
          <select id="pg-cliente" class="select-inline">${data.clients
            .map((c) => `<option value="${c.id}">${esc(c.nombre)}</option>`)
            .join('')}</select>
        </div>
        <div id="pg-body"></div>`;
      el.querySelector('#pg-cliente').addEventListener('change', (e) =>
        drawDetalle(el.querySelector('#pg-body'), data, e.target.value)
      );
      drawDetalle(el.querySelector('#pg-body'), data, selId);
      TM.icons();
    }
  };

  function drawDetalle(body, data, clienteId) {
    const c = clientById(data, clienteId);
    const regs = data.progreso
      .filter((p) => p.clienteId === clienteId)
      .sort((a, b) => a.fecha.localeCompare(b.fecha));
    const fotos = data.fotos.filter((f) => f.clienteId === clienteId).sort((a, b) => b.fecha.localeCompare(a.fecha));
    const last = regs[regs.length - 1];
    const mes = TM.addDays(TM.todayISO(), -30);
    const calMes = regs.filter((r) => r.fecha >= mes).reduce((s, r) => s + (r.calorias || 0), 0);

    body.innerHTML = `
      <div class="stagger">
        <div class="stats-grid">
          <div class="stat-card card"><div class="stat-icon blue"><i data-lucide="scale"></i></div>
            <div><span class="stat-num">${last && last.peso ? last.peso + ' kg' : '—'}</span><span class="stat-label">Peso actual</span></div></div>
          <div class="stat-card card"><div class="stat-icon ${c.pesoActual <= c.pesoInicial ? 'lime' : 'amber'}"><i data-lucide="move-vertical"></i></div>
            <div><span class="stat-num">${c.pesoInicial && c.pesoActual ? (c.pesoActual - c.pesoInicial > 0 ? '+' : '') + (c.pesoActual - c.pesoInicial).toFixed(1) + ' kg' : '—'}</span><span class="stat-label">Cambio total</span></div></div>
          <div class="stat-card card"><div class="stat-icon violet"><i data-lucide="flame"></i></div>
            <div><span class="stat-num" data-count="${calMes}">0</span><span class="stat-label">Calorías (30 días)</span></div></div>
          <div class="stat-card card"><div class="stat-icon blue"><i data-lucide="activity"></i></div>
            <div><span class="stat-num" data-count="${regs.length}">0</span><span class="stat-label">Sesiones registradas</span></div></div>
        </div>

        <div class="two-col">
          <div class="card pad">
            <div class="card-head"><h3><i data-lucide="line-chart"></i> Evolución del peso</h3></div>
            ${
              regs.length > 1
                ? TM.lineChart(
                    regs.map((r) => ({ x: TM.fmtDateShort(r.fecha), y: r.peso || 0 })),
                    { gradId: 'pg', gradColor: '#2563EB' }
                  )
                : '<div class="empty">Registre al menos dos pesos para ver la gráfica.</div>'
            }
          </div>
          <div class="card pad">
            <div class="card-head"><h3><i data-lucide="plus-circle"></i> Registrar sesión</h3></div>
            <form id="pg-form" class="form-stack">
              <div class="field-row">
                <label class="field"><span>Fecha</span><input type="date" id="n-fecha" value="${TM.todayISO()}"></label>
                <label class="field"><span>Peso (kg)</span><input type="number" step="0.1" id="n-peso" placeholder="Ej. 84.5"></label>
              </div>
              <div class="field-row">
                <label class="field"><span>Calorías quemadas</span><input type="number" id="n-cal" placeholder="Ej. 420"></label>
                <label class="field"><span>Duración (min)</span><input type="number" id="n-dur" placeholder="Ej. 60"></label>
              </div>
              <p class="field-title">Medidas del día (cm, opcional)</p>
              <div class="field-row five">
                <label class="field"><span>Pecho</span><input type="number" step="0.1" id="n-pecho"></label>
                <label class="field"><span>Cintura</span><input type="number" step="0.1" id="n-cintura"></label>
                <label class="field"><span>Cadera</span><input type="number" step="0.1" id="n-cadera"></label>
                <label class="field"><span>Brazo</span><input type="number" step="0.1" id="n-brazo"></label>
                <label class="field"><span>Muslo</span><input type="number" step="0.1" id="n-muslo"></label>
              </div>
              <label class="field"><span>Notas de la sesión</span><textarea id="n-notas" rows="2" placeholder="Cómo le fue al cliente..."></textarea></label>
              <button type="submit" class="btn btn-primary" id="n-save"><i data-lucide="save"></i> Guardar registro</button>
            </form>
          </div>
        </div>

        <div class="card pad">
          <div class="card-head"><h3><i data-lucide="history"></i> Historial</h3></div>
          ${
            regs.length
              ? `<div class="table-wrap"><table class="table">
            <thead><tr><th>Fecha</th><th>Peso</th><th>Calorías</th><th>Duración</th><th>Medidas</th><th>Notas</th><th></th></tr></thead>
            <tbody>${regs
              .slice()
              .reverse()
              .map(
                (p) => `<tr>
                <td>${TM.fmtDateShort(p.fecha)}</td>
                <td>${p.peso != null ? p.peso + ' kg' : '—'}</td>
                <td>${p.calorias ?? '—'}</td>
                <td>${p.duracionMin ? p.duracionMin + ' min' : '—'}</td>
                <td>${p.medidas ? `Cintura ${p.medidas.cintura ?? '—'} · Brazo ${p.medidas.brazo ?? '—'}` : '—'}</td>
                <td class="td-notas">${esc(p.notas || '—')}</td>
                <td><button class="icon-btn" data-delp="${p.id}" title="Eliminar"><i data-lucide="trash-2"></i></button></td>
              </tr>`
              )
              .join('')}</tbody></table></div>`
              : '<div class="empty">Sin registros todavía.</div>'
          }
        </div>

        <div class="card pad">
          <div class="card-head">
            <h3><i data-lucide="image"></i> Fotos de progreso</h3>
            <label class="btn btn-ghost btn-sm file-btn"><i data-lucide="upload"></i> Agregar foto
              <input type="file" id="foto-input" accept="image/*" hidden></label>
          </div>
          ${
            fotos.length
              ? `<div class="fotos-grid">${fotos
                  .map(
                    (f) => `<div class="foto-item">
                  <img src="${f.dataUrl}" alt="Progreso ${TM.fmtDateShort(f.fecha)}">
                  <div class="foto-info"><span>${TM.fmtDateShort(f.fecha)}${f.peso ? ' · ' + f.peso + ' kg' : ''}</span>
                  <button class="icon-btn" data-delf="${f.id}"><i data-lucide="trash-2"></i></button></div>
                </div>`
                  )
                  .join('')}</div>`
              : '<div class="empty">Aún no hay fotos. Suba la primera para comparar avances.</div>'
          }
        </div>
      </div>`;

    body.querySelectorAll('.stat-num[data-count]').forEach((n) => TM.countUp(n, parseFloat(n.dataset.count)));

    body.querySelector('#pg-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const num = (id) => {
        const v = parseFloat((body.querySelector('#' + id).value || '').replace(',', '.'));
        return isNaN(v) ? null : v;
      };
      const peso = num('n-peso');
      const calorias = num('n-cal');
      if (peso == null && calorias == null) {
        TM.toast('Ingrese peso o calorías', 'err');
        return;
      }
      const medidas = {};
      ['pecho', 'cintura', 'cadera', 'brazo', 'muslo'].forEach((k) => {
        const v = num('n-' + k);
        if (v != null) medidas[k] = v;
      });
      data.progreso.push({
        id: TM.uid(),
        clienteId,
        fecha: body.querySelector('#n-fecha').value || TM.todayISO(),
        peso,
        calorias,
        duracionMin: num('n-dur'),
        medidas: Object.keys(medidas).length ? medidas : null,
        notas: body.querySelector('#n-notas').value.trim()
      });
      if (peso != null) c.pesoActual = peso;
      if (medidas.cintura != null) c.medidas = Object.assign({}, c.medidas, medidas);
      TM.persist();
      TM.toast('Registro guardado');
      drawDetalle(body, data, clienteId);
    });

    body.querySelectorAll('[data-delp]').forEach((b) =>
      b.addEventListener('click', () => {
        data.progreso = data.progreso.filter((p) => p.id !== b.dataset.delp);
        TM.persist();
        TM.toast('Registro eliminado');
        drawDetalle(body, data, clienteId);
      })
    );

    body.querySelector('#foto-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const max = 400;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          data.fotos.push({
            id: TM.uid(),
            clienteId,
            fecha: TM.todayISO(),
            peso: clientById(data, clienteId).pesoActual,
            dataUrl: canvas.toDataURL('image/jpeg', 0.75)
          });
          TM.persist();
          TM.toast('Foto agregada');
          drawDetalle(body, data, clienteId);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    body.querySelectorAll('[data-delf]').forEach((b) =>
      b.addEventListener('click', () => {
        data.fotos = data.fotos.filter((f) => f.id !== b.dataset.delf);
        TM.persist();
        TM.toast('Foto eliminada');
        drawDetalle(body, data, clienteId);
      })
    );
    TM.icons();
  }

  V.agenda = {
    title: 'Agenda',
    render(el, data) {
      const now = new Date();
      const state = { y: now.getFullYear(), m: now.getMonth(), sel: TM.todayISO() };
      const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

      const draw = () => {
        const first = new Date(state.y, state.m, 1);
        const offset = (first.getDay() + 6) % 7;
        const daysInMonth = new Date(state.y, state.m + 1, 0).getDate();
        const today = TM.todayISO();
        const cells = [];
        for (let i = 0; i < offset; i++) cells.push('<div class="cal-cell empty-cell"></div>');
        for (let d = 1; d <= daysInMonth; d++) {
          const iso = `${state.y}-${String(state.m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const ses = data.sesiones.filter((s) => s.fecha === iso);
          cells.push(`
            <button class="cal-cell ${iso === state.sel ? 'sel' : ''} ${iso === today ? 'today' : ''}" data-day="${iso}">
              <span class="cal-num">${d}</span>
              <span class="cal-dots">${ses
                .slice(0, 3)
                .map((s) => `<i class="cal-dot ${s.completada ? 'done' : ''}"></i>`)
                .join('')}</span>
            </button>`);
        }

        const delDia = data.sesiones
          .filter((s) => s.fecha === state.sel)
          .sort((a, b) => a.hora.localeCompare(b.hora));
        const upcoming = data.sesiones
          .filter((s) => !s.completada && s.fecha >= today)
          .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
          .slice(0, 5);
        const hoySes = data.sesiones.filter((s) => s.fecha === today && !s.completada);

        el.innerHTML = `
          ${hoySes.length ? `<div class="reminder-banner card"><i data-lucide="bell-ring"></i>
            <span><strong>Recordatorio:</strong> ${hoySes.length} sesión${hoySes.length > 1 ? 'es' : ''} hoy — ${hoySes
              .map((s) => `${clientName(data, s.clienteId)} ${s.hora}`)
              .join(', ')}</span></div>` : ''}
          <div class="agenda-grid">
            <div class="card pad">
              <div class="cal-head">
                <button class="icon-btn" id="cal-prev" title="Mes anterior"><i data-lucide="chevron-left"></i></button>
                <h3 class="cal-title">${MESES[state.m]} ${state.y}</h3>
                <button class="icon-btn" id="cal-next" title="Mes siguiente"><i data-lucide="chevron-right"></i></button>
              </div>
              <div class="cal-weekdays">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => `<span>${d}</span>`).join('')}</div>
              <div class="cal-days">${cells.join('')}</div>
              <button class="btn btn-primary btn-sm" id="ses-new"><i data-lucide="plus"></i> Nueva sesión</button>
            </div>
            <div class="card pad">
              <div class="card-head"><h3><i data-lucide="calendar-check"></i> Sesiones del ${TM.fmtDate(state.sel)}</h3></div>
              ${
                delDia.length
                  ? `<ul class="list">${delDia
                      .map(
                        (s) => `<li class="list-row ${s.completada ? 'row-done' : ''}">
                      <span class="hora">${esc(s.hora)}</span>
                      <div class="row-main"><strong>${esc(clientName(data, s.clienteId))}</strong>
                      <span class="muted small">${esc(s.tipo)}${s.notas ? ' · ' + esc(s.notas) : ''}</span></div>
                      ${
                        s.completada
                          ? '<span class="badge badge-green">Hecha</span>'
                          : `<button class="btn btn-sm btn-ghost" data-done="${s.id}"><i data-lucide="check"></i></button>
                             <button class="icon-btn" data-dels="${s.id}"><i data-lucide="trash-2"></i></button>`
                      }
                    </li>`
                      )
                      .join('')}</ul>`
                  : '<div class="empty">No hay sesiones este día.</div>'
              }
              <div class="card-head next-up"><h3><i data-lucide="clock"></i> Próximas</h3></div>
              ${
                upcoming.length
                  ? `<ul class="list">${upcoming
                      .map(
                        (s) => `<li class="list-row">
                      ${avatar(clientName(data, s.clienteId), 'sm')}
                      <div class="row-main"><strong>${esc(clientName(data, s.clienteId))}</strong>
                      <span class="muted small">${TM.fmtDateShort(s.fecha)} · ${esc(s.hora)}</span></div>
                    </li>`
                      )
                      .join('')}</ul>`
                  : '<div class="empty">Nada agendado.</div>'
              }
            </div>
          </div>`;

        el.querySelector('#cal-prev').addEventListener('click', () => {
          state.m--;
          if (state.m < 0) { state.m = 11; state.y--; }
          draw();
        });
        el.querySelector('#cal-next').addEventListener('click', () => {
          state.m++;
          if (state.m > 11) { state.m = 0; state.y++; }
          draw();
        });
        el.querySelectorAll('[data-day]').forEach((b) =>
          b.addEventListener('click', () => { state.sel = b.dataset.day; draw(); })
        );
        el.querySelector('#ses-new').addEventListener('click', () => modalAgendar(data, state.sel, draw));
        el.querySelectorAll('[data-done]').forEach((b) =>
          b.addEventListener('click', () => {
            const s = data.sesiones.find((x) => x.id === b.dataset.done);
            if (s) s.completada = true;
            TM.persist();
            TM.toast('Sesión completada');
            draw();
          })
        );
        el.querySelectorAll('[data-dels]').forEach((b) =>
          b.addEventListener('click', () => {
            data.sesiones = data.sesiones.filter((x) => x.id !== b.dataset.dels);
            TM.persist();
            TM.toast('Sesión eliminada');
            draw();
          })
        );
        TM.icons();
      };
      draw();
    }
  };

  function modalAgendar(data, fecha, onDone) {
    if (!data.clients.length) {
      TM.toast('Primero registre un cliente', 'err');
      return;
    }
    TM.openModal({
      title: 'Agendar sesión',
      body: `
        <label class="field"><span>Cliente</span>
          <select id="s-cliente">${data.clients.map((c) => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></label>
        <div class="field-row">
          <label class="field"><span>Fecha</span><input type="date" id="s-fecha" value="${fecha}"></label>
          <label class="field"><span>Hora</span><input type="time" id="s-hora" value="07:00"></label>
        </div>
        <label class="field"><span>Tipo</span><select id="s-tipo"><option>Entrenamiento</option><option>Evaluación</option><option>Cardio</option><option>Rutina guiada</option></select></label>
        <label class="field"><span>Notas</span><input id="s-notas" placeholder="Opcional"></label>`,
      saveLabel: 'Agendar',
      onSave(back) {
        data.sesiones.push({
          id: TM.uid(),
          clienteId: back.querySelector('#s-cliente').value,
          fecha: back.querySelector('#s-fecha').value || fecha,
          hora: back.querySelector('#s-hora').value || '07:00',
          tipo: back.querySelector('#s-tipo').value,
          notas: back.querySelector('#s-notas').value.trim(),
          completada: false
        });
        data.sesiones.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
        TM.persist();
        TM.toast('Sesión agendada');
        onDone && onDone();
      }
    });
  }

  V.pagos = {
    title: 'Pagos',
    render(el, data) {
      const mesActual = TM.todayISO().slice(0, 7);
      const delMes = data.pagos.filter((p) => p.fecha.slice(0, 7) === mesActual);
      const cobrado = delMes.filter((p) => p.estado === 'pagado').reduce((s, p) => s + p.monto, 0);
      const pendiente = delMes.filter((p) => p.estado === 'pendiente').reduce((s, p) => s + p.monto, 0);

      el.innerHTML = `
        <div class="view-toolbar card">
          <h2><i data-lucide="wallet"></i> Pagos</h2>
          <button class="btn btn-primary" id="pag-new"><i data-lucide="plus"></i> Registrar pago</button>
        </div>
        <div class="stagger">
          <div class="stats-grid">
            <div class="stat-card card"><div class="stat-icon lime"><i data-lucide="circle-check"></i></div>
              <div><span class="stat-num" data-count="${cobrado}" data-prefix="₡">0</span><span class="stat-label">Cobrado este mes</span></div></div>
            <div class="stat-card card"><div class="stat-icon amber"><i data-lucide="hourglass"></i></div>
              <div><span class="stat-num" data-count="${pendiente}" data-prefix="₡">0</span><span class="stat-label">Pendiente este mes</span></div></div>
          </div>
          <div class="card pad">
            <div class="card-head"><h3><i data-lucide="receipt"></i> Historial de pagos</h3></div>
            ${
              data.pagos.length
                ? `<div class="table-wrap"><table class="table">
              <thead><tr><th>Cliente</th><th>Concepto</th><th>Monto</th><th>Método</th><th>Fecha</th><th>Estado</th><th></th></tr></thead>
              <tbody>${data.pagos
                .slice()
                .sort((a, b) => b.fecha.localeCompare(a.fecha))
                .map(
                  (p) => `<tr>
                  <td><strong>${esc(clientName(data, p.clienteId))}</strong></td>
                  <td>${esc(p.concepto)}</td>
                  <td>${TM.fmtCRC(p.monto)}</td>
                  <td><span class="chip sm">${esc(p.metodo)}</span></td>
                  <td>${TM.fmtDateShort(p.fecha)}</td>
                  <td>${badgeEstado(p.estado)}</td>
                  <td class="td-actions">
                    <button class="btn btn-sm ${p.estado === 'pagado' ? 'btn-ghost' : 'btn-primary'}" data-toggle="${p.id}">
                      ${p.estado === 'pagado' ? 'Marcar pendiente' : 'Marcar pagado'}
                    </button>
                    <button class="icon-btn" data-delpago="${p.id}"><i data-lucide="trash-2"></i></button>
                  </td>
                </tr>`
                )
                .join('')}</tbody></table></div>`
                : '<div class="empty">Aún no hay pagos registrados.</div>'
            }
          </div>
        </div>`;

      el.querySelectorAll('.stat-num[data-count]').forEach((n) => TM.countUp(n, parseFloat(n.dataset.count), { prefix: n.dataset.prefix || '' }));
      el.querySelector('#pag-new').addEventListener('click', () => modalPago(data, () => V.pagos.render(el, data)));
      el.querySelectorAll('[data-toggle]').forEach((b) =>
        b.addEventListener('click', () => {
          const p = data.pagos.find((x) => x.id === b.dataset.toggle);
          p.estado = p.estado === 'pagado' ? 'pendiente' : 'pagado';
          TM.persist();
          TM.toast(p.estado === 'pagado' ? 'Pago marcado como pagado' : 'Pago marcado como pendiente');
          V.pagos.render(el, data);
        })
      );
      el.querySelectorAll('[data-delpago]').forEach((b) =>
        b.addEventListener('click', () => {
          data.pagos = data.pagos.filter((x) => x.id !== b.dataset.delpago);
          TM.persist();
          TM.toast('Pago eliminado');
          V.pagos.render(el, data);
        })
      );
      TM.icons();
    }
  };
})();
