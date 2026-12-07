/* Faixa de "projeto demonstrativo" + janela que mostra a mensagem de WhatsApp que seria enviada. */
(function () {
  const css = `
  .dm-bar{position:sticky;top:0;z-index:999;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 14px;background:#071226;color:#E9EDF4;font:500 12px/1.3 Inter,system-ui,sans-serif}
  .dm-bar a{color:#D8B163;font-weight:600;white-space:nowrap}
  .dm-bar span{opacity:.85}
  .dm-modal{position:fixed;inset:0;z-index:1000;display:grid;place-items:end center;background:rgba(5,10,20,.55);opacity:0;pointer-events:none;transition:opacity .25s}
  .dm-modal.on{opacity:1;pointer-events:auto}
  .dm-sheet{width:min(520px,100%);background:#fff;color:#14171c;border-radius:22px 22px 0 0;padding:26px 22px 30px;transform:translateY(40px);transition:transform .35s cubic-bezier(.2,.8,.2,1);font:400 15px/1.5 Inter,system-ui,sans-serif}
  .dm-modal.on .dm-sheet{transform:none}
  .dm-sheet h3{font:700 19px/1.2 Inter,system-ui,sans-serif;margin:0 0 6px}
  .dm-sheet p{margin:0 0 14px;color:#5b6270}
  .dm-msg{background:#E7F8DE;border-radius:14px 14px 14px 4px;padding:14px 16px;white-space:pre-wrap;color:#14171c;font-size:14px}
  .dm-sheet button{margin-top:18px;width:100%;padding:14px;border:0;border-radius:14px;background:#14171c;color:#fff;font:600 15px Inter,system-ui,sans-serif;cursor:pointer}
  @media(min-width:640px){.dm-modal{place-items:center}.dm-sheet{border-radius:22px}}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const inFrame = window.self !== window.top;
  const bar = document.createElement('div'); bar.className = 'dm-bar';
  bar.innerHTML = '<span>Projeto demonstrativo · marca fictícia</span>' + (inFrame ? '' : '<a href="../../index.html">Voltar ao site</a>');
  document.body.prepend(bar);
  const modal = document.createElement('div'); modal.className = 'dm-modal';
  modal.innerHTML = '<div class="dm-sheet" role="dialog" aria-modal="true" aria-labelledby="dm-t"><h3 id="dm-t">Pedido pronto</h3><p>Em um site real, este botão abriria o WhatsApp do negócio já com a mensagem abaixo.</p><div class="dm-msg"></div><button type="button">Entendi</button></div>';
  document.body.appendChild(modal);
  const close = () => modal.classList.remove('on');
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  modal.querySelector('button').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  window.demoWhats = function (title, msg) {
    modal.querySelector('h3').textContent = title;
    modal.querySelector('.dm-msg').textContent = msg;
    modal.classList.add('on');
    modal.querySelector('button').focus();
  };
})();
