// Liga o Nexus à base de dados do site, sem mudar o funcionamento do Nexus.
// O Nexus pede window.claude.use("db"); aqui essa base de dados é uma tabela do Supabase só do mestre.
(function () {
  "use strict";
  const cfg = window.CONFIG || {};
  const sb = window.supabase && window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY);
  const revelados = new Set();
  let uid = null;

  function bloquear(texto) {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:999;background:#101118;color:#E9E3D5;display:flex;flex-direction:column;gap:16px;align-items:center;justify-content:center;padding:24px;text-align:center;font:16px system-ui";
    const a = document.createElement("a"); a.href = "./"; a.textContent = "‹ Voltar às fichas"; a.style.color = "#C9A24B";
    d.append(texto, a); document.body.append(d);
  }
  const verificar = ({ error }) => { if (error) throw Object.assign(new Error(error.message), { code: error.code === "42501" ? "not_granted" : error.code }); };

  const entrou = (async () => {
    if (!sb) { bloquear("Sem ligação. Recarrega a página."); return false; }
    const { data } = await sb.auth.getSession();
    if (!data.session) { bloquear("Entra primeiro no site das fichas."); return false; }
    const m = await sb.from("mestres").select("user_id").eq("user_id", data.session.user.id);
    if (!m.data || !m.data.length) { bloquear("O Nexus é só para o mestre."); return false; }
    const r = await sb.from("nexus_revelado").select("id");
    if (r.error) { bloquear("Falta criar as tabelas do Nexus: corre o ficheiro nexus.sql no Supabase e recarrega."); return false; }
    r.data.forEach(x => revelados.add(x.id));
    uid = data.session.user.id;
    return true;
  })();

  // ---- o que os jogadores recebem: só o que não é segredo ----
  const semSegredos = t => String(t || "").replace(/\|\|[\s\S]*?\|\|/g, "").replace(/\|\|[\s\S]*$/, "");
  function publico(cid, n) {
    const c = S.campaigns[cid], cat = c && c.categories.find(x => x.id === n.category);
    const valor = f => f.type === "bool" ? (f.value ? "Sim" : "Não") : Array.isArray(f.value) ? f.value.join("\n") : String(f.value ?? "");
    return {
      titulo: semSegredos(n.title), campanha: c ? c.name : "", categoria: cat ? cat.name : "Notas", cor: cat ? cat.color : "",
      texto: semSegredos(n.content), etiquetas: n.tags || [],
      campos: (n.fields || []).filter(f => !f.secret).map(f => ({ nome: f.label, valor: semSegredos(valor(f)) })).filter(f => f.valor.trim())
    };
  }
  async function publicar(cid, n) {
    verificar(await sb.from("nexus_revelado").upsert({ id: n.id, dados: publico(cid, n), atualizado: new Date().toISOString() }));
    revelados.add(n.id);
  }
  async function ocultar(id) {
    verificar(await sb.from("nexus_revelado").delete().eq("id", id));
    revelados.delete(id);
  }

  // ---- base de dados no formato que o Nexus espera ----
  const nota = caminho => /\/c_([^/]+)\/notes\/([^/]+)$/.exec(caminho);
  const doc = caminho => ({
    async set(dados) {
      verificar(await sb.from("nexus_docs").upsert({ dono: uid, caminho, dados }));
      const m = nota(caminho);
      if (m && revelados.has(m[2])) await (dados.secret ? ocultar(m[2]) : publicar(m[1], dados));
    },
    async delete() {
      const m = nota(caminho);
      if (m && revelados.has(m[2])) await ocultar(m[2]);
      verificar(await sb.from("nexus_docs").delete().eq("dono", uid).eq("caminho", caminho));
    },
    collection: nome => colecao(caminho + "/" + nome)
  });
  const colecao = base => ({
    doc: id => doc(base + "/" + id),
    async get() {
      const docs = [];
      for (let de = 0; ; de += 500) {
        const r = await sb.from("nexus_docs").select("caminho,dados").like("caminho", base + "/%").order("caminho").range(de, de + 499);
        verificar(r);
        for (const x of r.data) {
          const id = x.caminho.slice(base.length + 1);
          if (x.caminho.startsWith(base + "/") && !id.includes("/")) docs.push({ id, data: () => x.dados });
        }
        if (r.data.length < 500) return { docs };
      }
    }
  });

  window.claude = {
    async use(nome) {
      if (!await entrou) return null;
      if (nome === "db") return { doc, collection: colecao };
      if (nome === "user") return { id: async () => uid };
      return null;
    }
  };

  window.PONTE = {
    botao(n) {
      const visivel = revelados.has(n.id);
      return h("button", { class: "btn", type: "button", "aria-pressed": String(visivel), onclick: async e => {
        if (!visivel && n.secret) return toast("Esta nota é secreta. Tira-lhe o segredo antes de a revelar.", "error");
        e.currentTarget.disabled = true;
        try {
          if (visivel) await ocultar(n.id); else await publicar(S.cid, n);
          toast(visivel ? "Os jogadores já não veem esta nota." : "Revelada aos jogadores (sem os segredos).", "ok");
        } catch (er) { toast("Não foi possível: " + er.message, "error"); }
        render({ keepScroll: true });
      } }, visivel ? "✓ Revelada · ocultar" : "Revelar aos jogadores");
    }
  };
})();
