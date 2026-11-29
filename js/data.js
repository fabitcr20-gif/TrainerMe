(function () {
  const TM = (window.TM = window.TM || {});

  TM.uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

  TM.fmtCRC = (n) =>
    new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 }).format(n || 0);

  TM.todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  TM.addDays = (iso, d) => {
    const [y, m, dd] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, dd + d);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  };

  TM.fmtDate = (iso) => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(y, m - 1, d));
  };

  TM.fmtDateShort = (iso) => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short' }).format(new Date(y, m - 1, d));
  };

  TM.daysBetween = (a, b) => {
    const [y1, m1, d1] = a.split('-').map(Number);
    const [y2, m2, d2] = b.split('-').map(Number);
    return Math.round((new Date(y2, m2, d2) - new Date(y1, m1, d1)) / 86400000);
  };

  TM.usersKey = 'trainerme_users';
  TM.sessionKey = 'trainerme_session';
  TM.themeKey = 'trainerme_theme';
  TM.dataKey = (email) => 'trainerme_data_' + email;

  TM.getUsers = () => {
    try {
      return JSON.parse(localStorage.getItem(TM.usersKey) || '[]');
    } catch (e) {
      return [];
    }
  };
  TM.saveUsers = (u) => localStorage.setItem(TM.usersKey, JSON.stringify(u));
  TM.getSession = () => localStorage.getItem(TM.sessionKey);
  TM.setSession = (email) => localStorage.setItem(TM.sessionKey, email);
  TM.clearSession = () => localStorage.removeItem(TM.sessionKey);

  TM.saveData = (email, data) => localStorage.setItem(TM.dataKey(email), JSON.stringify(data));
  TM.getData = (email) => {
    const raw = localStorage.getItem(TM.dataKey(email));
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {}
    }
    const d = TM.seedData();
    TM.saveData(email, d);
    return d;
  };

  TM.seedUsers = () => {
    const users = TM.getUsers();
    if (!users.some((u) => u.email === 'pro@trainerme.cr')) {
      users.push({ nombre: 'Pro Demo', email: 'pro@trainerme.cr', pass: 'demo1234', proveedor: 'correo' });
    }
    if (!users.some((u) => u.email === 'entrenador.demo@gmail.com')) {
      users.push({ nombre: 'Entrenador Demo', email: 'entrenador.demo@gmail.com', pass: '', proveedor: 'google' });
    }
    TM.saveUsers(users);
  };

  TM.seedData = () => {
    const today = TM.todayISO();
    const id = TM.uid;
    const clients = [
      {
        id: id(),
        nombre: 'Carlos Mora',
        telefono: '88881234',
        objetivo: 'Bajar 6 kg',
        pesoInicial: 92.4,
        pesoActual: 87.9,
        medidas: { pecho: 104, cintura: 98, cadera: 103, brazo: 35, muslo: 60 },
        notas: 'Rodilla derecha sensible. Evitar impacto alto y sentadillas profundas.',
        createdAt: TM.addDays(today, -34)
      },
      {
        id: id(),
        nombre: 'María Solís',
        telefono: '70123345',
        objetivo: 'Tonificar y perder grasa',
        pesoInicial: 68.2,
        pesoActual: 65.4,
        medidas: { pecho: 92, cintura: 76, cadera: 99, brazo: 28, muslo: 55 },
        notas: 'Prefiere entrenar en las mañanas. Muy constante.',
        createdAt: TM.addDays(today, -28)
      },
      {
        id: id(),
        nombre: 'Andrés Rojas',
        telefono: '64472210',
        objetivo: 'Ganar masa muscular',
        pesoInicial: 70.5,
        pesoActual: 73.1,
        medidas: { pecho: 98, cintura: 80, cadera: 95, brazo: 33, muslo: 56 },
        notas: 'Busca subír a 78 kg. Buena técnica en básicos.',
        createdAt: TM.addDays(today, -21)
      },
      {
        id: id(),
        nombre: 'Valeria Quesada',
        telefono: '83119087',
        objetivo: 'Correr su primer 10K',
        pesoInicial: 61.0,
        pesoActual: 59.2,
        medidas: { pecho: 86, cintura: 70, cadera: 93, brazo: 26, muslo: 52 },
        notas: 'Corre 3 veces por semana. Progresar distancia 10% semanal.',
        createdAt: TM.addDays(today, -18)
      },
      {
        id: id(),
        nombre: 'José Ureña',
        telefono: '70554412',
        objetivo: 'Rehabilitación de rodilla',
        pesoInicial: 85.3,
        pesoActual: 84.0,
        medidas: { pecho: 101, cintura: 96, cadera: 102, brazo: 34, muslo: 58 },
        notas: 'Autorizado por fisioterapeuta para trabajo de bajo impacto.',
        createdAt: TM.addDays(today, -12)
      }
    ];

    const rutinas = [
      {
        id: id(),
        nombre: 'Full Body Principiante',
        clienteIds: [clients[0].id, clients[1].id],
        dias: [
          {
            dia: 'Lunes',
            ejercicios: [
              { nombre: 'Sentadilla goblet', series: 3, reps: '12' },
              { nombre: 'Press de banca con mancuernas', series: 3, reps: '10' },
              { nombre: 'Remo con mancuerna', series: 3, reps: '12' },
              { nombre: 'Plancha', series: 3, reps: '40 seg' }
            ]
          },
          {
            dia: 'Miércoles',
            ejercicios: [
              { nombre: 'Peso muerto rumano', series: 3, reps: '10' },
              { nombre: 'Press militar con mancuernas', series: 3, reps: '10' },
              { nombre: 'Jalón al pecho', series: 3, reps: '12' },
              { nombre: 'Puente de glúteos', series: 3, reps: '15' }
            ]
          },
          {
            dia: 'Viernes',
            ejercicios: [
              { nombre: 'Zancadas', series: 3, reps: '10 por pierna' },
              { nombre: 'Remo invertido', series: 3, reps: '10' },
              { nombre: 'Curl bíceps', series: 2, reps: '12' },
              { nombre: 'Extensión tríceps', series: 2, reps: '12' }
            ]
          }
        ]
      },
      {
        id: id(),
        nombre: 'Hipertrofia Torso',
        clienteIds: [clients[2].id],
        dias: [
          {
            dia: 'Martes',
            ejercicios: [
              { nombre: 'Press inclinado', series: 4, reps: '8' },
              { nombre: 'Jalón al pecho', series: 4, reps: '10' },
              { nombre: 'Press militar', series: 3, reps: '8' },
              { nombre: 'Curl bíceps con barra', series: 3, reps: '12' }
            ]
          },
          {
            dia: 'Jueves',
            ejercicios: [
              { nombre: 'Press banca', series: 4, reps: '8' },
              { nombre: 'Remo con barra', series: 4, reps: '10' },
              { nombre: 'Elevaciones laterales', series: 3, reps: '12' },
              { nombre: 'Extensiones tríceps en polea', series: 3, reps: '12' }
            ]
          }
        ]
      },
      {
        id: id(),
        nombre: 'Cardio y Core',
        clienteIds: [clients[3].id, clients[4].id],
        dias: [
          {
            dia: 'Sábado',
            ejercicios: [
              { nombre: 'Trote continuo', series: 1, reps: '25 min' },
              { nombre: 'Burpees', series: 3, reps: '10' },
              { nombre: 'Mountain climbers', series: 3, reps: '20' },
              { nombre: 'Abdominales bicicleta', series: 3, reps: '15' }
            ]
          }
        ]
      }
    ];

    const retos = [
      {
        id: id(),
        titulo: 'Bajar 5 kg en 30 días',
        meta: 'Perder 5 kg de peso corporal con plan de alimentación y 3 sesiones semanales.',
        metaValor: 5,
        actualValor: 2.6,
        unidad: 'kg',
        inicio: TM.addDays(today, -12),
        fin: TM.addDays(today, 18),
        clienteIds: [clients[0].id, clients[1].id]
      },
      {
        id: id(),
        titulo: '30 días de cardio',
        meta: 'Completar 30 sesiones de cardio en un mes.',
        metaValor: 30,
        actualValor: 14,
        unidad: 'sesiones',
        inicio: TM.addDays(today, -14),
        fin: TM.addDays(today, 16),
        clienteIds: [clients[3].id, clients[4].id]
      },
      {
        id: id(),
        titulo: 'Ganar 3 kg de masa muscular',
        meta: 'Subir de 70.5 kg a 73.5 kg manteniendo el porcentaje de grasa.',
        metaValor: 3,
        actualValor: 2.6,
        unidad: 'kg',
        inicio: TM.addDays(today, -21),
        fin: TM.addDays(today, 30),
        clienteIds: [clients[2].id]
      }
    ];

    const progreso = [];
    clients.forEach((c, idx) => {
      const n = 7;
      for (let i = n - 1; i >= 0; i--) {
        const fecha = TM.addDays(today, -(i * 4 + (idx % 3)));
        const t = (n - 1 - i) / (n - 1);
        const peso = +(c.pesoInicial + (c.pesoActual - c.pesoInicial) * t).toFixed(1);
        progreso.push({
          id: id(),
          clienteId: c.id,
          fecha,
          peso,
          calorias: 240 + ((i * 97 + idx * 53) % 330),
          duracionMin: 45 + (i % 3) * 15,
          medidas: i % 2 === 0 ? c.medidas : null,
          notas: ''
        });
      }
    });

    const sesiones = [
      { id: id(), clienteId: clients[0].id, fecha: today, hora: '07:00', tipo: 'Entrenamiento', completada: false, notas: '' },
      { id: id(), clienteId: clients[1].id, fecha: today, hora: '09:30', tipo: 'Entrenamiento', completada: false, notas: '' },
      { id: id(), clienteId: clients[2].id, fecha: TM.addDays(today, 1), hora: '16:00', tipo: 'Entrenamiento', completada: false, notas: 'Torso pesado' },
      { id: id(), clienteId: clients[3].id, fecha: TM.addDays(today, 1), hora: '18:00', tipo: 'Cardio', completada: false, notas: '' },
      { id: id(), clienteId: clients[4].id, fecha: TM.addDays(today, 2), hora: '07:30', tipo: 'Entrenamiento', completada: false, notas: 'Bajo impacto' },
      { id: id(), clienteId: clients[0].id, fecha: TM.addDays(today, 3), hora: '07:00', tipo: 'Entrenamiento', completada: false, notas: '' },
      { id: id(), clienteId: clients[1].id, fecha: TM.addDays(today, 3), hora: '09:30', tipo: 'Entrenamiento', completada: false, notas: '' },
      { id: id(), clienteId: clients[3].id, fecha: TM.addDays(today, -1), hora: '18:00', tipo: 'Cardio', completada: true, notas: '' },
      { id: id(), clienteId: clients[0].id, fecha: TM.addDays(today, -2), hora: '07:00', tipo: 'Entrenamiento', completada: true, notas: '' },
      { id: id(), clienteId: clients[4].id, fecha: TM.addDays(today, -2), hora: '07:30', tipo: 'Entrenamiento', completada: true, notas: '' },
      { id: id(), clienteId: clients[2].id, fecha: TM.addDays(today, -4), hora: '16:00', tipo: 'Entrenamiento', completada: true, notas: '' }
    ];

    const monto = 35000;
    const pagos = [
      { id: id(), clienteId: clients[0].id, monto, metodo: 'SINPE Móvil', fecha: TM.addDays(today, -5), concepto: 'Mensualidad', estado: 'pendiente' },
      { id: id(), clienteId: clients[1].id, monto, metodo: 'Efectivo', fecha: TM.addDays(today, -6), concepto: 'Mensualidad', estado: 'pagado' },
      { id: id(), clienteId: clients[2].id, monto, metodo: 'Transferencia', fecha: TM.addDays(today, -3), concepto: 'Mensualidad', estado: 'pagado' },
      { id: id(), clienteId: clients[3].id, monto: 28000, metodo: 'SINPE Móvil', fecha: TM.addDays(today, -1), concepto: 'Mensualidad', estado: 'pendiente' },
      { id: id(), clienteId: clients[4].id, monto: 30000, metodo: 'Efectivo', fecha: TM.addDays(today, -2), concepto: 'Mensualidad', estado: 'pagado' },
      { id: id(), clienteId: clients[1].id, monto, metodo: 'Transferencia', fecha: TM.addDays(today, -33), concepto: 'Mensualidad', estado: 'pagado' },
      { id: id(), clienteId: clients[2].id, monto, metodo: 'Efectivo', fecha: TM.addDays(today, -30), concepto: 'Mensualidad', estado: 'pagado' }
    ];

    return { clients, rutinas, retos, progreso, sesiones, pagos, fotos: [] };
  };
})();
