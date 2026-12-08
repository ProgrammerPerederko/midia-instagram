/* Forno Vivo — dados compartilhados entre o site e o painel da cozinha (projeto demonstrativo). */
(function () {
  const M = [
    { c: 'Pizzas', items: [{ n: 'Margherita', d: 'Tomate, muçarela de búfala e manjericão', p: 58, pz: 1, tag: 'Mais pedida' }, { n: 'Calabresa', d: 'Calabresa artesanal, cebola roxa e azeitona', p: 54, pz: 1 }, { n: 'Quatro queijos', d: 'Muçarela, gorgonzola, parmesão e provolone', p: 62, pz: 1 }, { n: 'Portuguesa', d: 'Presunto, ovo, cebola, ervilha e azeitona', p: 60, pz: 1 }, { n: 'Frango com catupiry', d: 'Frango desfiado temperado e catupiry', p: 59, pz: 1 }] },
    { c: 'Doces', items: [{ n: 'Chocolate com morango', d: 'Chocolate ao leite e morangos frescos', p: 52, pz: 1 }, { n: 'Banana com canela', d: 'Banana, açúcar mascavo e canela', p: 46, pz: 1 }] },
    { c: 'Bebidas', items: [{ n: 'Refrigerante 2 L', d: 'Cola ou guaraná', p: 14 }, { n: 'Suco natural 1 L', d: 'Laranja ou limão', p: 16 }, { n: 'Água com gás', d: '500 ml', p: 6 }] }
  ];
  const SZ = [['Broto', '4 pedaços', .6], ['Média', '6 pedaços', .85], ['Grande', '8 pedaços', 1]];
  const ST = ['novo', 'no forno', 'saiu', 'entregue'];
  const KEY = 'forno_demo_v1';
  const NAMES = ['Rodrigo', 'Aline', 'Marcelo', 'Paula', 'Fábio', 'Cris', 'Joana', 'Ricardo', 'Lívia', 'Sérgio', 'Tânia', 'Elias', 'Bruna', 'Hugo', 'Kátia', 'Nelson'];
  const rnd = n => { const x = Math.sin(n * 77.7 + .9) * 1e4; return x - Math.floor(x); };
  const pizzas = M[0].items.concat(M[1].items);
  function seed() {
    const now = new Date(), out = [], base = new Date(now); base.setHours(18, 0, 0, 0);
    const open = now >= base && now.getHours() < 23;
    // fora do horário de funcionamento a demonstração simula um turno em andamento (2h30 de movimento)
    if (!open) base.setTime(now.getTime() - 150 * 6e4);
    const day = Math.round(new Date(now).setHours(0, 0, 0, 0) / 864e5);
    const mins = Math.max(0, Math.min(300, Math.floor((now - base) / 6e4)));
    for (let i = 0; i < 40; i++) {
      const at = Math.floor(rnd(day * 3 + i) * 290); if (at > mins) continue;
      const items = [], n = 1 + Math.floor(rnd(day + i * 7) * 2);
      for (let k = 0; k < n; k++) { const pi = Math.floor(rnd(day * 5 + i * 11 + k) * pizzas.length); const si = rnd(day + i + k * 3) < .7 ? 2 : 1; items.push({ n: pizzas[pi].n, size: SZ[si][0], p: Math.round(pizzas[pi].p * SZ[si][2]), q: 1, obs: '' }); }
      if (rnd(day * 9 + i) < .6) items.push({ n: 'Refrigerante 2 L', size: '', p: 14, q: 1, obs: '' });
      const age = mins - at, mode = rnd(i * 13 + day) < .75 ? 'Entrega' : 'Retirada';
      out.push({ id: 's' + day + '-' + i, num: 1000 + i, name: NAMES[Math.floor(rnd(i * 5 + day) * NAMES.length)], items, mode, pay: ['Pix', 'Cartão', 'Dinheiro'][Math.floor(rnd(i + day * 2) * 3)], created: base.getTime() + at * 6e4, st: age > 45 ? 3 : age > 30 ? 2 : age > 8 ? 1 : 0, src: rnd(i * 3) < .5 ? 'site' : 'telefone' });
    }
    return out;
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { orders: [], st: {} }; } catch (e) { return { orders: [], st: {} }; } }
  function save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
  // pedidos do site avançam sozinhos a cada 40 s (para a demonstração), a não ser que o painel mude o status
  function auto(o) { const s = Math.floor((Date.now() - o.created) / 4e4); return Math.min(3, s); }
  window.FORNO = {
    M, SZ, ST,
    money: v => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }),
    total: o => o.items.reduce((s, x) => s + x.p * x.q, 0),
    all() { const db = load(); return seed().concat(db.orders.map(o => Object.assign({}, o, { st: db.st[o.id] !== undefined ? db.st[o.id] : auto(o) }))).map(o => db.st[o.id] !== undefined ? Object.assign({}, o, { st: db.st[o.id] }) : o).sort((a, b) => b.created - a.created); },
    add(o) { const db = load(); o.id = 'w' + Date.now(); o.num = 1100 + db.orders.length; o.created = Date.now(); o.src = 'site'; db.orders.push(o); save(db); return o; },
    get(id) { return this.all().find(o => o.id === id); },
    last() { const db = load(); return db.orders.length ? this.get(db.orders[db.orders.length - 1].id) : null; },
    setSt(id, s) { const db = load(); db.st[id] = s; save(db); }
  };
})();
