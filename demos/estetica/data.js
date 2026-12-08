/* Atelier Lumen — dados compartilhados entre o site e o painel (projeto demonstrativo). */
(function () {
  const T = [
    ['Limpeza de pele', '60 min', 'Rosto', 'Remove impurezas e células mortas, deixando a pele mais uniforme e pronta para outros cuidados.', 180],
    ['Peeling de diamante', '40 min', 'Rosto', 'Esfoliação mecânica que suaviza textura e manchas superficiais.', 160],
    ['Hidratação facial', '45 min', 'Rosto', 'Repõe água e nutrientes para pele seca ou sem brilho.', 140],
    ['Design de sobrancelhas', '30 min', 'Rosto', 'Desenho de acordo com o formato do seu rosto.', 60],
    ['Drenagem linfática', '50 min', 'Corpo', 'Massagem suave que ajuda a reduzir o inchaço e traz sensação de leveza.', 150],
    ['Massagem modeladora', '50 min', 'Corpo', 'Movimentos firmes que estimulam a circulação.', 160],
    ['Massagem relaxante', '1h', 'Bem-estar', 'Técnicas manuais para aliviar as tensões do dia a dia.', 170],
    ['Pedras quentes', '1h', 'Bem-estar', 'Calor das pedras com massagem para relaxamento profundo.', 190]
  ];
  const SLOTS = ['09:00', '10:00', '11:00', '13:30', '14:30', '15:30', '16:30', '17:30', '18:30'];
  const STAGES = ['novo', 'avaliação marcada', 'compareceu', 'fechou pacote'];
  const NAMES = ['Ana', 'Beatriz', 'Camila', 'Daniela', 'Eduarda', 'Fernanda', 'Gabriela', 'Helena', 'Isabela', 'Juliana', 'Larissa', 'Mariana', 'Natália', 'Patrícia', 'Renata', 'Sabrina', 'Tatiane', 'Vanessa', 'Yasmin', 'Carla'];
  const KEY = 'lumen_demo_v1';
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const isOpen = d => d.getDay() !== 0;
  const rnd = n => { const x = Math.sin(n * 91.3 + 2.1) * 1e4; return x - Math.floor(x); };
  const dayNum = d => Math.round(d.getTime() / 864e5);

  function seed() {
    const out = [], now = new Date();
    for (let i = -20; i <= 6; i++) {
      const d = new Date(now); d.setDate(now.getDate() + i); if (!isOpen(d)) continue;
      const k = dayNum(d);
      SLOTS.forEach((t, j) => {
        if (rnd(k * 13 + j * 7) < .38) {
          const n = 1 + Math.floor(rnd(k + j * 3) * 2), tr = [];
          for (let q = 0; q < n; q++) { const x = Math.floor(rnd(k * 5 + j * 11 + q * 17) * T.length); if (!tr.includes(x)) tr.push(x); }
          const r = rnd(k * 3 + j);
          const stage = i > 0 ? 1 : r < .12 ? 1 : r < .55 ? 2 : 3;
          out.push({ id: 's' + k + '-' + j, name: NAMES[Math.floor(rnd(k * 7 + j) * NAMES.length)] + ' ' + 'ABCDFGLMNPRST'[Math.floor(rnd(k * 2 + j * 9) * 13)] + '.', tr, date: iso(d), time: t, stage, src: rnd(k + j * 5) < .55 ? 'site' : 'Instagram' });
        }
      });
    }
    // pedidos novos ainda sem horário
    for (let j = 0; j < 4; j++) out.push({ id: 'n' + j, name: NAMES[(j * 7 + 3) % NAMES.length] + ' ' + 'MRSL'[j] + '.', tr: [j * 2 % T.length], date: null, time: null, stage: 0, src: j % 2 ? 'site' : 'Instagram', period: ['manhã', 'tarde', 'noite', 'tarde'][j] });
    return out;
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { items: [], stage: {} }; } catch (e) { return { items: [], stage: {} }; } }
  function save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
  window.LUM = {
    T, SLOTS, STAGES, iso, fromIso, isOpen,
    money: v => 'R$ ' + v.toLocaleString('pt-BR'),
    all() { const db = load(); return seed().concat(db.items).map(x => db.stage[x.id] !== undefined ? Object.assign({}, x, { stage: db.stage[x.id] }) : x); },
    taken(date, time) { return this.all().some(x => x.date === date && x.time === time && x.stage >= 1); },
    add(x) { const db = load(); x.id = 'w' + Date.now(); x.src = 'site'; x.created = Date.now(); x.stage = x.date ? 1 : 0; db.items.push(x); save(db); return x; },
    mine() { return load().items; },
    setStage(id, s) { const db = load(); db.stage[id] = s; save(db); }
  };
})();
