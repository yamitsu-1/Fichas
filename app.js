(function () {
  const app = document.getElementById("app");
  const cfg = window.CONFIG || {};
  let db, user = null, mestre = false, porGravar = false, separador = 0;

  // Os textos vindos da base de dados entram sempre como texto, nunca como HTML.
  const classeElemento = e => e ? "elem el-" + e.toLowerCase() : "";
  function el(tag, props, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "class") e.className = v;
      else if (k in e) e[k] = v;
      else e.setAttribute(k, v);
    }
    e.append(...filhos.flat(Infinity).filter(f => f !== null && f !== undefined && f !== false));
    return e;
  }
  const ecra = (...f) => { document.querySelector(".barra")?.remove(); document.querySelector(".janela")?.remove(); app.replaceChildren(...f.flat(Infinity).filter(Boolean)); scrollTo(0, 0); };
  addEventListener("beforeunload", e => { if (porGravar) { e.preventDefault(); e.returnValue = ""; } });

  function entrada() {
    const email = el("input", { type:"email", id:"email", autocomplete:"email", required:true });
    const pass = el("input", { type:"password", id:"pass", autocomplete:"current-password", required:true, minLength:8 });
    const msg = el("p", { class:"mu", role:"status" });
    async function fazer(criar) {
      msg.textContent = "A ligar…";
      const cred = { email: email.value.trim(), password: pass.value };
      const { data, error } = criar ? await db.auth.signUp(cred) : await db.auth.signInWithPassword(cred);
      if (error) { msg.textContent = (criar ? "Não foi possível criar a conta: " : "Não foi possível entrar: ") + error.message; return; }
      if (!data.session) { msg.textContent = "Conta criada. Confirma o email antes de entrar."; return; }
      user = data.session.user; lista();
    }
    ecra(el("h1", {}, "Fichas de agentes"),
      el("form", { onsubmit: e => { e.preventDefault(); fazer(false); } },
        el("section", {},
          el("label", { for:"email" }, "Email"), email,
          el("label", { for:"pass" }, "Palavra-passe (mínimo 8 caracteres)"), pass,
          el("p", { class:"linha" },
            el("button", { class:"principal", type:"submit" }, "Entrar"),
            el("button", { type:"button", onclick: () => email.form.reportValidity() && fazer(true) }, "Criar conta")),
          msg)));
  }

  // Aparência igual no site todo; só o mestre a muda.
  const TEMAS = { padrao:"Original", dourado:"Dourado", roxo:"Roxo", vermelho:"Vermelho", cinza:"Cinzento", azul:"Azul" };
  let aspeto = { tema:"padrao", imagem:null };
  function aplicar(a) {
    document.documentElement.dataset.tema = TEMAS[a.tema] ? a.tema : "padrao";
    const fundo = document.getElementById("fundo");
    const ok = typeof a.imagem === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(a.imagem);
    fundo.style.backgroundImage = ok ? `url("${a.imagem}")` : "";
    fundo.className = ok ? "foto" : "";
  }
  async function carregarAspeto() {
    const { data } = await db.from("definicoes").select("tema,imagem").eq("id", 1);
    if (data && data.length) aspeto = data[0];
    aplicar(aspeto);
  }
  async function reduzir(ficheiro) {
    const img = await createImageBitmap(ficheiro);
    const f = Math.min(1, 1400 / Math.max(img.width, img.height));
    const c = el("canvas", { width: Math.round(img.width * f), height: Math.round(img.height * f) });
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.8);
  }
  function aparencia() {
    const novo = { ...aspeto };
    const msg = el("p", { class:"mu", role:"status" });
    const botoes = Object.entries(TEMAS).map(([k, nome]) => el("button", { type:"button", "data-k":k,
      onclick: () => { novo.tema = k; marcar(); aplicar(novo); } }, nome));
    const marcar = () => botoes.forEach(b => b.className = b.dataset.k === novo.tema ? "principal" : "");
    marcar();
    const escolher = el("input", { type:"file", accept:"image/*", id:"imagem", onchange: async e => {
      const f = e.target.files[0];
      if (!f) return;
      try { novo.imagem = await reduzir(f); aplicar(novo); msg.textContent = "Carrega em Gravar para aplicar a todos."; }
      catch { msg.textContent = "Não foi possível abrir essa imagem."; }
    } });
    ecra(el("div", { class:"linha" },
        el("button", { onclick: () => { aplicar(aspeto); lista(); } }, "‹ Fichas"),
        el("button", { class:"principal", onclick: async () => {
          msg.textContent = "A gravar…";
          const { data, error } = await db.from("definicoes").update({ tema: novo.tema, imagem: novo.imagem }).eq("id", 1).select("tema");
          if (error || !data.length) { msg.textContent = "Não foi possível gravar" + (error ? ": " + error.message : "."); return; }
          aspeto = { ...novo }; msg.textContent = "Gravado";
        } }, "Gravar")),
      el("h1", {}, "Aparência"),
      el("section", {}, el("h2", {}, "Tema"), el("div", { class:"temas" }, botoes)),
      el("section", {}, el("h2", {}, "Imagem de fundo"), el("label", { for:"imagem" }, "Escolher imagem"), escolher,
        el("p", {}, el("button", { type:"button", onclick: () => { novo.imagem = null; escolher.value = ""; aplicar(novo); } }, "Tirar imagem"))),
      msg);
  }

  async function lista() {
    porGravar = false;
    const m = await db.from("mestres").select("user_id").eq("user_id", user.id);
    mestre = !!(m.data && m.data.length);
    await carregarAspeto();
    // Atalho vindo do Nexus.
    if (location.hash === "#painel") { history.replaceState(null, "", location.pathname); if (mestre) return painel(); }
    const { data, error } = await db.from("fichas").select("*").order("atualizado_em", { ascending:false });
    const cabeca = el("div", { class:"linha" },
      el("h1", {}, mestre ? "Todas as fichas (Mestre)" : "As minhas fichas"),
      el("button", { onclick: async () => { await db.auth.signOut(); user = null; entrada(); } }, "Sair"));
    if (error) return ecra(cabeca, el("p", {}, "Não foi possível carregar: " + error.message),
      el("button", { onclick: lista }, "Tentar de novo"));
    ecra(cabeca,
      el("div", { class:"linha" }, el("button", { class:"principal", onclick: criar }, "Nova ficha"),
        mestre ? el("button", { onclick: painel }, "Painel do mestre") : null,
        mestre ? el("button", { onclick: () => { location.href = "nexus.html"; } }, "Nexus") : null,
        el("button", { onclick: diario }, "Campanha"),
        mestre ? el("button", { onclick: aparencia }, "Aparência") : null),
      data.length ? data.map(f => {
        const s = window.SISTEMAS[f.sistema];
        return el("button", { class:"cartao", onclick: () => ver(f) },
          el("strong", {}, (s && f.dados[s.campoNome]) || "Sem nome"),
          el("div", { class:"mu" }, [s ? s.resumo(f.dados) : "Sistema não instalado", mestre ? f.dono_email : ""].filter(Boolean).join(" · ")));
      }) : el("p", { class:"mu" }, "Ainda não há fichas."));
  }

  // Todas as fichas num só ecrã, atualizado sozinho.
  function painel() {
    const grelha = el("div", {}), aviso = el("p", { class:"mu", role:"status" }, "A carregar…");
    ecra(el("div", { class:"linha" }, el("button", { onclick: lista }, "‹ Fichas"), el("span", { class:"mu" }, "Atualiza a cada 8 s")),
      el("h1", {}, "Painel do mestre"), aviso, grelha);
    const cartao = f => {
      const s = window.SISTEMAS[f.sistema];
      if (!s) return null;
      const d = f.dados, tem = v => v !== undefined && v !== null && v !== "";
      const estados = s.estados?.(d) || [];
      return el("button", { class:"cartao" + (estados.some(e => e.grave) ? " grave" : ""), onclick: () => ver(f) },
        el("strong", {}, d[s.campoNome] || "Sem nome"),
        el("div", { class:"mu" }, [d.jogador, s.resumo(d)].filter(Boolean).join(" · ")),
        el("div", { class:"barras" }, s.vista.recursos.map(([label, k, kMax]) => {
          const max = Number(d[kMax]) || 0, v = tem(d[k]) ? Number(d[k]) : max;
          return el("div", { class:"barra-recurso " + k }, el("span", {}, label),
            el("div", {}, el("i", { style:`width:${max ? Math.max(0, Math.min(100, v / max * 100)) : 0}%` })),
            el("b", {}, max ? v + "/" + max : "—"));
        })),
        estados.length ? el("div", { class:"estados" }, estados.map(e => el("span", { class: e.grave ? "grave" : "" }, e.texto))) : null);
    };
    (async function atualizar() {
      if (!document.hidden) {
        const { data, error } = await db.from("fichas").select("*");
        if (!grelha.isConnected) return;
        if (error) aviso.textContent = "Sem ligação: " + error.message;
        else {
          const nome = f => String(f.dados.nome || "");
          aviso.textContent = data.length ? "" : "Ainda não há fichas.";
          grelha.replaceChildren(...data.sort((a, b) => nome(a).localeCompare(nome(b))).map(cartao).filter(Boolean));
        }
      }
      setTimeout(() => { if (grelha.isConnected) atualizar(); }, 8000);
    })();
  }

  // O que o mestre revelou no Nexus. Só leitura.
  async function diario() {
    const cabeca = volta => el("div", { class:"linha" }, el("button", { onclick: volta }, volta === lista ? "‹ Fichas" : "‹ Campanha"),
      volta === lista ? el("button", { onclick: diario }, "Atualizar") : null);
    ecra(cabeca(lista), el("h1", {}, "Campanha"), el("p", { class:"mu" }, "A carregar…"));
    const { data, error } = await db.from("nexus_revelado").select("dados").order("atualizado", { ascending:false });
    if (error) return ecra(cabeca(lista), el("h1", {}, "Campanha"), el("p", {}, "Ainda não está disponível."));
    const notas = data.map(x => x.dados);
    const igual = t => String(t || "").trim().toLowerCase();

    // Markdown simples; o texto entra sempre como texto, nunca como HTML.
    const emLinha = t => String(t).split(/(\[\[[^\]]+\]\]|\*\*[^*]+\*\*|\*[^*]+\*)/).map(p => {
      let m;
      if ((m = /^\[\[([^|\]]+)(?:\|([^\]]*))?\]\]$/.exec(p))) {
        const alvo = notas.find(n => igual(n.titulo) === igual(m[1]));
        return alvo ? el("button", { type:"button", class:"ligacao", onclick: () => abrirNota(alvo) }, m[2] || m[1]) : m[2] || m[1];
      }
      if ((m = /^\*\*([^*]+)\*\*$/.exec(p))) return el("strong", {}, m[1]);
      if ((m = /^\*([^*]+)\*$/.exec(p))) return el("em", {}, m[1]);
      return p || null;
    });
    const bloco = t => String(t || "").split("\n").map(linha => {
      let m;
      if (!linha.trim()) return null;
      if ((m = /^#{1,4}\s+(.*)$/.exec(linha))) return el("h3", {}, emLinha(m[1]));
      if ((m = /^\s*[-*]\s+(?:\[[ xX]\]\s*)?(.*)$/.exec(linha))) return el("p", { class:"ponto" }, "• ", emLinha(m[1]));
      return el("p", {}, emLinha(linha));
    });
    function abrirNota(n) {
      ecra(cabeca(() => mostrar()), el("h1", {}, n.titulo),
        el("p", { class:"mu" }, [n.categoria, ...(n.etiquetas || []).map(t => "#" + t)].join(" · ")),
        n.campos?.length ? el("section", {}, n.campos.map(c => el("div", {}, el("h2", {}, c.nome), bloco(c.valor)))) : null,
        n.texto?.trim() ? el("section", {}, bloco(n.texto)) : null);
    }
    function mostrar() {
      const resultados = el("div", {});
      const procura = el("input", { type:"search", placeholder:"Pesquisar…", "aria-label":"Pesquisar", oninput: () => filtrar() });
      function filtrar() {
        const q = igual(procura.value);
        const vistas = notas.filter(n => igual([n.titulo, n.texto, ...(n.etiquetas || [])].join(" ")).includes(q));
        const grupos = [...new Set(vistas.map(n => [n.campanha, n.categoria].filter(Boolean).join(" · ")))].sort();
        resultados.replaceChildren(...grupos.flatMap(g => [el("h2", {}, g),
          ...vistas.filter(n => [n.campanha, n.categoria].filter(Boolean).join(" · ") === g).sort((a, b) => a.titulo.localeCompare(b.titulo))
            .map(n => el("button", { type:"button", class:"cartao", onclick: () => abrirNota(n) }, el("strong", {}, n.titulo)))]));
        if (!vistas.length) resultados.replaceChildren(el("p", { class:"mu" }, notas.length ? "Sem resultados." : "O mestre ainda não revelou nada."));
      }
      ecra(cabeca(lista), el("h1", {}, "Campanha"), procura, resultados);
      filtrar();
    }
    mostrar();
  }

  async function criar() {
    const s = window.SISTEMAS[cfg.SISTEMA];
    const { data, error } = await db.from("fichas").insert({ sistema: cfg.SISTEMA, dados: s.novaFicha() }).select().single();
    if (error) return alert("Não foi possível criar: " + error.message);
    abrir(data);
  }

  // Consulta: só leitura, exceto PV/PE/SAN atuais, que se ajustam com − e + e gravam sozinhos.
  function ver(ficha) {
    const s = window.SISTEMAS[ficha.sistema];
    if (!s) return alert("O sistema desta ficha não está instalado.");
    const d = structuredClone(ficha.dados);
    const tem = v => v !== undefined && v !== null && v !== "";
    const msg = el("p", { class:"mu centro", role:"status" });
    let espera = null, cadeia = Promise.resolve(true);
    porGravar = false;

    function gravarJa() {
      clearTimeout(espera); espera = null;
      cadeia = cadeia.then(async ok => {
        if (!ok || !porGravar) return ok;
        porGravar = false;
        const { data, error } = await db.from("fichas").update({ dados: d }).eq("id", ficha.id).eq("versao", ficha.versao).select();
        if (error) { porGravar = true; msg.textContent = "Erro ao gravar: " + error.message; return true; }
        if (!data.length) { msg.textContent = "Não gravado: a ficha mudou noutro dispositivo. Volta às fichas e abre-a de novo."; alert(msg.textContent); return false; }
        ficha.versao = data[0].versao; ficha.dados = data[0].dados;
        msg.textContent = porGravar ? "A gravar…" : "Gravado";
        return true;
      });
      return cadeia;
    }
    async function sair(destino) {
      const ok = await gravarJa();
      if (ok && porGravar && !confirm("A última alteração não foi gravada. Sair mesmo assim?")) return;
      porGravar = false;
      destino();
    }

    const mostradores = {};
    const avisos = el("div", { class:"estados", "aria-live":"polite" });
    const verEstados = () => avisos.replaceChildren(...(s.estados?.(d) || []).map(e => el("span", { class: e.grave ? "grave" : "" }, e.texto)));
    function agendar() { porGravar = true; msg.textContent = "A gravar…"; clearTimeout(espera); espera = setTimeout(gravarJa, 700); }

    let fecharAviso = null;
    function avisar(texto, anular) {
      document.querySelector(".toast")?.remove();
      const t = el("div", { class:"barra toast", role:"status" }, el("span", {}, texto),
        anular ? el("button", { onclick: () => { anular(); t.remove(); } }, "Anular") : null);
      document.body.append(t);
      clearTimeout(fecharAviso); fecharAviso = setTimeout(() => t.remove(), 7000);
    }
    function usar(nome, custo) {
      const [k, kMax, sigla] = s.esforco;
      const atual = tem(d[k]) ? Number(d[k]) : tem(d[kMax]) ? Number(d[kMax]) : null;
      if (atual === null) return avisar("Define primeiro o máximo de " + sigla + " em Editar.");
      if (atual < custo) return avisar(`${sigla} insuficientes: tens ${atual}, precisas de ${custo}.`);
      const limite = s.limitePE?.(d) || 0;
      if (limite && custo > limite && !confirm(`Passa o limite de ${limite} ${sigla} por turno. Usar mesmo assim?`)) return;
      const mudar = n => { d[k] = (tem(d[k]) ? Number(d[k]) : Number(d[kMax])) + n; mostradores[k]?.(); verEstados(); agendar(); };
      mudar(-custo);
      avisar(`${nome}: −${custo} ${sigla} (ficam ${d[k]})`, () => mudar(custo));
    }
    // Botões dentro do cabeçalho de um cartão não o abrem nem fecham.
    const botoesUsar = (nome, custos) => custos.length ? el("div", { class:"usar" }, custos.map(([rotulo, c]) =>
      el("button", { type:"button", onclick: e => { e.preventDefault(); e.stopPropagation(); usar(nome, c); } }, rotulo))) : null;

    function recurso([label, k, kMax, nome]) {
      const atual = () => tem(d[k]) ? Number(d[k]) : tem(d[kMax]) ? Number(d[kMax]) : null;
      const valor = el("strong", {});
      const mostrar = () => valor.textContent = (atual() ?? "—") + (tem(d[kMax]) ? " / " + d[kMax] : "");
      const mexer = n => () => {
        if (atual() === null) { msg.textContent = "Define primeiro o máximo em Editar."; return; }
        d[k] = Math.max(0, atual() + n); mostrar(); verEstados(); agendar();
      };
      mostrar(); mostradores[k] = mostrar;
      return el("div", { class:"recurso " + k },
        el("div", { class:"faixa" }, el("b", {}, label), el("span", {}, nome)),
        el("div", { class:"controlo" },
          el("button", { "aria-label":"Menos " + label, onclick: mexer(-1) }, "−"),
          valor,
          el("button", { "aria-label":"Mais " + label, onclick: mexer(1) }, "+")));
    }

    const texto = v => tem(v) ? String(v) : "—";
    // Atributos em roda à volta de um centro.
    function roda(lista) {
      const pos = i => {
        const a = (-90 + i * 360 / lista.length) * Math.PI / 180;
        return [50 + 35 * Math.cos(a), 50 + 35 * Math.sin(a)];
      };
      const svg = (tag, at) => { const e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
      const fundo = svg("svg", { viewBox:"0 0 100 100", "aria-hidden":"true" });
      const pontos = lista.map((_, i) => pos(i).join(",")).join(" ");
      fundo.append(svg("polygon", { points:pontos }), svg("circle", { cx:50, cy:50, r:35 }),
        ...lista.map((_, i) => svg("line", { x1:50, y1:50, x2:pos(i)[0], y2:pos(i)[1] })));
      return el("div", { class:"roda" }, fundo, el("div", { class:"centro-roda" }, "ATRIBUTOS"),
        lista.map(([k, sigla, nome], i) => {
          const [x, y] = pos(i);
          return el("div", { class:"atributo", style:`left:${x}%;top:${y}%`, "aria-label": nome + " " + texto(d[k]) },
            el("strong", {}, texto(d[k])), el("b", {}, sigla), el("span", {}, nome));
        }));
    }
    function defesas() {
      const [label, k, formula] = s.vista.escudo;
      return el("div", { class:"defesas" },
        el("div", { class:"escudo-linha" },
          el("div", { class:"escudo" }, el("div", {}, el("strong", {}, texto(d[k])))),
          el("div", { class:"escudo-info" }, el("div", { class:"faixa" }, el("b", {}, label)), el("span", { class:"mu" }, formula(d)))),
        el("div", { class:"campos" }, s.vista.valores.map(([rotulo, chave]) =>
          el("div", { class:"campo-ficha" }, el("span", { class:"faixa" }, rotulo), el("strong", {}, texto(d[chave]))))));
    }
    const caixa = (titulo, ...f) => el("section", {}, el("h2", {}, titulo), f);
    function cartaoRitual(r) {
      const nome = r.nome || "Ritual", elem = s.elementoDe(r);
      const info = s.detalhesRitual?.[nome.replace(/ \((Conhecimento|Energia|Morte|Sangue)\)$/, "")];
      // "Base. D(+2) … V(+5) …" separa-se em três blocos.
      const partes = String(r.efeito || "").split(/(?=\b[DV]\(\+\d+\))/);
      const forma = (letra, titulo, req) => {
        const p = partes.find(x => x.startsWith(letra + "("));
        if (!p) return null;
        const m = /^[DV]\((\+\d+)\)\s*([\s\S]*)$/.exec(p.trim());
        const exige = !req ? "" : " Requer " + [/\d/.test(req) ? req[0] + "º círculo" : "", req.includes("a") ? "afinidade" : ""].filter(Boolean).join(" e ") + ".";
        return el("div", { class:"forma" }, el("h3", {}, titulo), el("p", {}, `(${m[1]} PE): ${m[2]}${exige}`));
      };
      const dado = (rotulo, v) => v ? el("div", {}, el("span", { class:"rotulo" }, rotulo), " " + v) : null;
      const base = parseInt(r.custo, 10);
      const custos = base > 0 ? [[`Usar (${base} PE)`, base], ...[["D","Discente"],["V","Verdadeiro"]].flatMap(([letra, rotulo]) => {
        const m = partes.map(p => new RegExp("^" + letra + "\\(\\+(\\d+)").exec(p)).find(Boolean);
        return m ? [[`${rotulo} (${base + Number(m[1])} PE)`, base + Number(m[1])]] : [];
      })] : [];
      return el("details", { class:"ritual " + classeElemento(elem) },
        el("summary", {}, el("strong", {}, nome), el("span", { class:"etiquetas" },
          elem ? el("span", { class:"tag" }, elem) : null,
          r.circulo ? el("span", { class:"mu" }, r.circulo + "º círculo") : null,
          r.custo ? el("b", {}, r.custo + " PE") : null), botoesUsar(nome, custos)),
        info ? el("div", { class:"dados" }, dado("Execução", info[0]), dado("Alcance", info[1]), dado(info[2], info[3]), dado("Duração", info[4]), dado("Resistência", info[5])) : null,
        el("p", { class:"texto" }, partes.filter(x => !/^[DV]\(/.test(x)).join("").trim()),
        forma("D", "Discente", info?.[6]), forma("V", "Verdadeiro", info?.[7]));
    }

    const habilidade = h => el("details", { class:"ritual" },
      el("summary", {}, el("strong", {}, h.nome || "—"), h.fonte ? el("span", { class:"mu" }, h.fonte) : null,
        botoesUsar(h.nome || "Habilidade", (s.custos?.(h) || []).map(c => [`Usar (${c} PE)`, c]))),
      h.efeito ? el("p", { class:"texto" }, h.efeito) : null);
    function seccao(x) {
      if (x.habilidades) {
        const todas = [...s.automaticas(d), ...(d.habs || []).filter(h => tem(h.nome) || tem(h.efeito))];
        return todas.length ? caixa(x.titulo, todas.map(habilidade)) : null;
      }
      if (x.pericias) {
        const linha = ([nome, atr]) => el("div", { class:"item linha" },
          el("span", {}, nome, el("span", { class:"mu" }, " " + x.pericias.atributos[atr] + " " + (d[atr] ?? "—"))),
          el("strong", {}, "+" + s.totalPericia((d.pericias || {})[nome], nome, d)));
        const boas = x.pericias.lista.filter(([n]) => s.totalPericia((d.pericias || {})[n], n, d) !== 0);
        const resto = x.pericias.lista.filter(p => !boas.includes(p));
        return caixa(x.titulo, boas.map(linha),
          el("details", {}, el("summary", {}, boas.length ? "Restantes perícias" : "Todas as perícias"), resto.map(linha)));
      }
      if (x.lista) {
        const linhas = (d[x.lista.k] || []).filter(l => x.lista.colunas.some(([k]) => tem(l[k])));
        if (!linhas.length) return null;
        const [[primeira], ...outras] = x.lista.colunas;
        if (x.lista.k === "rituais") {
          const numero = (rotulo, v) => el("div", { class:"numero" }, el("span", { class:"rotulo" }, rotulo), el("strong", {}, v));
          return caixa(x.titulo,
            el("div", { class:"numeros" }, numero("PE por turno", tem(d.peTurno) ? Number(d.peTurno) + (s.bonusPoderes?.(d).limiteRitual || 0) : "—"), s.dtRituais ? numero("DT dos rituais", s.dtRituais(d)) : null),
            linhas.map(cartaoRitual));
        }
        const usados = x.lista.k === "inventario" ? el("p", { class:"mu" }, "Espaços: " +
          linhas.reduce((t, l) => t + (Number(l.espaco) || 0), 0) + (tem(d.carga) ? " / " + d.carga : "")) : null;
        return caixa(x.titulo, usados, linhas.map(l => el("div", { class:"item " + classeElemento(s.elementoDe?.(l)) }, el("strong", {}, l[primeira] || "—"),
          el("div", { class:"mu" }, outras.filter(([k]) => tem(l[k])).map(([k, label]) => label + ": " + l[k]).join(" · ")),
          x.lista.k === "poderes" ? botoesUsar(l.nome, (s.custos?.(l) || []).map(c => [`Usar (${c} PE)`, c])) : null)));
      }
      const textos = x.campos.filter(c => c.tipo === "texto" && tem(d[c.k]));
      return textos.length ? caixa(x.titulo, textos.map(c => el("p", { class:"texto" }, d[c.k]))) : null;
    }

    const extra = [["Jogador","jogador"],["Origem","origem"],["Trilha","trilha"],["Resistências","resistencias"]]
      .filter(([, k]) => tem(d[k])).map(([label, k]) => label + ": " + d[k])
      .concat(s.bonusPoderes?.(d).resistencias || []).join(" · ");

    const abas = (s.vista.separadores || []).map(([nome, titulos]) => {
      const conteudo = s.seccoes.filter(x => titulos.includes(x.titulo)).map(seccao).filter(Boolean);
      if (nome === "Combate") conteudo.unshift(defesas());
      return [nome, el("div", { role:"tabpanel" }, conteudo.length ? conteudo : el("p", { class:"mu centro" }, "Nada aqui ainda."))];
    });
    const botoes = abas.map(([nome], i) => el("button", { type:"button", role:"tab", onclick: () => mostrarAba(i) }, nome));
    function mostrarAba(i) {
      separador = i;
      abas.forEach(([, painelAba], j) => { painelAba.hidden = j !== i; botoes[j].setAttribute("aria-selected", j === i); });
    }
    mostrarAba(Math.min(separador, abas.length - 1));
    verEstados();

    ecra(el("div", { class:"linha" },
        el("button", { onclick: () => sair(lista) }, "‹ Fichas"),
        el("button", { class:"principal", onclick: () => sair(() => abrir(ficha)) }, "Editar")),
      el("h1", {}, d[s.campoNome] || "Sem nome"),
      el("p", { class:"mu" }, [s.resumo(d), extra].filter(Boolean).join(" · ")),
      roda(s.vista.roda),
      avisos,
      s.vista.recursos.map(recurso), msg,
      el("div", { class:"abas", role:"tablist" }, botoes),
      abas.map(a => a[1]));
  }

  function abrir(ficha) {
    const s = window.SISTEMAS[ficha.sistema];
    if (!s) return alert("O sistema desta ficha não está instalado.");
    const d = structuredClone(ficha.dados);
    let versao = ficha.versao, revisao = 0;
    porGravar = false;
    const msg = el("div", { id:"msg", role:"status" });
    const inputs = {};
    const redesenhos = {};
    const totais = [];
    // Soma ou tira só a diferença que os poderes fazem, para não apagar valores mudados à mão.
    function comPoderes(mudar) {
      const antes = s.calcular(d).valores;
      mudar();
      const depois = s.calcular(d).valores;
      if (antes && depois) for (const [k, v] of Object.entries(depois)) {
        const dif = Number(v) - Number(antes[k]);
        if (!dif || v === "" || antes[k] === "" || d[k] === undefined || d[k] === "") continue;
        d[k] = Number(d[k]) + dif;
        if (inputs[k]) inputs[k].value = d[k];
      }
      totais.forEach(f => f());
    }
    const mudou = () => { porGravar = true; revisao++; msg.textContent = "Alterações por gravar"; };

    function campo(c) {
      const attrs = { id:"c_" + c.k, value: d[c.k] ?? "",
        oninput: e => {
          const aplicar = () => { d[c.k] = c.tipo === "numero" && e.target.value !== "" ? Number(e.target.value) : e.target.value; };
          if (c.k === "origem" || c.k === "trilha") comPoderes(() => {
            aplicar();
            if (c.k === "origem") for (const nome of s.periciasOrigem?.(d.origem) || []) {
              const p = ((d.pericias = d.pericias || {})[nome] = d.pericias[nome] || {});
              if (!p.grau || p.grau === "Destreinado") p.grau = "Treinado";
            }
          });
          else { aplicar(); if (c.k === "nex" || c.k === "classe") totais.forEach(f => f()); }
          mudou();
        } };
      let i;
      if (c.tipo === "escolha") {
        i = el("select", { id:attrs.id, onchange: attrs.oninput }, el("option", { value:"" }, "—"),
          // um valor escrito à mão antes continua disponível
          (d[c.k] && !c.opcoes.includes(d[c.k]) ? [d[c.k], ...c.opcoes] : c.opcoes).map(o => el("option", { value:o }, o)));
        i.value = d[c.k] ?? "";
      } else if (c.tipo === "texto") i = el("textarea", attrs);
      else i = el("input", { ...attrs, type: c.tipo === "numero" ? "number" : "text" });
      inputs[c.k] = i;
      return el("div", { class: c.tipo === "texto" ? "largo" : "" }, el("label", { for:attrs.id }, c.label), i);
    }

    function automaticasEdicao() {
      const caixa = el("div", {});
      const desenhar = () => caixa.replaceChildren(...s.automaticas(d).map(h => el("p", { class:"mu" }, el("strong", {}, h.nome), " · " + h.fonte + " (automática)")));
      desenhar(); totais.push(desenhar);
      return caixa;
    }

    function pericias(p) {
      d.pericias = d.pericias || {};
      return p.lista.map(([nome, atr]) => {
        const v = () => d.pericias[nome] || (d.pericias[nome] = {});
        const total = el("strong", {}, "+" + s.totalPericia(d.pericias[nome], nome, d));
        const atualiza = () => { total.textContent = "+" + s.totalPericia(d.pericias[nome], nome, d); };
        totais.push(atualiza);
        const muda = () => { atualiza(); mudou(); };
        const grau = el("select", { "aria-label":"Grau de " + nome, onchange: e => { v().grau = e.target.value; muda(); } },
          p.graus.map(g => el("option", { value:g }, g)));
        totais.push(() => { grau.value = d.pericias[nome]?.grau || p.graus[0]; });
        grau.value = d.pericias[nome]?.grau || p.graus[0];
        const outros = el("input", { type:"number", placeholder:"+0", "aria-label":"Outros bónus de " + nome,
          value: d.pericias[nome]?.outros ?? "", oninput: e => { v().outros = e.target.value; muda(); } });
        return el("div", { class:"per" },
          el("span", {}, nome, el("span", { class:"mu" }, " " + p.atributos[atr].slice(0, 3).toUpperCase())), grau, outros, total);
      });
    }

    function tabela(l) {
      d[l.k] = d[l.k] || [];
      const caixa = el("div", {});
      const desenhar = () => caixa.replaceChildren(
        ...d[l.k].map((linha, n) => el("div", { class:"reg " + classeElemento(s.elementoDe?.(linha)) },
          l.colunas.map(([k, label, tipo]) => {
            const escrever = v => {
              const aplicar = () => { linha[k] = v; };
              if (l.k === "poderes" || l.k === "habs") comPoderes(aplicar); else aplicar();
              mudou();
            };
            if (tipo === "caixa") return el("label", { class:"marcar" },
              el("input", { type:"checkbox", checked: !!linha[k], onchange: e => escrever(e.target.checked ? "sim" : "") }), label);
            return el("label", tipo === "texto" ? { class:"largo" } : {}, label,
              el(tipo === "texto" ? "textarea" : "input", { value: linha[k] ?? "", oninput: e => escrever(e.target.value),
                onchange: () => { if (l.k === "ataques" && k === "nome" && paraInventario(linha.nome)) redesenhos.inventario?.(); } }));
          }),
          el("button", { type:"button", onclick: () => {
            if (!confirm("Remover esta linha?")) return;
            const tirar = () => d[l.k].splice(n, 1);
            if (l.k === "poderes" || l.k === "habs") comPoderes(tirar); else tirar();
            mudou(); desenhar();
          } }, "Remover"))),
        el("p", {}, el("button", { type:"button", onclick: () => { d[l.k].push({}); mudou(); desenhar(); } }, "Adicionar")));
      desenhar();
      redesenhos[l.k] = desenhar;
      if (l.k === "ataques" && s.bibliotecas?.inventario) {
        const armas = s.bibliotecas.inventario;
        return el("div", {}, el("p", { class:"temas" },
          el("button", { type:"button", class:"principal", onclick: () => biblioteca("inventario", armas) }, "Biblioteca de armas"),
          el("button", { type:"button", onclick: () => {
            const n = (d.ataques || []).filter(a => paraInventario(a.nome)).length;
            redesenhos.inventario?.();
            msg.textContent = n ? "Armas copiadas para o inventário. Falta gravar." : "Essas armas já estão no inventário.";
          } }, "Copiar armas para o inventário")), caixa);
      }
      const bib = s.bibliotecas?.[l.k];
      return bib ? el("div", {},
        el("p", {}, el("button", { type:"button", class:"principal", onclick: () => biblioteca(l.k, bib) }, bib.titulo)), caixa) : caixa;
    }

    // Põe no inventário uma arma que só está nos ataques.
    function paraInventario(nome) {
      const limpo = String(nome || "").trim(), igual = t => String(t || "").trim().toLowerCase() === limpo.toLowerCase();
      if (!limpo || igual("Coronhada") || (d.inventario || []).some(x => igual(x.item))) return false;
      const conhecida = s.bibliotecas?.inventario?.entradas.find(x => x.add.inventario && igual(x.nome));
      d.inventario = (d.inventario || []).filter(x => Object.values(x).some(v => v !== "" && v != null));
      d.inventario.push(conhecida ? { ...conhecida.add.inventario } : { item:limpo, categoria:"", espaco:"" });
      mudou();
      return true;
    }

    function biblioteca(chave, bib) {
      let aba = bib.abas[0][0];
      const semAcentos = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const aviso = el("p", { class:"mu aviso", role:"status" });
      const resultados = el("div", {});
      const procura = el("input", { type:"search", placeholder:"Pesquisar…", "aria-label":"Pesquisar", oninput: () => mostrar() });
      const filtro = bib.filtro && el("select", { "aria-label":"Filtro", onchange: () => mostrar() },
        el("option", { value:"" }, bib.filtro[0]), bib.filtro[1].map(c => el("option", { value:c }, bib.filtro[2] + c)));
      const abas = bib.abas.map(([k, nome]) => el("button", { type:"button", "data-k":k, onclick: () => { aba = k; mostrar(); } }, nome));
      const janela = el("div", { class:"janela", role:"dialog", "aria-label":bib.titulo });
      function juntar(entrada) {
        if (bib.unico && !entrada.repetivel && (d[chave] || []).some(l => l.nome === entrada.nome)) { aviso.textContent = entrada.nome + " já está na ficha."; return; }
        const juntarLinhas = () => {
          for (const [destino, linha] of Object.entries(entrada.add)) {
            d[destino] = (d[destino] || []).filter(l => Object.values(l).some(v => v !== "" && v != null));
            d[destino].push({ ...linha });
            redesenhos[destino]?.();
          }
        };
        if (entrada.add.poderes || entrada.add.habs) comPoderes(juntarLinhas); else juntarLinhas();
        mudou(); aviso.textContent = entrada.nome + " adicionado à ficha.";
      }
      function mostrar() {
        abas.forEach(b => b.className = b.dataset.k === aba ? "principal" : "");
        const q = semAcentos(procura.value.trim());
        const itens = bib.entradas.filter(x => (!aba || x.aba === aba) && semAcentos(x.nome).includes(q) && (!filtro?.value || x.categoria === filtro.value));
        resultados.replaceChildren(...(itens.length ? itens.map(x => {
            const elem = x.elemento || s.elementoDe?.(Object.values(x.add)[0]) || "";
            return el("button", { type:"button", class:"cartao " + classeElemento(elem), onclick: () => juntar(x) },
              el("strong", {}, x.nome), elem ? el("span", { class:"tag" }, elem) : null, el("div", { class:"mu" }, x.sub));
          })
          : [el("p", { class:"mu" }, "Sem resultados.")]));
      }
      janela.append(el("div", { class:"janela-corpo" },
        el("div", { class:"linha" }, el("h2", {}, bib.titulo), el("button", { type:"button", onclick: () => janela.remove() }, "Fechar")),
        el("div", { class:"temas" }, abas), el("p", {}, procura), filtro, aviso, resultados));
      document.body.append(janela);
      mostrar();
    }

    function calcular() {
      const r = s.calcular(d);
      if (r.erro) return alert(r.erro);
      const nomes = Object.fromEntries(s.seccoes.flatMap(x => x.campos || []).map(c => [c.k, c.label]));
      const difs = Object.entries(r.valores).filter(([k, v]) => String(d[k] ?? "") !== String(v));
      if (!difs.length) { msg.textContent = "Os valores já estão iguais ao cálculo."; return; }
      const texto = difs.map(([k, v]) => `${nomes[k]}: ${d[k] === undefined || d[k] === "" ? "—" : d[k]} → ${v === "" ? "—" : v}`).join("\n");
      if (!confirm("Aplicar estes valores? Substituem o que lá está.\n\n" + texto)) return;
      for (const [k, v] of difs) { d[k] = v; if (inputs[k]) inputs[k].value = v; }
      mudou();
    }

    let aGravar = false;
    async function gravar() {
      if (aGravar) return;
      aGravar = true;
      const enviada = revisao;
      msg.textContent = "A gravar…";
      // Só grava se ninguém tiver alterado a ficha entretanto (mestre e jogador).
      const { data, error } = await db.from("fichas").update({ dados: d }).eq("id", ficha.id).eq("versao", versao).select();
      aGravar = false;
      if (error) { msg.textContent = "Erro ao gravar: " + error.message; return; }
      if (!data.length) { msg.textContent = "Não gravado: a ficha foi alterada ou apagada noutro dispositivo. Anota as tuas mudanças e reabre-a."; return; }
      versao = data[0].versao;
      ficha.versao = versao;
      ficha.dados = data[0].dados;
      porGravar = revisao !== enviada;
      msg.textContent = porGravar ? "Alterações por gravar" : "Gravado";
    }

    async function apagar() {
      if (!confirm("Apagar esta ficha definitivamente?")) return;
      const { error } = await db.from("fichas").delete().eq("id", ficha.id);
      if (error) return alert("Não foi possível apagar: " + error.message);
      lista();
    }

    async function atribuir(email) {
      if (porGravar) return alert("Grava a ficha antes de a atribuir.");
      if (!email.reportValidity() || !confirm("Passar esta ficha para " + email.value + "?")) return;
      const { error } = await db.rpc("atribuir_ficha", { p_ficha: ficha.id, p_email: email.value });
      if (error) return alert("Não foi possível atribuir: " + error.message);
      lista();
    }
    function partilha() {
      if (!mestre) return null;
      const email = el("input", { type:"email", id:"atribuir", required:true, autocomplete:"off" });
      return el("section", {}, el("h2", {}, "Atribuir a jogador"),
        el("p", { class:"mu" }, "Dono atual: " + ficha.dono_email),
        el("label", { for:"atribuir" }, "Email da conta do jogador"), email,
        el("p", {}, el("button", { type:"button", onclick: () => atribuir(email) }, "Atribuir")));
    }

    const voltar = () => { if (!porGravar || confirm("Sair sem gravar as alterações?")) lista(); };
    ecra(el("div", { class:"linha" }, el("button", { onclick: voltar }, "‹ Fichas"), el("button", { onclick: () => { if (!porGravar || confirm("Sair sem gravar as alterações?")) { porGravar = false; ver(ficha); } } }, "Ver ficha"), el("span", { class:"mu" }, s.nome)),
      s.seccoes.map(x => el("section", {}, el("h2", {}, x.titulo),
        x.habilidades ? [automaticasEdicao(), tabela(x.lista)] : x.campos ? el("div", { class:"grelha" }, x.campos.map(campo)) : x.pericias ? pericias(x.pericias) : tabela(x.lista))),
      partilha(),
      el("p", {}, el("button", { onclick: apagar }, "Apagar ficha")));
    document.body.append(el("div", { class:"barra" }, msg,
      el("button", { onclick: calcular }, "Calcular"),
      el("button", { class:"principal", onclick: gravar }, "Gravar")));
  }

  (async function () {
    if (!cfg.SUPABASE_URL || !cfg.SUPABASE_KEY) return ecra(el("h1", {}, "Falta configurar"), el("p", {}, "Preenche o ficheiro config.js com os dados do Supabase."));
    if (!window.supabase) return ecra(el("p", {}, "Não foi possível carregar a biblioteca. Verifica a ligação e recarrega."));
    db = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY);
    const { data } = await db.auth.getSession();
    if (data.session) { user = data.session.user; lista(); } else entrada();
  })();
})();
