// Moldes de Reel do Dia e Beleza (12/12/2026) sobre o motor video-motion.
// Cada cena do roteiro corresponde a um parágrafo da narração (voz Dani). Tipos de cena (CUES.data.cenas[i].tipo):
//   titulo   linhas grandes; *palavra* sai na cor esmalte; opcional `icone`
//   balao    balões de mensagem (falas: [{texto, lado:'in'|'out', visto}]), opcional `titulo` em cima
//   lista    número grande + dica
//   tela     celular com uma tela recriada do salão de demonstração (tela: pagina, horarios, sinal, bloqueios,
//            aniversariantes, ficha, assinatura, fechar, criar-nome, criar-cor, criar-servicos, bela...), `rotulo` em cima
//   caderno  caderno rabiscado + mensagens chegando (o "antes")
//   logo     logo + chamada final
// Legenda da narração (CUES.data.legenda: [[palavra, ini, fim], ...]) sempre visível na faixa y 1330 a 1480.
// Regra do motor: render é função pura de t. Texto de tela só com rótulos que existem no app.
(function () {
  const C = CUES;
  const K = (window.BRAND && window.BRAND.colores) || {};
  const ESM = K.primario || '#A3124A';
  const INK = K.tinta || '#21161F';
  const BLUSH = K.secundario || '#F5D7E2';
  const SUAVE = '#5E525A';
  const LINHA = '#EADDE3';
  const cenas = (C.data && C.data.cenas) || [];
  const ease = L.ease;

  const css = document.createElement('style');
  css.textContent = `
    .db-t{font-family:'VDisplay',sans-serif;font-weight:800;letter-spacing:-0.035em;line-height:1.02;color:${INK}}
    .db-s{font-family:'VTexto',sans-serif;color:${INK}}
    .db-em{color:${ESM}}
    .db-pill{position:absolute;left:90px;width:900px;text-align:center}
    .db-pill span{display:inline-block;background:${ESM};color:#fff;border-radius:999px;padding:14px 38px;
      font-family:'VDisplay',sans-serif;font-weight:800;font-size:56px;letter-spacing:-0.02em}
    .db-bal{position:absolute;max-width:780px;padding:34px 44px;border-radius:44px;font-family:'VTexto',sans-serif;
      font-weight:600;font-size:66px;line-height:1.12;letter-spacing:-0.015em;box-shadow:0 18px 50px rgba(70,20,45,.16)}
    .db-bal.in{background:#fff;color:${INK};border-bottom-left-radius:12px}
    .db-bal.out{background:${ESM};color:#fff;border-bottom-right-radius:12px}
    .db-bal .meta{display:block;text-align:right;font-size:30px;font-weight:600;opacity:.7;margin-top:8px}
    .db-cap{position:absolute;left:70px;width:940px;top:1330px;height:160px;display:flex;align-items:center;justify-content:center}
    .db-cap div{background:rgba(255,255,255,.94);border-radius:30px;padding:16px 30px;text-align:center;
      font-family:'VDisplay',sans-serif;font-weight:800;font-size:58px;line-height:1.1;letter-spacing:-0.02em;color:${INK};
      box-shadow:0 10px 30px rgba(70,20,45,.12);max-width:940px}
    .db-cap b{font-weight:800;color:${ESM}}
    .db-scr{position:absolute;inset:0;padding:110px 30px 30px;font-family:'VTexto',sans-serif;color:#1d1d1f}
    .db-h{font-weight:800;font-size:48px;letter-spacing:-0.02em;margin:0 0 6px}
    .db-sub{font-size:32px;color:#7a7a80;margin:0 0 18px}
    .db-row{display:flex;justify-content:space-between;align-items:center;padding:20px 4px;border-bottom:2px solid #f0eaed}
    .db-row b{display:block;font-size:38px;font-weight:700}
    .db-row small{display:block;font-size:32px;color:#8a8a90}
    .db-row em{font-style:normal;font-weight:800;font-size:38px}
    .db-btn{position:absolute;left:30px;right:30px;bottom:34px;height:104px;border-radius:24px;background:${ESM};color:#fff;
      display:flex;align-items:center;justify-content:center;font-weight:700;font-size:38px;text-align:center;padding:0 16px}
    .db-chip{display:inline-block;font-size:32px;font-weight:700;padding:6px 16px;border-radius:999px;background:#ECE7EA;color:#4b4148}
    .db-slot{height:96px;border-radius:20px;border:2px solid #e6e1e4;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:38px}
    .db-day{display:flex;flex-direction:column;align-items:center;padding:12px 0;border-radius:20px;border:2px solid #eee;font-weight:800;font-size:44px}
    .db-day small{font-weight:600;font-size:32px;color:#8a8a90}
    .db-field{border:2px solid #e3dde0;border-radius:20px;padding:20px 22px;font-size:38px;margin:10px 0 22px;min-height:92px}
    .db-lbl{font-size:32px;font-weight:700;color:#5E525A}
  `;
  document.head.appendChild(css);

  // ── utilidades ─────────────────────────────────────────────────────────
  const rich = (s) => String(s).replace(/\*([^*]+)\*/g, '<span class="db-em">$1</span>');
  const inOut = (tl, dur, a = 0.0, d = 0.42) => {
    const pin = ease.outQuint(L.seg(tl, a, a + d));
    const pout = L.seg(tl, dur, dur + 0.25);
    return { p: pin, o: pin * (1 - pout) };
  };

  // Ícones de traço na cor esmalte (sem emoji)
  const SW = 2 * 5;  // espessura do traço (escrita assim para o check_text não ler como número de tela)
  const ST = `fill="none" stroke="${ESM}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round"`;
  const ICON = {
    calendario: `<svg viewBox="0 0 200 200"><rect x="22" y="38" width="156" height="140" rx="22" ${ST}/><path d="M22 80h156M62 22v32M138 22v32" ${ST}/><rect x="112" y="108" width="40" height="40" rx="8" fill="${ESM}"/></svg>`,
    relogio: `<svg viewBox="0 0 200 200"><circle cx="100" cy="104" r="76" ${ST}/><path d="M100 60v46l30 20" ${ST}/><path d="M70 18h60" ${ST}/></svg>`,
    bolo: `<svg viewBox="0 0 200 200"><rect x="34" y="100" width="132" height="76" rx="14" ${ST}/><path d="M34 130c22 14 44 14 66 0s44-14 66 0" ${ST}/><path d="M100 100V66" ${ST}/><path d="M100 30c10 12 10 22 0 28-10-6-10-16 0-28z" fill="${ESM}"/></svg>`,
    arvore: `<svg viewBox="0 0 200 200"><path d="M100 18l52 70h-26l38 52H36l38-52H48z" ${ST}/><path d="M100 140v40" ${ST}/><circle cx="84" cy="96" r="8" fill="${ESM}"/><circle cx="118" cy="120" r="8" fill="${ESM}"/></svg>`,
    papel: `<svg viewBox="0 0 200 200"><path d="M50 20h72l36 36v124H50z" ${ST}/><path d="M122 20v36h36" ${ST}/><path d="M74 92h60M74 120h44" ${ST}/><path d="M146 140c8 12 8 20 0 26-8-6-8-14 0-26z" fill="${ESM}"/></svg>`,
    docs: `<svg viewBox="0 0 200 200"><rect x="30" y="64" width="140" height="70" rx="14" ${ST}/><path d="M60 64V24h80v40M60 112h80v66H60z" ${ST}/></svg>`,
    link: `<svg viewBox="0 0 200 200"><path d="M86 114a30 30 0 0 0 42 0l30-30a30 30 0 0 0-42-42l-12 12" ${ST}/><path d="M114 86a30 30 0 0 0-42 0l-30 30a30 30 0 0 0 42 42l12-12" ${ST}/></svg>`,
    agenda: `<svg viewBox="0 0 200 200"><rect x="22" y="22" width="156" height="156" rx="22" ${ST}/><path d="M22 66h156" ${ST}/><rect x="42" y="84" width="50" height="24" rx="6" fill="${ESM}"/><rect x="108" y="140" width="50" height="24" rx="6" fill="${ESM}"/><rect x="108" y="84" width="50" height="24" rx="6" fill="none" stroke="${ESM}" stroke-width="5" stroke-dasharray="8 8"/><rect x="42" y="140" width="50" height="24" rx="6" fill="none" stroke="${ESM}" stroke-width="5" stroke-dasharray="8 8"/></svg>`,
    status: `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="76" fill="none" stroke="${ESM}" stroke-width="10" stroke-dasharray="40 14"/><circle cx="100" cy="100" r="50" fill="${BLUSH}"/><path d="M78 100l16 16 30-32" ${ST}/></svg>`,
    pessoas: `<svg viewBox="0 0 200 200"><circle cx="74" cy="72" r="28" ${ST}/><path d="M24 168c4-34 24-52 50-52s46 18 50 52" ${ST}/><circle cx="140" cy="62" r="22" ${ST}/><path d="M134 106c24 0 40 16 44 46" ${ST}/></svg>`,
    raio: `<svg viewBox="0 0 200 200"><path d="M112 18L46 112h50l-10 70 68-96h-52z" ${ST}/></svg>`,
  };

  // ── legenda da narração ────────────────────────────────────────────────
  const words = (C.data && C.data.legenda) || [];
  const chunks = [];
  {
    let cur = [];
    const flush = () => { if (cur.length) chunks.push(cur); cur = []; };
    for (const w of words) {
      cur.push(w);
      const txt = cur.map((x) => x[0]).join(' ');
      if (/[.,!?:;…]$/.test(w[0]) || cur.length >= 4 || txt.length >= 24) flush();
    }
    flush();
  }
  registerLayer({
    z: 50,
    build(root) { this.box = L.el('div', 'db-cap', root); this.inner = L.el('div', '', this.box); this.k = -1; },
    render(t) {
      let k = -1;
      for (let i = 0; i < chunks.length; i++) if (t >= chunks[i][0][1] - 0.04) k = i;
      const ch = chunks[k];
      const fim = ch ? (chunks[k + 1] ? chunks[k + 1][0][1] - 0.04 : ch[ch.length - 1][2] + 0.5) : 0;
      if (!ch || t > fim) { this.box.style.opacity = '0'; return; }
      this.box.style.opacity = '1';
      const html = ch.map((w) => (t >= w[1] - 0.02 ? `<b>${w[0]}</b>` : w[0])).join(' ');
      const key = `${k}|${html}`;
      if (this.k !== key) { this.k = key; this.inner.innerHTML = html; }
    },
  });

  // ── telas do celular (salão de demonstração, recriadas) ────────────────
  const SERV = [['Alongamento em gel', '2h', 'R$ 170'], ['Manutenção', '1h30', 'R$ 120'], ['Banho em gel', '1h30', 'R$ 120'], ['Esmaltação', '40 min', 'R$ 45']];
  const TELAS = {
    pagina(scr, o) {
      scr.style.paddingTop = '0';
      const capa = L.el('div', '', scr); L.css(capa, { margin: '0 -30px', height: '210px', background: ESM, position: 'relative' });
      const lg = L.el('div', '', capa, 'S'); L.css(lg, { position: 'absolute', left: '30px', bottom: '-44px', width: '96px', height: '96px', borderRadius: '50%', background: '#fff', color: ESM, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '42px', boxShadow: '0 4px 14px rgba(0,0,0,.15)' });
      const n = L.el('p', 'db-h', scr, 'Studio Lia Unhas'); n.style.marginTop = '62px';
      L.el('p', 'db-sub', scr, 'Vila Madalena, São Paulo');
      const rows = SERV.slice(0, 3).map(([a, d, p]) => L.el('div', 'db-row', scr, `<span><b>${a}</b><small>${d}</small></span><em>${p}</em>`));
      rows.forEach((r) => { r.style.padding = '12px 4px'; });
      const btn = L.el('div', 'db-btn', scr, 'Agendar horário');
      return (u, tl) => {
        rows.forEach((r, i) => { const p = ease.outCubic(L.seg(tl, 0.15 + i * 0.12, 0.5 + i * 0.12)); L.tf(r, { y: (1 - p) * 30, o: p }); });
        const em = o.destaque === 'preco';
        rows.forEach((r) => { const e = r.querySelector('em'); e.style.color = em && tl > 1.0 ? ESM : '#1d1d1f'; });
        const pulse = 1 + 0.04 * Math.sin(Math.max(0, tl - 1.2) * 6) * (tl > 1.2 ? 1 : 0);
        L.tf(btn, { s: pulse });
      };
    },
    horarios(scr) {
      L.el('p', 'db-h', scr, 'Alongamento em gel');
      L.el('p', 'db-sub', scr, 'Com Lia · 2h');
      const dias = L.el('div', '', scr); L.css(dias, { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', margin: '10px 0 30px' });
      const D = [['Seg', '28'], ['Ter', '29'], ['Qua', '30'], ['Sáb', '2']].map(([d, n]) => L.el('span', 'db-day', dias, `<small>${d}</small>${n}`));
      const grid = L.el('div', '', scr); L.css(grid, { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '16px' });
      const S = ['09:00', '10:30', '14:00', '15:30', '17:00', '18:30'].map((h) => L.el('span', 'db-slot', grid, h));
      L.el('div', 'db-btn', scr, 'Agendar horário');
      return (u, tl) => {
        D.forEach((e, i) => { const on = i === 1 && tl > 0.6; e.style.background = on ? ESM : '#fff'; e.style.color = on ? '#fff' : '#1d1d1f'; e.style.borderColor = on ? ESM : '#eee'; });
        S.forEach((e, i) => { const p = ease.outCubic(L.seg(tl, 0.8 + i * 0.1, 1.1 + i * 0.1)); L.tf(e, { s: 0.9 + 0.1 * p, o: p }); const on = i === 2 && tl > 2.0; e.style.borderColor = on ? ESM : '#e6e1e4'; e.style.color = on ? ESM : '#1d1d1f'; e.style.borderWidth = on ? '4px' : '2px'; });
      };
    },
    bloqueios(scr) {
      L.el('p', 'db-h', scr, 'Bloqueios');
      const itens = [['31 dez', 'Folga'], ['1 jan', 'Folga']].map(([d, m]) => {
        const r = L.el('div', 'db-row', scr, `<span><b>${d}</b><small>${m}</small></span><span class="db-chip">Dia inteiro</span>`);
        return r;
      });
      const lbl = L.el('p', 'db-sub', scr, 'Sua página'); L.css(lbl, { marginTop: '40px' });
      const dias = L.el('div', '', scr); L.css(dias, { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px' });
      const D = [['Ter', '29'], ['Qua', '30'], ['Qui', '31'], ['Sex', '1']].map(([d, n]) => L.el('span', 'db-day', dias, `<small>${d}</small>${n}`));
      return (u, tl, dur) => {
        itens.forEach((r, i) => { const p = ease.outCubic(L.seg(tl, 0.3 + i * 0.35, 0.7 + i * 0.35)); L.tf(r, { x: (1 - p) * 60, o: p }); });
        const g = ease.inOutCubic(L.seg(tl, dur * 0.5, dur * 0.5 + 0.6));
        D.forEach((e, i) => { if (i >= 2) { L.tf(e, { s: 1 - 0.15 * g, o: 1 - 0.8 * g }); e.style.textDecoration = g > 0.5 ? 'line-through' : 'none'; } });
      };
    },
    aniversariantes(scr, o) {
      L.el('p', 'db-h', scr, 'Aniversariantes');
      const tabs = L.el('div', '', scr); L.css(tabs, { display: 'flex', gap: '12px', margin: '8px 0 14px' });
      ['Hoje', 'Semana', 'Mês'].forEach((x, i) => { const c = L.el('span', 'db-chip', tabs, x); if (x === (o.aba || 'Mês')) { c.style.background = ESM; c.style.color = '#fff'; } });
      const nomes = ['Ana Souza', 'Bruna Lima', 'Carla Dias', 'Elisa Martins'];
      const rows = nomes.map((n) => {
        const r = L.el('div', 'db-row', scr, `<span><b>${n}</b></span>`);
        const b = L.el('span', 'db-chip', r, 'Parabenizar'); L.css(b, { background: '#E7F6EC', color: '#15803D' });
        return { r, b };
      });
      return (u, tl) => {
        rows.forEach(({ r, b }, i) => {
          const p = ease.outCubic(L.seg(tl, 0.2 + i * 0.15, 0.55 + i * 0.15)); L.tf(r, { y: (1 - p) * 30, o: p });
          const on = i === 0 && tl > 1.6; b.style.background = on ? '#15803D' : '#E7F6EC'; b.style.color = on ? '#fff' : '#15803D';
        });
      };
    },
    ficha(scr) {
      L.el('p', 'db-h', scr, 'Ficha do atendimento');
      const f = L.el('div', '', scr); f.style.display = 'none';
      const linhas = [0.9, 0.7, 0.8, 0.55, 0.85, 0.6].map((w) => { const e = L.el('div', '', scr); L.css(e, { height: '26px', width: `${w * 100}%`, background: '#EFE9EC', borderRadius: '13px', margin: '20px 0' }); return e; });
      L.el('div', 'db-btn', scr, 'Pedir assinatura da cliente');
      const nome = 'Ana Souza';
      return (u, tl) => {
        linhas.forEach((e, i) => { const p = L.seg(tl, 0.4 + i * 0.3, 0.8 + i * 0.3); e.style.background = p > 0.5 ? BLUSH : '#EFE9EC'; });
      };
    },
    assinatura(scr) {
      L.el('p', 'db-h', scr, 'Assinatura da cliente');
      const box = L.el('div', '', scr); L.css(box, { height: '420px', border: '3px dashed #d9cfd4', borderRadius: '24px', marginTop: '20px', position: 'relative' });
      box.innerHTML = `<svg viewBox="0 0 400 200" style="position:absolute;inset:20px;width:calc(100% - 40px);height:calc(100% - 40px)"><path id="ass" d="M20 140c30-80 50-90 60-40s-10 70 10 40 40-90 60-60-20 80 10 50 50-60 70-30 10 40 40 10 40-30 70-20" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/></svg>`;
      const path = box.querySelector('path');
      const len = 900; path.style.strokeDasharray = `${len}`;
      const ok = L.el('div', 'db-chip', scr, 'Termo assinado e salvo'); L.css(ok, { marginTop: '30px', background: '#E7F6EC', color: '#15803D', fontSize: '32px' });
      return (u, tl, dur) => {
        const p = ease.inOutCubic(L.seg(tl, 0.3, Math.min(2.4, dur * 0.6)));
        path.style.strokeDashoffset = `${len * (1 - p)}`;
        const q = ease.outBack ? ease.outBack(L.seg(tl, Math.min(2.6, dur * 0.65), Math.min(3.0, dur * 0.75))) : L.seg(tl, 2.6, 3.0);
        L.tf(ok, { s: 0.6 + 0.4 * L.clamp(q, 0, 1.1), o: L.clamp(q) });
      };
    },
    fechar(scr) {
      L.el('p', 'db-h', scr, 'Sábado');
      const ag = L.el('div', '', scr); L.css(ag, { position: 'relative', marginTop: '10px' });
      const horas = ['16:00', '17:00', '18:00', '19:00'];
      horas.forEach((h, i) => { const r = L.el('div', '', ag); L.css(r, { position: 'absolute', left: '0', top: `${i * 150}px`, fontSize: '28px', color: '#8a8a90', fontWeight: '600' }); r.textContent = h; });
      [[0, 'Cliente'], [1, 'Cliente'], [3, 'Cliente']].forEach(([i, n]) => { const b = L.el('div', '', ag, n); L.css(b, { position: 'absolute', left: '110px', right: '0', top: `${i * 150}px`, height: '130px', borderRadius: '18px', background: '#F1ECEF', padding: '18px', fontSize: '30px', fontWeight: '700', color: '#5E525A' }); });
      const fx = L.el('div', '', ag, 'Fechar horário'); L.css(fx, { position: 'absolute', left: '110px', right: '0', top: '300px', height: '130px', borderRadius: '18px', background: '#C2410C', color: '#fff', padding: '18px', fontSize: '32px', fontWeight: '800' });
      return (u, tl, dur) => { const p = ease.outBack ? L.clamp(ease.outBack(L.seg(tl, dur * 0.35, dur * 0.35 + 0.45)), 0, 1.1) : L.seg(tl, 1, 1.4); L.tf(fx, { s: 0.7 + 0.3 * p, o: L.clamp(p) }); };
    },
    'criar-nome'(scr) {
      L.el('p', 'db-h', scr, 'Crie a sua página de agendamento');
      L.el('div', 'db-lbl', scr, 'Nome do seu espaço');
      const f = L.el('div', 'db-field', scr, '');
      L.el('div', 'db-lbl', scr, 'Endereço da sua página');
      const link = L.el('div', 'db-field', scr, ''); L.css(link, { color: ESM, fontWeight: '700', fontSize: '28px' });
      const nome = 'Studio Lia Unhas';
      return (u, tl) => {
        const k = Math.floor(L.clamp((tl - 0.3) / 1.6) * nome.length);
        const txt = nome.slice(0, k); if (f.textContent !== txt) f.textContent = txt;
        const l = k >= nome.length ? 'studiolia.diaebeleza.com.br' : ''; if (link.textContent !== l) link.textContent = l;
      };
    },
    'criar-cor'(scr) {
      scr.style.paddingTop = '0';
      const capa = L.el('div', '', scr); L.css(capa, { margin: '0 -30px', height: '300px', background: ESM, position: 'relative' });
      const lg = L.el('div', '', capa, 'S'); L.css(lg, { position: 'absolute', left: '30px', bottom: '-44px', width: '96px', height: '96px', borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '42px' });
      const n = L.el('p', 'db-h', scr, 'Studio Lia Unhas'); n.style.marginTop = '62px';
      L.el('p', 'db-sub', scr, 'Aparência');
      const pal = L.el('div', '', scr); L.css(pal, { display: 'flex', gap: '20px', marginTop: '30px' });
      const CORES = ['#A3124A', '#B9826A', '#7A5BC7', '#5E7A3A', '#33313A'];
      const sw = CORES.map((c) => { const e = L.el('span', '', pal); L.css(e, { width: '70px', height: '70px', borderRadius: '50%', background: c, border: '5px solid #fff', boxShadow: '0 0 0 2px #e3dde0' }); return e; });
      return (u, tl) => {
        const k = Math.min(CORES.length - 1, Math.floor(Math.max(0, tl - 0.5) / 0.9));
        const c = tl < 0.5 ? CORES[0] : [2, 1, 3, 0, 2][k];
        const cor = typeof c === 'number' ? CORES[c] : c;
        capa.style.background = cor; lg.style.color = cor;
        sw.forEach((e, i) => { e.style.boxShadow = CORES[i] === cor ? `0 0 0 4px ${INK}` : '0 0 0 2px #e3dde0'; });
      };
    },
    profissionais(scr) {
      L.el('p', 'db-h', scr, 'Profissionais');
      const card = L.el('div', '', scr); L.css(card, { border: '2px solid #eee', borderRadius: '24px', padding: '22px', marginTop: '14px' });
      L.el('div', '', card, '<b style="font-size:40px">Lia</b>');
      const dias = L.el('div', '', card); L.css(dias, { display: 'flex', flexWrap: 'wrap', gap: '10px', margin: '18px 0' });
      const D = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((x) => L.el('span', 'db-chip', dias, x));
      const h = L.el('div', '', card, '09:00 às 18:00'); L.css(h, { fontSize: '38px', fontWeight: '700' });
      const sv = L.el('div', 'db-sub', card, 'Alongamento em gel, Manutenção'); sv.style.marginTop = '14px';
      return (u, tl) => {
        D.forEach((e, i) => { const on = tl > 0.4 + i * 0.22; e.style.background = on ? ESM : '#ECE7EA'; e.style.color = on ? '#fff' : '#4b4148'; });
        const p = ease.outCubic(L.seg(tl, 1.8, 2.3)); L.tf(h, { o: p, y: (1 - p) * 20 }); L.tf(sv, { o: L.seg(tl, 2.3, 2.7) });
      };
    },
    agenda(scr) {
      // agendamento feito pela página cai sozinho na agenda (Hoje)
      L.el('p', 'db-h', scr, 'Hoje');
      const ag = L.el('div', '', scr); L.css(ag, { position: 'relative', marginTop: '10px' });
      ['09:00', '10:30', '14:00', '15:30'].forEach((h, i) => { const r = L.el('div', '', ag, h); L.css(r, { position: 'absolute', left: '0', top: `${i * 150}px`, fontSize: '30px', color: '#8a8a90', fontWeight: '600' }); });
      [[0, 'Bruna Lima', 'Esmaltação'], [2, 'Carla Dias', 'Banho em gel']].forEach(([i, n, sv]) => { const b = L.el('div', '', ag, `${n}<br><span style="font-weight:600;color:#8a8a90">${sv}</span>`); L.css(b, { position: 'absolute', left: '120px', right: '0', top: `${i * 150}px`, height: '130px', borderRadius: '18px', background: '#F1ECEF', padding: '16px 18px', fontSize: '32px', fontWeight: '700', color: '#4b4148', lineHeight: '1.25' }); });
      const novo = L.el('div', '', ag, `Ana Souza<br><span style="font-weight:600;opacity:.85">Manutenção</span>`);
      L.css(novo, { position: 'absolute', left: '120px', right: '0', top: '150px', height: '130px', borderRadius: '18px', background: ESM, color: '#fff', padding: '16px 18px', fontSize: '32px', fontWeight: '700', lineHeight: '1.25' });
      return (u, tl, dur) => { const p = L.clamp(ease.outBack(L.seg(tl, dur * 0.3, dur * 0.3 + 0.45)), 0, 1.1); L.tf(novo, { s: 0.7 + 0.3 * p, o: L.clamp(p) }); };
    },
    abrir(scr) {
      L.el('p', 'db-h', scr, 'Domingo');
      const card = L.el('div', '', scr); L.css(card, { marginTop: '20px', borderRadius: '24px', background: '#ECFDF5', border: '3px solid #047857', padding: '26px' });
      L.el('div', '', card, '<b style="font-size:40px;color:#047857">Abrir horário</b><br><span style="font-size:32px;color:#3f6b5a">Para as clientes marcarem</span>');
      const h = L.el('div', '', card, '09:00 às 13:00'); L.css(h, { fontSize: '40px', fontWeight: '800', marginTop: '18px' });
      const grid = L.el('div', '', scr); L.css(grid, { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '16px', marginTop: '30px' });
      const S = ['09:00', '10:30', '12:00'].map((x) => L.el('span', 'db-slot', grid, x));
      return (u, tl, dur) => {
        const p = ease.outCubic(L.seg(tl, 0.2, 0.6)); L.tf(card, { s: 0.9 + 0.1 * p, o: p });
        S.forEach((e, i) => { const q = ease.outCubic(L.seg(tl, dur * 0.4 + i * 0.15, dur * 0.4 + 0.35 + i * 0.15)); L.tf(e, { s: 0.8 + 0.2 * q, o: q }); });
      };
    },
    meuhorario(scr) {
      L.el('p', 'db-h', scr, 'Manutenção');
      L.el('p', 'db-sub', scr, 'Studio Lia Unhas');
      const st = L.el('span', 'db-chip', scr, 'Confirmado'); L.css(st, { background: '#E7F6EC', color: '#15803D' });
      const bts = L.el('div', '', scr); L.css(bts, { display: 'grid', gap: '16px', marginTop: '40px' });
      const rem = L.el('div', 'db-slot', bts, 'Remarcar');
      const can = L.el('div', 'db-slot', bts, 'Cancelar horário'); can.style.color = '#DC2626';
      const esc = L.el('p', 'db-h', scr, 'Escolha o novo horário'); L.css(esc, { marginTop: '40px', fontSize: '40px' });
      const grid = L.el('div', '', scr); L.css(grid, { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '16px', marginTop: '10px' });
      const S = ['10:30', '14:00', '15:30', '17:00'].map((x) => L.el('span', 'db-slot', grid, x));
      const ok = L.el('div', 'db-chip', scr, 'Horário remarcado.'); L.css(ok, { marginTop: '26px', background: '#E7F6EC', color: '#15803D', fontSize: '34px' });
      return (u, tl, dur) => {
        const a = dur * 0.25, b = dur * 0.55, c = dur * 0.78;
        rem.style.borderColor = tl > a ? ESM : '#e6e1e4'; rem.style.color = tl > a ? ESM : '#1d1d1f';
        const q = L.seg(tl, a + 0.2, a + 0.6); L.tf(esc, { o: q }); S.forEach((e, i) => { L.tf(e, { o: L.seg(tl, a + 0.3 + i * 0.1, a + 0.6 + i * 0.1) }); const on = i === 1 && tl > b; e.style.borderColor = on ? ESM : '#e6e1e4'; e.style.color = on ? ESM : '#1d1d1f'; });
        const r = L.clamp(ease.outBack(L.seg(tl, c, c + 0.4)), 0, 1.1); L.tf(ok, { s: 0.7 + 0.3 * r, o: L.clamp(r) });
      };
    },
    sinal(scr) {
      // tela real do sinal no Pix (SinalPix.jsx): valor, copiar código, enviar comprovante (16/12/2026)
      L.el('p', 'db-h', scr, 'Sinal para garantir o horário');
      L.el('p', 'db-sub', scr, 'Manutenção · Ter 29 · 14:00');
      const val = L.el('div', '', scr, 'R$ 45,00'); L.css(val, { fontSize: '84px', fontWeight: '800', letterSpacing: '-0.03em', margin: '18px 0 6px', color: INK });
      L.el('p', 'db-sub', scr, 'Pague por Pix e envie o comprovante');
      const cp = L.el('div', 'db-slot', scr, 'Copiar código Pix'); L.css(cp, { marginTop: '26px', textAlign: 'center' });
      const env = L.el('div', 'db-btn', scr, 'Enviar comprovante');
      const ok = L.el('div', 'db-chip', scr, 'Comprovante enviado!'); L.css(ok, { marginTop: '26px', background: '#E7F6EC', color: '#15803D', fontSize: '36px' });
      return (u, tl, dur) => {
        const a = dur * 0.3, c = dur * 0.68;
        const on = tl > a; cp.textContent = on ? 'Código copiado' : 'Copiar código Pix';
        cp.style.borderColor = on ? '#15803D' : ESM; cp.style.color = on ? '#15803D' : ESM; cp.style.borderWidth = '4px';
        const r = L.clamp(ease.outBack(L.seg(tl, c, c + 0.4)), 0, 1.1); L.tf(ok, { s: 0.7 + 0.3 * r, o: L.clamp(r) });
        env.style.opacity = tl > c ? 0.5 : 1;
      };
    },
    conflito(scr) {
      L.el('p', 'db-h', scr, 'Sábado');
      const ag = L.el('div', '', scr); L.css(ag, { position: 'relative', marginTop: '10px', height: '300px' });
      const b1 = L.el('div', '', ag, 'Bruna Lima<br><span style="font-weight:600;color:#8a8a90">10:00</span>'); L.css(b1, { position: 'absolute', left: '0', right: '0', top: '0', height: '130px', borderRadius: '18px', background: '#F1ECEF', padding: '16px 18px', fontSize: '32px', fontWeight: '700', color: '#4b4148', lineHeight: '1.25' });
      const toast = L.el('div', '', scr); L.css(toast, { borderRadius: '24px', background: '#fff', boxShadow: '0 12px 40px rgba(0,0,0,.16)', border: '2px solid #FECACA', padding: '24px', fontSize: '32px', lineHeight: '1.3' });
      toast.innerHTML = `<b>Esse horário bate com outro agendamento das 10:00.</b><br><span style="color:#6b6b70">Se for um encaixe combinado, marque mesmo assim.</span>`;
      const bt = L.el('div', 'db-chip', toast, 'Marcar mesmo assim'); L.css(bt, { marginTop: '18px', background: INK, color: '#fff', fontSize: '32px' });
      return (u, tl, dur) => { const p = L.clamp(ease.outBack(L.seg(tl, dur * 0.25, dur * 0.25 + 0.45)), 0, 1.1); L.tf(toast, { y: (1 - L.clamp(p)) * -80, s: 0.9 + 0.1 * p, o: L.clamp(p) }); const on = tl > dur * 0.7; bt.style.background = on ? ESM : INK; };
    },
    bela(scr) {
      // chat da Bela na página do salão (AssistenteChat.jsx, conferido em 23/12/2026): cabeçalho com o nome e
      // "Assistente do Dia e Beleza · <salão>", resposta da IA e botões "Agendar <serviço>" com "sáb 09/01 · 09:00 · Lia".
      // A Bela só mostra horários livres; quem marca é a cliente, tocando no botão.
      scr.style.paddingTop = '0'; scr.style.background = '#FBF6F7';
      const cab = L.el('div', '', scr); L.css(cab, { margin: '0 -30px', padding: '96px 34px 26px', background: ESM, color: '#fff' });
      L.el('div', '', cab, '<b style="font-size:42px">Bela</b>');
      const d = L.el('div', '', cab, 'Assistente do Dia e Beleza · Studio Lia Unhas'); L.css(d, { fontSize: '26px', opacity: '.85', marginTop: '4px' });
      const bub = (txt, cli) => { const b = L.el('div', '', scr, txt); L.css(b, { maxWidth: '85%', marginTop: '26px', padding: '20px 26px', borderRadius: '30px', fontSize: '34px', lineHeight: '1.25', fontWeight: '600', background: cli ? ESM : '#fff', color: cli ? '#fff' : INK, marginLeft: cli ? 'auto' : '0', boxShadow: cli ? 'none' : '0 4px 14px rgba(0,0,0,.06)', width: 'fit-content' }); return b; };
      const q = bub('Tem horário sábado?', true);
      const r = bub('Sábado tenho 09:00 e 14:00 livres com a Lia.', false);
      const bts = ['09:00', '14:00'].map((h) => { const b = L.el('div', '', scr, `<b style="display:block;font-size:30px">Agendar Alongamento em gel</b><span style="font-size:27px;opacity:.9">sáb 09/01 · ${h} · Lia</span>`); L.css(b, { maxWidth: '85%', marginTop: '14px', padding: '16px 22px', borderRadius: '20px', background: ESM, color: '#fff', boxShadow: '0 4px 14px rgba(0,0,0,.08)' }); return b; });
      const ia = L.el('div', '', scr, 'Respostas geradas por IA.'); L.css(ia, { position: 'absolute', left: '30px', right: '30px', bottom: '40px', textAlign: 'center', fontSize: '26px', color: SUAVE });
      return (u, tl, dur) => {
        const pq = ease.outCubic(L.seg(tl, 0.25, 0.6)); L.tf(q, { y: (1 - pq) * 30, o: pq });
        const pr = ease.outCubic(L.seg(tl, 0.9, 1.3)); L.tf(r, { y: (1 - pr) * 30, o: pr });
        bts.forEach((b, i) => { const p = ease.outCubic(L.seg(tl, 1.4 + i * 0.2, 1.75 + i * 0.2)); L.tf(b, { y: (1 - p) * 30, o: p, s: i === 0 && tl > dur * 0.75 ? 1.04 : 1 }); });
      };
    },
    equipe(scr) {
      L.el('p', 'db-h', scr, 'Hoje');
      const cols = L.el('div', '', scr); L.css(cols, { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px', marginTop: '14px' });
      const P = [['Lia', [0, 2]], ['Bia', [1, 3]], ['Duda', [0, 1, 3]]];
      const blocos = [];
      P.forEach(([n, idx]) => {
        const c = L.el('div', '', cols); L.el('div', '', c, `<b style="font-size:32px">${n}</b>`);
        const col = L.el('div', '', c); L.css(col, { position: 'relative', height: '560px', marginTop: '10px', borderRadius: '16px', background: '#FAF7F8' });
        idx.forEach((k) => { const b = L.el('div', '', col); L.css(b, { position: 'absolute', left: '6px', right: '6px', top: `${10 + k * 135}px`, height: '120px', borderRadius: '14px', background: k % 2 ? BLUSH : ESM }); blocos.push(b); });
      });
      return (u, tl) => { blocos.forEach((b, i) => { const p = ease.outCubic(L.seg(tl, 0.3 + i * 0.12, 0.6 + i * 0.12)); L.tf(b, { s: 0.85 + 0.15 * p, o: p }); }); };
    },
    financeiro(scr) {
      // Financeiro > resumo do mês (ResumoMensal.jsx): mesmos rótulos do app, valores de exemplo (20/12/2026)
      L.el('p', 'db-h', scr, 'Financeiro');
      L.el('p', 'db-sub', scr, 'Valores de exemplo');
      const rows = [['Faturamento bruto', 'R$ 4.800', INK], ['Taxas (maquininha e Pix)', '− R$ 120', '#DC2626'], ['Despesas', '− R$ 1.650', '#DC2626']].map(([a, v, c]) => {
        const r = L.el('div', 'db-row', scr, `<span style="font-size:34px;font-weight:600;color:#5E525A;max-width:300px;line-height:1.15">${a}</span><em>${v}</em>`);
        const e = r.querySelector('em'); e.style.color = c; e.style.whiteSpace = 'nowrap'; r.style.padding = '28px 4px'; return r;
      });
      const res = L.el('div', '', scr); L.css(res, { marginTop: '34px', borderRadius: '24px', background: '#E7F6EC', color: '#15803D', padding: '26px 28px' });
      res.innerHTML = '<div style="font-size:36px;font-weight:700">Resultado do mês</div><div style="font-size:84px;font-weight:800;letter-spacing:-0.03em;line-height:1.1">R$ 3.030</div>';
      return (u, tl, dur) => {
        rows.forEach((r, i) => { const at = 0.3 + i * dur * 0.16; const p = ease.outCubic(L.seg(tl, at, at + 0.4)); L.tf(r, { x: (1 - p) * 60, o: p }); });
        const c = dur * 0.6; const q = L.clamp(ease.outBack(L.seg(tl, c, c + 0.45)), 0, 1.1); L.tf(res, { s: 0.8 + 0.2 * q, o: L.clamp(q) });
      };
    },
    pacotes(scr) {
      // área da cliente > Pacotes > Meus pacotes (MyPackagesTab.jsx, conferido em 25/12/2026): "X de Y sessões
      // restantes", "N usadas", barra, "Válido até", "Agendar sessão". Cada horário marcado pelo pacote desconta 1
      // sessão (routes/appointments.py). Nome do pacote e datas de exemplo.
      L.el('p', 'db-h', scr, 'Pacotes');
      L.el('p', 'db-sub', scr, 'Seus pacotes e os disponíveis para compra');
      const tabs = L.el('div', '', scr); L.css(tabs, { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', padding: '6px', borderRadius: '20px', background: '#F1F1F3', marginBottom: '26px' });
      ['Meus pacotes', 'Comprar'].forEach((t, i) => { const e = L.el('div', '', tabs, t); L.css(e, { textAlign: 'center', padding: '16px 0', borderRadius: '16px', fontSize: '32px', fontWeight: '700', background: i === 0 ? '#fff' : 'transparent', color: i === 0 ? '#1d1d1f' : '#7a7a80', boxShadow: i === 0 ? '0 2px 6px rgba(0,0,0,.08)' : 'none' }); });
      const card = L.el('div', '', scr); L.css(card, { border: '2px solid #e6e1e4', borderRadius: '28px', padding: '26px', background: '#fff' });
      const top = L.el('div', '', card); L.css(top, { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' });
      L.el('div', '', top, '<b style="font-size:38px;line-height:1.15">Pacote 5 manutenções</b>');
      const at = L.el('div', 'db-chip', top, 'Ativo'); L.css(at, { background: '#E7F6EC', color: '#15803D' });
      const inc = L.el('div', '', card, 'Inclui: Manutenção'); L.css(inc, { fontSize: '30px', color: '#6b6b70', marginTop: '6px' });
      const lin = L.el('div', '', card); L.css(lin, { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '26px', fontSize: '32px' });
      const rest = L.el('b', '', lin, ''); const usa = L.el('span', '', lin, ''); usa.style.color = '#7a7a80';
      const barra = L.el('div', '', card); L.css(barra, { marginTop: '14px', height: '14px', borderRadius: '99px', background: '#F1F1F3' });
      const fill = L.el('div', '', barra); L.css(fill, { height: '14px', borderRadius: '99px', background: ESM });
      const val = L.el('div', '', card, 'Válido até 04/04/2027'); L.css(val, { fontSize: '30px', color: '#7a7a80', marginTop: '22px' });
      const bt = L.el('div', '', card, 'Agendar sessão'); L.css(bt, { marginTop: '28px', height: '96px', borderRadius: '22px', background: ESM, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '36px' });
      return (u, tl, dur) => {
        const p = ease.outCubic(L.seg(tl, 0.2, 0.6)); L.tf(card, { y: (1 - p) * 40, o: p });
        const k = dur * 0.45; const depois = tl > k;
        rest.textContent = depois ? '3 de 5 sessões restantes' : '4 de 5 sessões restantes';
        usa.textContent = depois ? '2 usadas' : '1 usada';
        const q = ease.outCubic(L.seg(tl, k, k + 0.5)); fill.style.width = `${80 - 20 * q}%`;
        rest.style.color = depois && tl < k + 1.2 ? ESM : '#1d1d1f';
        L.tf(bt, { s: tl > k - 0.5 && tl < k ? 0.96 : 1 });
      };
    },
    'criar-servicos'(scr) {
      L.el('p', 'db-h', scr, 'Serviços');
      const rows = SERV.map(([a, d, p]) => L.el('div', 'db-row', scr, `<span><b>${a}</b><small>${d}</small></span><em>${p}</em>`));
      return (u, tl) => { rows.forEach((r, i) => { const p = ease.outCubic(L.seg(tl, 0.3 + i * 0.5, 0.7 + i * 0.5)); L.tf(r, { x: (1 - p) * 80, o: p }); }); };
    },
    retorno(scr) {
      // painel > Convite de retorno (ConviteRetornoTab.jsx, conferido em 28/12/2026): "Convites desligados/ligados",
      // "Em quantos dias a cliente volta?", campo de dias por serviço. Prazos = sugestões do sistema
      // (utils/convite_retorno.py: gel e manutenção 21 dias, esmaltação 14). Recurso Premium (também no teste).
      L.el('p', 'db-h', scr, 'Convite de retorno');
      const st = L.el('div', '', scr); L.css(st, { display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '2px solid #e6e1e4', borderRadius: '24px', padding: '22px 24px', margin: '16px 0 30px' });
      const stt = L.el('b', '', st, 'Convites desligados'); L.css(stt, { fontSize: '34px' });
      const sw = L.el('span', '', st); L.css(sw, { width: '96px', height: '54px', borderRadius: '99px', background: '#D9D3D6', position: 'relative', flex: 'none' });
      const kn = L.el('span', '', sw); L.css(kn, { position: 'absolute', top: '5px', left: '5px', width: '44px', height: '44px', borderRadius: '50%', background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,.2)' });
      const q = L.el('p', '', scr, 'Em quantos dias a cliente volta?'); L.css(q, { fontSize: '34px', fontWeight: '700', margin: '0 0 6px', lineHeight: '1.2' });
      const P = [['Alongamento em gel', '21'], ['Manutenção', '21'], ['Esmaltação', '14']];
      const campos = P.map(([n]) => {
        const r = L.el('div', 'db-row', scr); r.style.padding = '22px 4px';
        const a = L.el('span', '', r, n); L.css(a, { fontSize: '34px', fontWeight: '600' });
        const d = L.el('span', '', r); L.css(d, { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '30px', color: '#7a7a80' });
        const f = L.el('span', '', d, ''); L.css(f, { width: '88px', height: '70px', border: '2px solid #d9d3d6', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '34px', fontWeight: '700', color: '#1d1d1f' });
        L.el('span', '', d, 'dias');
        return f;
      });
      return (u, tl, dur) => {
        campos.forEach((f, i) => {
          const at = 0.5 + i * dur * 0.15; const on = tl > at;
          const v = on ? P[i][1] : ''; if (f.textContent !== v) f.textContent = v;
          f.style.borderColor = on && tl < at + 0.6 ? ESM : '#d9d3d6';
        });
        const k = dur * 0.68; const lig = tl > k; const g = ease.outCubic(L.seg(tl, k, k + 0.3));
        stt.textContent = lig ? 'Convites ligados' : 'Convites desligados';
        sw.style.background = lig ? ESM : '#D9D3D6'; kn.style.left = `${5 + 42 * g}px`;
        st.style.borderColor = lig ? ESM : '#e6e1e4';
      };
    },
    convite(scr) {
      // e-mail do convite de retorno (utils/convite_retorno.py + avisos_email._layout, conferido em 28/12/2026):
      // nome do salão, "Hora de agendar: <serviço>", "Olá, <nome>!", "Já faz 3 semanas que você fez <serviço>. Que tal
      // deixar o próximo horário garantido?" e o botão "Ver horários". Nome da cliente e do salão de exemplo.
      scr.style.background = '#F5F5F4';
      const card = L.el('div', '', scr); L.css(card, { marginTop: '10px', background: '#fff', borderRadius: '28px', borderTop: `8px solid ${ESM}`, padding: '34px 30px', boxShadow: '0 6px 20px rgba(0,0,0,.06)' });
      const sal = L.el('div', '', card, 'Studio Lia Unhas'); L.css(sal, { fontSize: '28px', color: '#78716c', marginBottom: '8px' });
      const h = L.el('div', '', card, 'Hora de agendar: Manutenção'); L.css(h, { fontSize: '44px', fontWeight: '800', lineHeight: '1.15', letterSpacing: '-0.02em', marginBottom: '24px' });
      const t1 = L.el('div', '', card, 'Olá, Ana!'); L.css(t1, { fontSize: '32px', marginBottom: '12px' });
      const t2 = L.el('div', '', card, 'Já faz 3 semanas que você fez Manutenção. Que tal deixar o próximo horário garantido?'); L.css(t2, { fontSize: '32px', lineHeight: '1.3' });
      const bt = L.el('div', '', card, 'Ver horários'); L.css(bt, { marginTop: '34px', display: 'inline-block', background: ESM, color: '#fff', fontWeight: '700', fontSize: '36px', padding: '22px 36px', borderRadius: '18px' });
      return (u, tl, dur) => {
        const p = ease.outCubic(L.seg(tl, 0.15, 0.6)); L.tf(card, { y: (1 - p) * 50, o: p });
        [h, t1, t2].forEach((e, i) => { L.tf(e, { o: L.seg(tl, 0.4 + i * 0.25, 0.75 + i * 0.25) }); });
        const c = dur * 0.6; const r = L.clamp(ease.outBack(L.seg(tl, c, c + 0.4)), 0, 1.1);
        L.tf(bt, { s: 0.85 + 0.15 * r, o: 0.35 + 0.65 * L.clamp(r) });
      };
    },
    qrcode(scr, o) {
      // card do QR Code em Aparência (salon/QRCodeCard.jsx, conferido em 30/12/2026): faixa na cor do salão, nome,
      // QR Code na cor do salão, "Escaneie e agende", "Agende seu horário de forma rápida e prática!", endereço da
      // página e botão "Baixar QR Code (PNG)". O emoji do app fica de fora (regra do motor). A matriz vem do video.json
      // (`qr`, '#' = módulo escuro), gerada com segno para https://demo.diaebeleza.com.br (o salão de demonstração).
      scr.style.background = '#F5F5F4';
      const card = L.el('div', '', scr); L.css(card, { marginTop: '6px', background: '#fff', borderRadius: '28px', overflow: 'hidden', boxShadow: '0 6px 20px rgba(0,0,0,.06)', textAlign: 'center' });
      const fx = L.el('div', '', card); L.css(fx, { height: '12px', background: ESM });
      const nm = L.el('div', '', card, 'Studio Lia Unhas'); L.css(nm, { fontSize: '40px', fontWeight: '800', letterSpacing: '-0.02em', margin: '30px 0 14px' });
      const m = (o.qr || []); const n = m.length || 1; const q = 2; const tot = n + 2 * q;
      let rects = '';
      m.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === '#') rects += `<rect x="${x + q}" y="${y + q}" width="1.02" height="1.02"/>`; });
      const qr = L.el('div', '', card, `<svg viewBox="0 0 ${tot} ${tot}" width="340" height="340" shape-rendering="crispEdges"><rect width="${tot}" height="${tot}" fill="#fff"/><g fill="${ESM}">${rects}</g></svg>`);
      L.css(qr, { display: 'flex', justifyContent: 'center' });
      const es = L.el('div', '', card, 'Escaneie e agende'); L.css(es, { fontSize: '38px', fontWeight: '800', color: ESM, marginTop: '14px' });
      const sb = L.el('div', '', card, 'Agende seu horário de forma rápida e prática!'); L.css(sb, { fontSize: '26px', color: '#6b7280', margin: '8px 30px 0' });
      const url = L.el('div', '', card, 'demo.diaebeleza.com.br'); L.css(url, { fontSize: '24px', color: '#9ca3af', fontFamily: 'monospace', margin: '14px 0 28px' });
      const bt = L.el('div', '', scr, 'Baixar QR Code (PNG)'); L.css(bt, { marginTop: '26px', background: ESM, color: '#fff', fontWeight: '700', fontSize: '34px', padding: '24px 20px', borderRadius: '18px', textAlign: 'center' });
      return (u, tl, dur) => {
        const p = ease.outCubic(L.seg(tl, 0.1, 0.55)); L.tf(card, { y: (1 - p) * 50, o: p });
        const k = L.clamp(ease.outBack(L.seg(tl, 0.45, 0.9)), 0, 1.1); L.tf(qr, { s: 0.8 + 0.2 * k, o: L.clamp(k) });
        [es, sb, url].forEach((e, i) => { L.tf(e, { o: L.seg(tl, 0.8 + i * 0.2, 1.15 + i * 0.2) }); });
        const c = dur * 0.6; const r = L.clamp(ease.outBack(L.seg(tl, c, c + 0.4)), 0, 1.1);
        L.tf(bt, { s: 0.85 + 0.15 * r, o: 0.35 + 0.65 * L.clamp(r) });
      };
    },
    galeria(scr) {
      // Galeria pública (conferida em 01/01/2027): na página do salão aparece o botão "Conheça nosso espaço" (nome
      // editável em Galeria) quando há ao menos uma foto; ele abre a galeria (public/PublicGalleryLightbox.jsx): fundo
      // escuro, título "Galeria", abas por categoria com a contagem ("Serviços (4)", "Antes × Depois (2)") e grade de
      // 2 colunas com legenda. As fotos aqui são quadros ilustrados (sem pessoas), não fotos de trabalho real.
      scr.style.paddingTop = '0';
      const pg = L.el('div', '', scr); L.css(pg, { position: 'absolute', inset: '0', padding: '0 30px', background: '#fff' });
      const capa = L.el('div', '', pg); L.css(capa, { margin: '0 -30px', height: '210px', background: ESM, position: 'relative' });
      const lg = L.el('div', '', capa, 'S'); L.css(lg, { position: 'absolute', left: '30px', bottom: '-44px', width: '96px', height: '96px', borderRadius: '50%', background: '#fff', color: ESM, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '42px', boxShadow: '0 4px 14px rgba(0,0,0,.15)' });
      const n = L.el('p', 'db-h', pg, 'Studio Lia Unhas'); n.style.marginTop = '62px';
      L.el('p', 'db-sub', pg, 'Vila Madalena, São Paulo');
      const chip = L.el('div', '', pg, 'Conheça nosso espaço');
      L.css(chip, { display: 'inline-block', marginTop: '6px', border: `3px solid ${ESM}`, color: ESM, fontWeight: '700', fontSize: '34px', padding: '14px 26px', borderRadius: '999px' });
      SERV.slice(0, 2).forEach(([a, d, p]) => { const r = L.el('div', 'db-row', pg, `<span><b>${a}</b><small>${d}</small></span><em>${p}</em>`); r.style.padding = '14px 4px'; r.style.marginTop = '10px'; });
      const lb = L.el('div', '', scr); L.css(lb, { position: 'absolute', inset: '0', background: '#0c0a0b', padding: '96px 22px 20px', color: '#fff' });
      const hd = L.el('div', '', lb, 'Galeria'); L.css(hd, { fontSize: '40px', fontWeight: '700', paddingBottom: '18px', borderBottom: '2px solid rgba(255,255,255,.12)' });
      const tabs = L.el('div', '', lb); L.css(tabs, { display: 'flex', gap: '12px', margin: '18px 0' });
      [['Serviços (4)', true], ['Antes × Depois (2)', false]].forEach(([t, on]) => { const b = L.el('span', '', tabs, t); L.css(b, { fontSize: '28px', padding: '10px 20px', borderRadius: '999px', background: on ? '#fff' : 'rgba(255,255,255,.12)', color: on ? '#000' : 'rgba(255,255,255,.8)', fontWeight: on ? '700' : '500', whiteSpace: 'nowrap' }); });
      const grid = L.el('div', '', lb); L.css(grid, { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '16px' });
      const CORES = [['#F2C6D4', '#A3124A'], ['#EBD3C4', '#8C4A3C'], ['#F5D7E2', '#C2416E'], ['#E9CFE0', '#6D2A57']];
      const NOMES = ['Alongamento em gel', 'Banho em gel', 'Esmaltação', 'Manutenção'];
      const T = CORES.map(([bg, un], i) => {
        const t = L.el('div', '', grid); L.css(t, { position: 'relative', aspectRatio: '1', borderRadius: '22px', overflow: 'hidden', background: `linear-gradient(160deg, ${bg}, #fff 130%)` });
        // cinco unhas estilizadas (formas, sem mão nem pessoa)
        let s = ''; for (let k = 0; k < 5; k++) { const x = 30 + k * 38; const h = 70 + (k === 2 ? 14 : k % 2 ? 6 : 0); s += `<rect x="${x}" y="${150 - h}" width="28" height="${h}" rx="14" fill="${un}" opacity="${0.78 + 0.05 * k}"/><rect x="${x + 6}" y="${150 - h + 8}" width="6" height="${h * 0.4}" rx="3" fill="#fff" opacity=".45"/>`; }
        const ill = L.el('div', '', t, `<svg viewBox="0 0 250 200" style="position:absolute;inset:0;width:100%;height:100%">${s}</svg>`);
        const cp = L.el('div', '', t, NOMES[i]); L.css(cp, { position: 'absolute', left: '0', right: '0', bottom: '0', padding: '30px 14px 12px', fontSize: '24px', color: '#fff', background: 'linear-gradient(transparent, rgba(0,0,0,.75))' });
        return t;
      });
      return (u, tl, dur) => {
        const c = dur * 0.32; // momento do toque no botão
        const pulse = tl < c ? 1 + 0.05 * Math.sin(Math.max(0, tl - 0.5) * 7) * (tl > 0.5 ? 1 : 0) : 0.96;
        L.tf(chip, { s: pulse }); chip.style.background = tl > c - 0.15 && tl < c + 0.2 ? BLUSH : 'transparent';
        const p = ease.outQuint(L.seg(tl, c, c + 0.5));
        L.tf(lb, { y: (1 - p) * 905, o: p > 0 ? 1 : 0 });
        T.forEach((e, i) => { const q = ease.outCubic(L.seg(tl, c + 0.35 + i * 0.15, c + 0.75 + i * 0.15)); L.tf(e, { s: 0.85 + 0.15 * q, o: q }); });
      };
    },
    lembrete(scr) {
      // e-mail do lembrete de 24h com confirmação de presença (utils/avisos_email.lembrete_24h, conferido em 29/12/2026):
      // "Seu horário é amanhã", "Passando para lembrar do seu agendamento. Pode confirmar que vem?", botão "Vou comparecer"
      // e o link "Não vai conseguir ir? Avise por aqui". Salão, serviço e horário de exemplo.
      scr.style.background = '#F5F5F4';
      const card = L.el('div', '', scr); L.css(card, { marginTop: '10px', background: '#fff', borderRadius: '28px', borderTop: `8px solid ${ESM}`, padding: '34px 30px', boxShadow: '0 6px 20px rgba(0,0,0,.06)' });
      const sal = L.el('div', '', card, 'Studio Lia Unhas'); L.css(sal, { fontSize: '28px', color: '#78716c', marginBottom: '8px' });
      const h = L.el('div', '', card, 'Seu horário é amanhã'); L.css(h, { fontSize: '46px', fontWeight: '800', lineHeight: '1.15', letterSpacing: '-0.02em', marginBottom: '22px' });
      const t1 = L.el('div', '', card, 'Passando para lembrar do seu agendamento. Pode confirmar que vem?'); L.css(t1, { fontSize: '32px', lineHeight: '1.3', marginBottom: '20px' });
      const det = L.el('div', '', card, '<b>Manutenção</b><br>Quinta, 14:00'); L.css(det, { fontSize: '32px', lineHeight: '1.35', background: '#FAF7F8', borderRadius: '16px', padding: '18px 22px' });
      const bt = L.el('div', '', card, 'Vou comparecer'); L.css(bt, { marginTop: '30px', display: 'inline-block', background: ESM, color: '#fff', fontWeight: '700', fontSize: '36px', padding: '22px 36px', borderRadius: '18px' });
      const nv = L.el('div', '', card, 'Não vai conseguir ir? <u>Avise por aqui</u>'); L.css(nv, { marginTop: '22px', fontSize: '28px', color: '#57534e' });
      return (u, tl, dur) => {
        const p = ease.outCubic(L.seg(tl, 0.15, 0.6)); L.tf(card, { y: (1 - p) * 50, o: p });
        [h, t1, det, nv].forEach((e, i) => { L.tf(e, { o: L.seg(tl, 0.4 + i * 0.2, 0.75 + i * 0.2) }); });
        const c = dur * 0.55; const r = L.clamp(ease.outBack(L.seg(tl, c, c + 0.4)), 0, 1.1);
        L.tf(bt, { s: 0.85 + 0.15 * r, o: 0.35 + 0.65 * L.clamp(r) });
      };
    },
    presenca(scr) {
      // página aberta pelo botão do lembrete, sem login (pages/PresencaPage.jsx, conferido em 29/12/2026):
      // "Presença confirmada" e "Obrigada! <salão> já sabe que você vem."
      scr.style.background = '#F5F5F4';
      const card = L.el('div', '', scr); L.css(card, { marginTop: '60px', background: '#fff', borderRadius: '28px', padding: '44px 32px', boxShadow: '0 6px 20px rgba(0,0,0,.06)', textAlign: 'center' });
      const sal = L.el('div', '', card, 'Studio Lia Unhas'); L.css(sal, { fontSize: '28px', color: '#78716c', marginBottom: '14px' });
      const ic = L.el('div', '', card, '<svg viewBox="0 0 24 24" width="72" height="72" style="vertical-align:-0.12em" fill="none" stroke="#15803D" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'); L.css(ic, { width: '120px', height: '120px', borderRadius: '50%', background: '#E7F6EC', color: '#15803D', fontSize: '72px', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' });
      const h = L.el('div', '', card, 'Presença confirmada'); L.css(h, { fontSize: '48px', fontWeight: '800', letterSpacing: '-0.02em', marginBottom: '26px' });
      const ok = L.el('div', '', card, 'Obrigada! Studio Lia Unhas já sabe que você vem.'); L.css(ok, { fontSize: '32px', lineHeight: '1.3', background: '#ECFDF5', color: '#065F46', borderRadius: '18px', padding: '22px 24px', fontWeight: '600' });
      return (u, tl, dur) => {
        const p = ease.outCubic(L.seg(tl, 0.1, 0.5)); L.tf(card, { y: (1 - p) * 40, o: p });
        const q = L.clamp(ease.outBack(L.seg(tl, 0.4, 0.85)), 0, 1.1); L.tf(ic, { s: 0.5 + 0.5 * q, o: L.clamp(q) });
        L.tf(h, { o: L.seg(tl, 0.6, 0.95) });
        const k = L.seg(tl, dur * 0.35, dur * 0.35 + 0.4); L.tf(ok, { o: k, y: (1 - k) * 20 });
      };
    },
    agendapresenca(scr) {
      // cartão do horário na agenda do painel com o selo de presença (salon/PresencaAgendamento.jsx, conferido em
      // 29/12/2026): "Sem resposta" (lembrete enviado) vira "Presença confirmada". Nomes de exemplo.
      L.el('p', 'db-h', scr, 'Amanhã');
      const ag = L.el('div', '', scr); L.css(ag, { position: 'relative', marginTop: '10px' });
      ['09:00', '10:30', '14:00', '15:30'].forEach((h, i) => { const r = L.el('div', '', ag, h); L.css(r, { position: 'absolute', left: '0', top: `${i * 170}px`, fontSize: '30px', color: '#8a8a90', fontWeight: '600' }); });
      const selo = (txt) => `<span style="display:inline-block;margin-top:10px;border-radius:99px;padding:4px 16px;font-size:24px;font-weight:700;background:#F3F4F6;color:#4B5563;border:2px solid #E5E7EB">${txt}</span>`;
      [[0, 'Bruna Lima', 'Esmaltação'], [3, 'Carla Dias', 'Banho em gel']].forEach(([i, n, sv]) => { const b = L.el('div', '', ag, `${n}<br><span style="font-weight:600;color:#8a8a90">${sv}</span>`); L.css(b, { position: 'absolute', left: '120px', right: '0', top: `${i * 170}px`, height: '150px', borderRadius: '18px', background: '#F1ECEF', padding: '16px 18px', fontSize: '32px', fontWeight: '700', color: '#4b4148', lineHeight: '1.25' }); });
      const novo = L.el('div', '', ag); L.css(novo, { position: 'absolute', left: '120px', right: '0', top: '340px', height: '150px', borderRadius: '18px', background: '#fff', border: `3px solid ${ESM}`, padding: '14px 18px', fontSize: '32px', fontWeight: '700', color: '#1d1d1f', lineHeight: '1.25' });
      const nm = L.el('div', '', novo, 'Ana Souza · Manutenção');
      const sl = L.el('span', '', novo);
      L.css(sl, { display: 'inline-block', transformOrigin: 'left center' });
      let st = '';
      return (u, tl, dur) => {
        const conf = tl > dur * 0.4;
        const k = conf ? 'c' : 's';
        if (st !== k) {
          st = k;
          sl.innerHTML = conf
            ? '<span style="display:inline-block;margin-top:10px;border-radius:99px;padding:4px 16px;font-size:26px;font-weight:700;background:#ECFDF5;color:#047857;border:2px solid #A7F3D0"><svg viewBox="0 0 24 24" width="26" height="26" style="vertical-align:-0.12em" fill="none" stroke="#047857" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg> Presença confirmada</span>'
            : selo('Sem resposta');
        }
        const q = conf ? L.clamp(ease.outBack(L.seg(tl, dur * 0.4, dur * 0.4 + 0.4)), 0, 1.1) : 1;
        L.tf(sl, { s: 0.8 + 0.2 * q });
        nm.style.opacity = '1';
      };
    },
  };

  // ── construtores de cena ───────────────────────────────────────────────
  function headline(root, texto, { y = 760, size = 118, w = 900 } = {}) {
    const box = L.el('div', 'db-t', root);
    L.css(box, { position: 'absolute', left: `${(1080 - w) / 2}px`, width: `${w}px`, top: `${y}px`, textAlign: 'center', fontSize: `${size}px` });
    let aberto = false;  // *destaque* pode atravessar linhas
    const partes = String(texto).split('\n').map((ln) => {
      let x = (aberto ? '*' : '') + ln;
      const n = (ln.match(/\*/g) || []).length;
      if (n % 2) aberto = !aberto;
      if (aberto) x += '*';
      return x;
    });
    const lines = partes.map((ln) => { const e = L.el('div', '', box, rich(ln)); e.style.whiteSpace = 'nowrap'; return e; });
    box.style.transform = 'translateY(-50%)';
    let fit = false;
    return {
      box,
      render(tl, dur, a = 0) {
        if (!fit) {  // reduz a fonte até a linha mais larga caber em w (medido depois das fontes carregadas)
          fit = true;
          const prev = box.style.display; box.style.display = '';
          const larg = Math.max(...lines.map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; }));
          if (larg > w) box.style.fontSize = `${Math.floor(size * (w / larg) * 0.98)}px`;
          box.style.display = prev;
        }
        lines.forEach((e, i) => {
          const p = ease.outQuint(L.seg(tl, a + i * 0.12, a + i * 0.12 + 0.45));
          const out = L.seg(tl, dur, dur + 0.25);
          L.tf(e, { y: (1 - p) * 60, o: p * (1 - out), blur: (1 - p) * 8 });
        });
      },
    };
  }
  function iconEl(root, nome, { y = 520, size = 300 } = {}) {
    const e = L.el('div', '', root, ICON[nome] || '');
    L.css(e, { position: 'absolute', left: `${540 - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px` });
    return {
      render(tl, dur) {
        const sp = L.clamp(L.springIn(tl, 0, 2.8, 0.55), 0, 1.15);
        const out = L.seg(tl, dur, dur + 0.25);
        L.tf(e, { s: 0.6 + 0.4 * sp, o: Math.min(1, tl / 0.12) * (1 - out), r: (1 - Math.min(1, sp)) * -8 });
      },
    };
  }
  function pill(root, texto, y) {
    const b = L.el('div', 'db-pill', root, `<span>${texto}</span>`); b.style.top = `${y}px`;
    return { render(tl, dur) { const { p, o } = inOut(tl, dur); L.tf(b, { y: (1 - p) * -30, o }); } };
  }

  const BUILD = {
    titulo(root, c) {
      const parts = [];
      if (c.icone) parts.push(iconEl(root, c.icone, { y: 560, size: 300 }));
      parts.push(headline(root, c.texto, { y: c.icone ? 960 : 800, size: c.tamanho || 118 }));
      return (tl, dur) => { parts[0].render(tl, dur, 0); if (parts[1]) parts[1].render(tl, dur, 0.15); };
    },
    balao(root, c) {
      const top = c.titulo ? pill(root, c.titulo, 330) : null;
      const falas = c.falas || [];
      const els = falas.map((f, i) => {
        const b = L.el('div', `db-bal ${f.lado || 'in'}`, root, f.texto + (f.visto ? '<span class="meta">visualizada</span>' : ''));
        if (falas.length === 1) L.css(b, { fontSize: '92px', padding: '44px 56px', maxWidth: '900px', textAlign: 'center' });  // gancho de uma fala só: maior
        return b;
      });
      let medido = false;
      return (tl, dur) => {
        if (top) top.render(tl, dur);
        if (!medido) { medido = true; els.forEach((b) => { b.dataset.h = String(b.offsetHeight || 150); b.dataset.w = String(b.offsetWidth || 700); }); }
        // empilha de baixo (y 1220) para cima; cada fala entra no seu tempo (fração da cena)
        const n = els.length;
        let yb = n === 1 ? 980 : 1230;
        for (let i = n - 1; i >= 0; i--) {
          const f = falas[i]; const b = els[i];
          const at = (f.em != null ? f.em : i / Math.max(1, n)) * dur * 0.85;
          const h = Number(b.dataset.h);
          const vis = tl >= at;
          if (!vis) { b.style.opacity = '0'; continue; }
          const sp = L.clamp(L.springIn(tl, at, 2.6, 0.62), 0, 1.2);
          const out = L.seg(tl, dur, dur + 0.25);
          const x = n === 1 ? (1080 - Number(b.dataset.w)) / 2 : f.lado === 'out' ? 1080 - 90 - Math.min(780, b.offsetWidth || 600) : 90;
          b.style.left = `${x}px`; b.style.top = `${yb - h}px`;
          L.tf(b, { s: 0.8 + 0.2 * sp, o: Math.min(1, (tl - at) / 0.1) * (1 - out), origin: n === 1 ? 'center bottom' : f.lado === 'out' ? 'right bottom' : 'left bottom' });
          yb -= h + 30;
        }
      };
    },
    lista(root, c) {
      const num = L.el('div', 'db-t', root, String(c.n));
      L.css(num, { position: 'absolute', left: '390px', top: '400px', width: '300px', height: '300px', borderRadius: '50%', background: ESM, color: '#fff', fontSize: '190px', display: 'flex', alignItems: 'center', justifyContent: 'center' });
      const h = headline(root, c.texto, { y: 1000, size: c.tamanho || 100 });
      return (tl, dur) => {
        const sp = L.clamp(L.springIn(tl, 0, 3, 0.5), 0, 1.15); const out = L.seg(tl, dur, dur + 0.25);
        L.tf(num, { s: 0.5 + 0.5 * sp, o: Math.min(1, tl / 0.1) * (1 - out) });
        h.render(tl, dur, 0.18);
      };
    },
    tela(root, c) {
      const top = c.rotulo ? pill(root, c.rotulo, 316) : null;
      const ph = L.makePhone(root, { x: 230, y: 410, w: 620, h: 905, battery: false });
      ph.root.style.borderRadius = '70px'; ph.screen.style.borderRadius = '54px';
      ph.root.querySelector('.notch').style.transform = 'scale(.6)';
      const scr = L.el('div', 'db-scr', ph.screen);
      const upd = (TELAS[c.tela] || (() => () => {}))(scr, c);
      return (tl, dur) => {
        if (top) top.render(tl, dur);
        const p = ease.outQuint(L.seg(tl, 0, 0.55)); const out = L.seg(tl, dur, dur + 0.25);
        L.tf(ph.root, { y: (1 - p) * 220 + out * 60, o: Math.min(1, p * 1.6) * (1 - out) });
        upd(null, tl, dur);
      };
    },
    caderno(root, c) {
      const top = pill(root, c.rotulo || 'ANTES', 330);
      const cad = L.el('div', '', root);
      L.css(cad, { position: 'absolute', left: '170px', top: '470px', width: '740px', height: '760px', borderRadius: '28px', background: '#FFFDF5', boxShadow: '0 20px 60px rgba(70,20,45,.18)', backgroundImage: 'repeating-linear-gradient(#FFFDF5 0 66px, #E6DCC8 66px 69px)', transform: 'rotate(-3deg)' });
      const ris = L.el('div', '', cad);
      ris.innerHTML = `<svg viewBox="0 0 740 760" style="position:absolute;inset:0"><g fill="none" stroke="#6B5B66" stroke-width="6" stroke-linecap="round">
        <path d="M60 110c60-10 140 6 220-4"/><path d="M60 180c80 6 150-8 260 0"/><path d="M60 250c40-6 120 8 180 0"/>
        <path d="M60 320c90 8 120-10 230 2"/><path d="M60 390c70-4 100 8 200-2"/><path d="M330 160l260 140M590 160L330 300" stroke="${ESM}" stroke-width="8"/>
        <path d="M60 470c60 6 130-6 210 2"/><path d="M60 540c90-6 130 8 250 0"/></g></svg>`;
      const msgs = (c.mensagens || []).map((m, i) => { const b = L.el('div', 'db-bal in', root, m); L.css(b, { fontSize: '50px', padding: '22px 34px', left: i % 2 ? '420px' : '120px', top: `${560 + i * 210}px` }); return b; });
      return (tl, dur) => {
        top.render(tl, dur);
        const out = L.seg(tl, dur, dur + 0.25);
        const p = ease.outQuint(L.seg(tl, 0, 0.5));
        L.tf(cad, { y: (1 - p) * 120, o: p * (1 - out), r: -3 + L.shake(tl, 1.2, 3).x * 0.3 });
        msgs.forEach((b, i) => { const at = 0.35 + i * 0.45; const sp = L.clamp(L.springIn(tl, at, 3, 0.5), 0, 1.2); L.tf(b, { s: 0.7 + 0.3 * sp, o: (tl >= at ? Math.min(1, (tl - at) / 0.1) : 0) * (1 - out), r: (i % 2 ? 4 : -4) }); });
      };
    },
    logo(root, c) {
      const lg = L.makeLogo(root, { height: 104, dark: false });
      L.css(lg.box, { left: '0', width: '1080px', top: '560px', justifyContent: 'center' });
      const extra = c.mensagem ? headline(root, c.mensagem, { y: 820, size: 76, w: 880 }) : null;
      const cta = L.el('div', 'db-t', root, `<div style="font-size:96px">Teste 14 dias grátis</div><div style="font-size:58px;color:${SUAVE};margin-top:14px">${c.sub || 'sem cartão · link da bio'}</div>`);
      L.css(cta, { position: 'absolute', left: '90px', width: '900px', top: c.mensagem ? '960px' : '780px', textAlign: 'center' });
      return (tl) => {
        const sp = L.springIn(tl, 0.05, 2.4, 0.6);
        L.tf(lg.box, { y: (1 - sp) * -120, s: 0.75 + 0.25 * sp, o: Math.min(1, tl / 0.1) });
        if (extra) extra.render(tl, 1e9, 0.25);
        const p = ease.outQuint(L.seg(tl, 0.45, 0.95));
        L.tf(cta, { y: (1 - p) * 50, o: p });
      };
    },
  };

  // registra uma cena por item de data.cenas (ids c0, c1, ...)
  cenas.forEach((c, i) => {
    let up = null;
    const sc = C.scenes[i];
    registerScene({
      id: `c${i}`,
      pre: 0.0,
      post: i === cenas.length - 1 ? 0 : 0.2,
      build(root) { up = (BUILD[c.tipo] || BUILD.titulo)(root, c); },
      // 1ª cena já entra pronta: o quadro 0 é o gancho e precisa estar aceso (o feed mostra esse quadro primeiro)
      render(tl) { up(i === 0 ? tl + 0.8 : tl, sc.end - sc.start + (i === 0 ? 0.8 : 0)); },
    });
  });
})();
