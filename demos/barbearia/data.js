/* Navalha & Co. — dados compartilhados entre o site e o painel (projeto demonstrativo).
   Agendamentos feitos no site ficam salvos neste navegador (localStorage) e aparecem no painel. */
(function () {
  const S = [
    { n: 'Corte', d: '45 min', p: 50, i: 'cut', m: 45, c: '#C08A3E' },
    { n: 'Barba', d: '30 min', p: 40, i: 'beard', m: 30, c: '#7FA3C4' },
    { n: 'Corte + barba', d: '1h 10', p: 80, i: 'combo', m: 70, c: '#D9A85B', top: 1 },
    { n: 'Pezinho e acabamento', d: '15 min', p: 20, i: 'fine', m: 15, c: '#8FB58C' }
  ];
  const P = [
    { n: 'Qualquer um', s: 'o primeiro livre', x: '?' },
    { n: 'Rafa', s: 'degradê e navalhado', x: 'R' },
    { n: 'Téo', s: 'barba e tesoura', x: 'T' },
    { n: 'Caio', s: 'cortes clássicos', x: 'C' }
  ];
  const SLOTS = ['09:00', '09:45', '10:30', '11:15', '13:00', '13:45', '14:30', '15:15', '16:00', '16:45', '17:30', '18:15', '19:00'];
  const NAMES = ['Lucas', 'Matheus', 'Gabriel', 'Pedro', 'Rafael', 'Bruno', 'Felipe', 'Diego', 'Thiago', 'Vinícius', 'André', 'Gustavo', 'Leandro', 'Caio', 'Henrique', 'Igor', 'Júlio', 'Marcos', 'Renan', 'Samuel', 'Otávio', 'Danilo', 'Murilo', 'Wesley'];
  const PAY = ['Pix', 'Cartão', 'Dinheiro'];
  const KEY = 'navalha_demo_v3';
  const DAYMS = 864e5;

  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const dayNum = s => Math.round(fromIso(s).getTime() / DAYMS);
  const isOpen = d => { const w = d.getDay(); return w !== 0 && w !== 1; };
  const rnd = n => { const x = Math.sin(n * 99.7 + 1.3) * 1e4; return x - Math.floor(x); };
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

  // Agendamentos de exemplo, sempre os mesmos para cada data (determinísticos).
  function seedFor(dateIso) {
    const d = fromIso(dateIso); if (!isOpen(d)) return [];
    const k = dayNum(dateIso), out = [];
    for (let pro = 1; pro <= 3; pro++) {
      SLOTS.forEach((t, j) => {
        const r = rnd(k * 31 + j * 7 + pro * 13);
        if (r < .42) {
          const svc = Math.floor(rnd(k * 17 + j * 5 + pro * 3) * 10) % 10;
          const sv = svc < 4 ? 0 : svc < 6 ? 1 : svc < 9 ? 2 : 3;
          const name = NAMES[Math.floor(rnd(k * 7 + j * 11 + pro * 19) * NAMES.length)] + ' ' + 'ABCDFGLMNPRST'[Math.floor(rnd(k * 13 + j * 3 + pro * 29) * 13)] + '.';
          out.push({ id: 's' + k + '-' + pro + '-' + j, date: dateIso, time: t, pro, svc: sv, name, src: 'balcão', pay: PAY[Math.floor(rnd(k + j + pro) * 3)], status: 'agendado' });
        }
      });
    }
    return out;
  }

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { bookings: [], status: {} }; } catch (e) { return { bookings: [], status: {} }; } }
  function save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }

  // Status padrão: passado = concluído (às vezes "faltou"); futuro = agendado.
  function withStatus(b, db, now) {
    const st = db.status[b.id];
    if (st) return Object.assign({}, b, { status: st });
    const end = fromIso(b.date).getTime() + (toMin(b.time) + S[b.svc].m) * 6e4;
    if (end < now.getTime()) return Object.assign({}, b, { status: rnd(dayNum(b.date) * 3 + toMin(b.time) + b.pro) < .07 ? 'faltou' : 'concluído' });
    return b;
  }

  const api = {
    S, P, SLOTS, PAY, iso, fromIso, isOpen, toMin,
    money: v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
    bookingsOn(dateIso) {
      const db = load(), now = new Date();
      const mine = db.bookings.filter(b => b.date === dateIso);
      return seedFor(dateIso).concat(mine).map(b => withStatus(b, db, now)).filter(b => b.status !== 'cancelado').sort((a, b) => toMin(a.time) - toMin(b.time) || a.pro - b.pro);
    },
    range(fromIsoStr, days) { const out = []; const d0 = fromIso(fromIsoStr); for (let i = 0; i < days; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); out.push(...api.bookingsOn(iso(d))); } return out; },
    busy(dateIso, time, pro) { return api.bookingsOn(dateIso).some(b => b.time === time && b.pro === pro); },
    freePro(dateIso, time) { for (let p = 1; p <= 3; p++) if (!api.busy(dateIso, time, p)) return p; return 0; },
    add(b) { const db = load(); b.id = 'w' + Date.now(); b.src = 'site'; b.status = 'agendado'; b.created = Date.now(); db.bookings.push(b); save(db); return b; },
    mine() { const db = load(); const now = new Date(); return db.bookings.map(b => withStatus(b, db, now)).filter(b => b.status !== 'cancelado'); },
    setStatus(id, st) { const db = load(); db.status[id] = st; save(db); },
    reset() { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
  window.NAV = api;
})();
