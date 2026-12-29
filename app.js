(function () {
  const app = document.getElementById("app");
  const cfg = window.CONFIG || {};
  let db, user = null, mestre = false, porGravar = false;

  // Os textos vindos da base de dados entram sempre como texto, nunca como HTML.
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
  const ecra = (...f) => { document.querySelector(".barra")?.remove(); app.replaceChildren(...f.flat(Infinity)); scrollTo(0, 0); };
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

  async function lista() {
    porGravar = false;
    const m = await db.from("mestres").select("user_id").eq("user_id", user.id);
    mestre = !!(m.data && m.data.length);
    const { data, error } = await db.from("fichas").select("*").order("atualizado_em", { ascending:false });
    const cabeca = el("div", { class:"linha" },
      el("h1", {}, mestre ? "Todas as fichas (Mestre)" : "As minhas fichas"),
      el("button", { onclick: async () => { await db.auth.signOut(); user = null; entrada(); } }, "Sair"));
    if (error) return ecra(cabeca, el("p", {}, "Não foi possível carregar: " + error.message),
      el("button", { onclick: lista }, "Tentar de novo"));
    ecra(cabeca,
      el("button", { class:"principal", onclick: criar }, "Nova ficha"),
      data.length ? data.map(f => {
        const s = window.SISTEMAS[f.sistema];
        return el("button", { class:"cartao", onclick: () => abrir(f) },
          el("strong", {}, (s && f.dados[s.campoNome]) || "Sem nome"),
          el("div", { class:"mu" }, [s ? s.resumo(f.dados) : "Sistema não instalado", mestre ? f.dono_email : ""].filter(Boolean).join(" · ")));
      }) : el("p", { class:"mu" }, "Ainda não há fichas."));
  }

  async function criar() {
    const s = window.SISTEMAS[cfg.SISTEMA];
    const { data, error } = await db.from("fichas").insert({ sistema: cfg.SISTEMA, dados: s.novaFicha() }).select().single();
    if (error) return alert("Não foi possível criar: " + error.message);
    abrir(data);
  }

  function abrir(ficha) {
    const s = window.SISTEMAS[ficha.sistema];
    if (!s) return alert("O sistema desta ficha não está instalado.");
    const d = structuredClone(ficha.dados);
    let versao = ficha.versao, revisao = 0;
    porGravar = false;
    const msg = el("div", { id:"msg", role:"status" });
    const inputs = {};
    const mudou = () => { porGravar = true; revisao++; msg.textContent = "Alterações por gravar"; };

    function campo(c) {
      const attrs = { id:"c_" + c.k, value: d[c.k] ?? "",
        oninput: e => { d[c.k] = c.tipo === "numero" && e.target.value !== "" ? Number(e.target.value) : e.target.value; mudou(); } };
      let i;
      if (c.tipo === "escolha") {
        i = el("select", { id:attrs.id, onchange: attrs.oninput }, el("option", { value:"" }, "—"), c.opcoes.map(o => el("option", { value:o }, o)));
        i.value = d[c.k] ?? "";
      } else if (c.tipo === "texto") i = el("textarea", attrs);
      else i = el("input", { ...attrs, type: c.tipo === "numero" ? "number" : "text" });
      inputs[c.k] = i;
      return el("div", { class: c.tipo === "texto" ? "largo" : "" }, el("label", { for:attrs.id }, c.label), i);
    }

    function pericias(p) {
      d.pericias = d.pericias || {};
      return p.lista.map(([nome, atr]) => {
        const v = () => d.pericias[nome] || (d.pericias[nome] = {});
        const total = el("strong", {}, "+" + s.totalPericia(d.pericias[nome]));
        const muda = () => { total.textContent = "+" + s.totalPericia(d.pericias[nome]); mudou(); };
        const grau = el("select", { "aria-label":"Grau de " + nome, onchange: e => { v().grau = e.target.value; muda(); } },
          p.graus.map(g => el("option", { value:g }, g)));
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
        ...d[l.k].map((linha, n) => el("div", { class:"reg" },
          l.colunas.map(([k, label]) => el("label", {}, label, el("input", { value: linha[k] ?? "", oninput: e => { linha[k] = e.target.value; mudou(); } }))),
          el("button", { type:"button", onclick: () => { if (confirm("Remover esta linha?")) { d[l.k].splice(n, 1); mudou(); desenhar(); } } }, "Remover"))),
        el("p", {}, el("button", { type:"button", onclick: () => { d[l.k].push({}); mudou(); desenhar(); } }, "Adicionar")));
      desenhar();
      return caixa;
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
    ecra(el("div", { class:"linha" }, el("button", { onclick: voltar }, "‹ Fichas"), el("span", { class:"mu" }, s.nome)),
      s.seccoes.map(x => el("section", {}, el("h2", {}, x.titulo),
        x.campos ? el("div", { class:"grelha" }, x.campos.map(campo)) : x.pericias ? pericias(x.pericias) : tabela(x.lista))),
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
