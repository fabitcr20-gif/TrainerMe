(function () {
  const TM = (window.TM = window.TM || {});

  TM.reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  TM.esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  TM.icons = () => {
    if (window.lucide && lucide.createIcons) lucide.createIcons();
  };

  TM.initials = (nombre) =>
    nombre
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase();

  TM.toast = (msg, type) => {
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = 'toast ' + (type || 'ok');
    el.innerHTML = `<i data-lucide="${type === 'err' ? 'alert-circle' : type === 'info' ? 'bell' : 'check-circle-2'}"></i><span>${TM.esc(msg)}</span>`;
    root.appendChild(el);
    TM.icons();
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, 2800);
  };

  TM.countUp = (el, target, opts = {}) => {
    const decimals = opts.decimals || 0;
    const prefix = opts.prefix || '';
    const suffix = opts.suffix || '';
    if (TM.reducedMotion()) {
      el.textContent = prefix + target.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + suffix;
      return;
    }
    const dur = 750;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      el.textContent = prefix + val.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  TM.openModal = ({ title, body, saveLabel, onSave, wide }) => {
    const root = document.getElementById('modal-root');
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.innerHTML = `
      <div class="modal ${wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true">
        <div class="modal-head">
          <h3>${TM.esc(title)}</h3>
          <button type="button" class="icon-btn" data-close aria-label="Cerrar"><i data-lucide="x"></i></button>
        </div>
        <div class="modal-body">${body}</div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" data-close>Cancelar</button>
          ${onSave ? `<button type="button" class="btn btn-primary" data-save>${TM.esc(saveLabel || 'Guardar')}</button>` : ''}
        </div>
      </div>`;
    root.appendChild(back);
    TM.icons();
    document.body.classList.add('no-scroll');
    requestAnimationFrame(() => back.classList.add('open'));

    const close = () => {
      back.classList.remove('open');
      document.body.classList.remove('no-scroll');
      setTimeout(() => back.remove(), TM.reducedMotion() ? 0 : 220);
    };
    back.addEventListener('click', (e) => {
      if (e.target === back || e.target.closest('[data-close]')) close();
    });
    document.addEventListener('keydown', function onKey(e) {
      if (e.key === 'Escape') {
        close();
        document.removeEventListener('keydown', onKey);
      }
    });
    const saveBtn = back.querySelector('[data-save]');
    if (saveBtn && onSave) {
      saveBtn.addEventListener('click', () => {
        const res = onSave(back, saveBtn);
        if (res !== false) TM.saveSuccess(saveBtn, close);
      });
    }
    back.closeModal = close;
    const first = back.querySelector('input, select, textarea');
    if (first) first.focus();
    return back;
  };

  TM.closeModal = (back) => {
    if (!back) {
      const b = document.querySelector('.modal-backdrop:last-child');
      if (b) TM.closeModal(b);
      return;
    }
    back.classList.remove('open');
    document.body.classList.remove('no-scroll');
    setTimeout(() => back.remove(), TM.reducedMotion() ? 0 : 220);
  };

  TM.saveSuccess = (btn, done) => {
    if (!btn) {
      done && done();
      return;
    }
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.classList.add('btn-saved');
    btn.innerHTML = `<i data-lucide="check"></i><span>Guardado</span>`;
    TM.icons();
    setTimeout(() => {
      btn.disabled = false;
      btn.classList.remove('btn-saved');
      btn.innerHTML = original;
      done && done();
    }, TM.reducedMotion() ? 150 : 700);
  };

  TM.confirm = (msg, onOk) => {
    const back = TM.openModal({
      title: 'Confirmar',
      body: `<p class="confirm-msg">${TM.esc(msg)}</p>`,
      saveLabel: 'Eliminar',
      onSave: () => {
        onOk();
      }
    });
    const save = back.querySelector('[data-save]');
    save.classList.remove('btn-primary');
    save.classList.add('btn-danger');
  };

  TM.clientOptions = (data, selectedIds) =>
    data.clients
      .map(
        (c) =>
          `<label class="check-row"><input type="checkbox" name="clienteIds" value="${c.id}" ${
            selectedIds && selectedIds.includes(c.id) ? 'checked' : ''
          }><span>${TM.esc(c.nombre)}</span></label>`
      )
      .join('');

  TM.selectedClientIds = (container) =>
    Array.from(container.querySelectorAll('input[name="clienteIds"]:checked')).map((i) => i.value);

  TM.lineChart = (points, opts = {}) => {
    const vals = points.map((p) => p.y);
    if (!vals.length) return '<div class="chart-empty">Sin datos todavía</div>';
    const w = opts.width || 560;
    const h = opts.height || 220;
    const pad = { l: 34, r: 12, t: 14, b: 26 };
    let min = Math.min(...vals);
    let max = Math.max(...vals);
    if (min === max) {
      min -= 1;
      max += 1;
    }
    const range = max - min;
    min -= range * 0.12;
    max += range * 0.12;
    const X = (i) => pad.l + (i * (w - pad.l - pad.r)) / Math.max(1, points.length - 1);
    const Y = (v) => pad.t + (1 - (v - min) / (max - min)) * (h - pad.t - pad.b);
    const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
    const area = `${path} L${X(points.length - 1).toFixed(1)},${h - pad.b} L${X(0).toFixed(1)},${h - pad.b} Z`;
    const color = opts.color || 'var(--primary)';
    const grid = [0, 0.5, 1]
      .map((f) => {
        const v = min + (max - min) * (1 - f);
        const y = pad.t + f * (h - pad.t - pad.b);
        return `<line x1="${pad.l}" y1="${y}" x2="${w - pad.r}" y2="${y}" class="chart-grid"></line>
                <text x="${pad.l - 6}" y="${y + 4}" class="chart-label" text-anchor="end">${v.toFixed(0)}</text>`;
      })
      .join('');
    const labels = points
      .map(
        (p, i) =>
          `<text x="${X(i).toFixed(1)}" y="${h - 8}" class="chart-label" text-anchor="middle">${TM.esc(p.x)}</text>`
      )
      .join('');
    const dots = points
      .map((p, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="3.5" fill="${color}"></circle>`)
      .join('');
    return `<svg viewBox="0 0 ${w} ${h}" class="chart line-chart" preserveAspectRatio="none">
      <defs><linearGradient id="grad-${opts.gradId || 'a'}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${opts.gradColor || '#2563EB'}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${opts.gradColor || '#2563EB'}" stop-opacity="0"/>
      </linearGradient></defs>
      ${grid}
      <path d="${area}" fill="url(#grad-${opts.gradId || 'a'})"></path>
      <path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" pathLength="1" class="chart-line"></path>
      ${dots}${labels}
    </svg>`;
  };

  TM.barChart = (values, labels, opts = {}) => {
    const max = Math.max(...values, 1);
    const bars = values
      .map((v, i) => {
        const pct = (v / max) * 100;
        return `<div class="bar-col" style="--d:${i * 60}ms">
          <div class="bar-value">${v ? v.toLocaleString('es-CR') : ''}</div>
          <div class="bar ${v ? '' : 'bar-zero'}" style="height:${Math.max(pct, 2)}%"></div>
          <div class="bar-label">${TM.esc(labels[i])}</div>
        </div>`;
      })
      .join('');
    return `<div class="bar-chart">${bars}</div>`;
  };

  TM.progressPct = (reto) => {
    if (!reto.metaValor) return 0;
    return Math.max(0, Math.min(100, Math.round((reto.actualValor / reto.metaValor) * 100)));
  };
})();
