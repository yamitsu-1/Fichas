// Tudo o que é específico de Ordem Paranormal (livro base, 1.ª edição) está neste ficheiro.
// Outro sistema = outro ficheiro com a mesma estrutura, incluído no index.html e indicado no config.js.
(function () {
  const ATRIBUTOS = [["agi","Agilidade"],["for","Força"],["int","Intelecto"],["pre","Presença"],["vig","Vigor"]];
  const PERICIAS = [
    ["Acrobacia","agi"],["Adestramento","pre"],["Artes","pre"],["Atletismo","for"],["Atualidades","int"],
    ["Ciências","int"],["Crime","agi"],["Diplomacia","pre"],["Enganação","pre"],["Fortitude","vig"],
    ["Furtividade","agi"],["Iniciativa","agi"],["Intimidação","pre"],["Intuição","pre"],["Investigação","int"],
    ["Luta","for"],["Medicina","int"],["Ocultismo","int"],["Percepção","pre"],["Pilotagem","agi"],
    ["Pontaria","agi"],["Profissão","int"],["Reflexos","agi"],["Religião","pre"],["Sobrevivência","int"],
    ["Tática","int"],["Tecnologia","int"],["Vontade","pre"]
  ];
  const CLASSES = {
    Combatente:  { pv:[20,4], pe:[2,2], san:[12,3] },
    Especialista:{ pv:[16,3], pe:[3,3], san:[16,4] },
    Ocultista:   { pv:[12,2], pe:[4,4], san:[20,5] }
  };
  const TREINO = { "Destreinado":0, "Treinado":5, "Veterano":10, "Expert":15 };
  const num = v => Number.isFinite(Number(v)) ? Number(v) : 0;

  window.SISTEMAS = window.SISTEMAS || {};
  window.SISTEMAS.ordem = {
    nome: "Ordem Paranormal",
    campoNome: "nome",
    resumo: d => [d.classe, d.nex ? "NEX " + d.nex + "%" : ""].filter(Boolean).join(" · "),
    novaFicha: () => ({ nome:"Novo agente", nex:5, agi:1, for:1, int:1, pre:1, vig:1, deslocamento:9 }),
    // O que aparece no modo de consulta.
    vista: {
      recursos: [["PV","pv","pvMax","Pontos de vida"],["PE","pe","peMax","Pontos de esforço"],["SAN","san","sanMax","Sanidade"]],
      // Pela ordem em que ficam na roda, a começar no topo e no sentido dos ponteiros.
      roda: [["agi","AGI","Agilidade"],["int","INT","Intelecto"],["vig","VIG","Vigor"],["pre","PRE","Presença"],["for","FOR","Força"]],
      escudo: ["Defesa","defesa", d => "= 10 + AGI " + (d.agi ?? 0) + " + equip. " + (d.defBonus || 0)],
      valores: [["Esquiva","esquiva"],["Bloqueio","bloqueio"],["NEX %","nex"],["PE / rodada","peTurno"],["Desl. (m)","deslocamento"],["Carga","carga"]]
    },
    seccoes: [
      { titulo:"Agente", campos:[
        {k:"nome",label:"Nome"},{k:"jogador",label:"Jogador"},{k:"origem",label:"Origem"},
        {k:"classe",label:"Classe",tipo:"escolha",opcoes:Object.keys(CLASSES)},
        {k:"trilha",label:"Trilha"},{k:"nex",label:"NEX (%)",tipo:"numero"},{k:"patente",label:"Patente"} ]},
      { titulo:"Atributos", campos: ATRIBUTOS.map(([k,label]) => ({k,label,tipo:"numero"})) },
      { titulo:"Estado", campos:[
        {k:"pv",label:"PV atuais",tipo:"numero"},{k:"pvMax",label:"PV máximos",tipo:"numero"},
        {k:"pe",label:"PE atuais",tipo:"numero"},{k:"peMax",label:"PE máximos",tipo:"numero"},
        {k:"san",label:"SAN atual",tipo:"numero"},{k:"sanMax",label:"SAN máxima",tipo:"numero"},
        {k:"peTurno",label:"Limite de PE/turno",tipo:"numero"},{k:"deslocamento",label:"Deslocamento (m)",tipo:"numero"} ]},
      { titulo:"Defesa e carga", campos:[
        {k:"defBonus",label:"Bónus de Defesa (equip.)",tipo:"numero"},{k:"defesa",label:"Defesa",tipo:"numero"},
        {k:"esquiva",label:"Esquiva",tipo:"numero"},{k:"bloqueio",label:"Bloqueio (RD)",tipo:"numero"},
        {k:"carga",label:"Carga máxima",tipo:"numero"},{k:"resistencias",label:"Resistências"} ]},
      { titulo:"Perícias", pericias: { lista:PERICIAS, graus:Object.keys(TREINO), atributos:Object.fromEntries(ATRIBUTOS) } },
      { titulo:"Ataques", lista:{ k:"ataques", colunas:[["nome","Arma"],["teste","Teste"],["dano","Dano"],["critico","Crítico"],["alcance","Alcance"]] } },
      { titulo:"Habilidades e poderes", campos:[{k:"habilidades",label:"Habilidades",tipo:"texto"}] },
      { titulo:"Rituais", lista:{ k:"rituais", colunas:[["nome","Ritual"],["circulo","Círculo"],["custo","PE"],["efeito","Efeito"]] } },
      { titulo:"Inventário", lista:{ k:"inventario", colunas:[["item","Item"],["categoria","Categoria"],["espaco","Espaços"]] } },
      { titulo:"Notas", campos:[{k:"notas",label:"Notas",tipo:"texto"}] }
    ],
    // Só corre quando se carrega em "Calcular". Devolve os valores propostos, sem alterar a ficha.
    calcular(d) {
      const c = CLASSES[d.classe];
      if (!c) return { erro:"Escolhe primeiro a classe." };
      const nex = num(d.nex);
      if (nex < 5 || nex > 99) return { erro:"O NEX tem de estar entre 5 e 99." };
      const nivel = nex >= 99 ? 20 : Math.floor(nex / 5);
      const agi = num(d.agi), forca = num(d.for), pre = num(d.pre), vig = num(d.vig);
      const total = nome => {
        const p = (d.pericias || {})[nome] || {};
        return (TREINO[p.grau] || 0) + num(p.outros);
      };
      const defesa = 10 + agi + num(d.defBonus);
      const reflexos = total("Reflexos"), fortitude = total("Fortitude");
      const treinado = n => (TREINO[((d.pericias || {})[n] || {}).grau] || 0) > 0;
      const valores = {
        pvMax: c.pv[0] + vig + (nivel - 1) * (c.pv[1] + vig),
        peMax: c.pe[0] + pre + (nivel - 1) * (c.pe[1] + pre),
        sanMax: c.san[0] + (nivel - 1) * c.san[1],
        peTurno: nivel,
        defesa,
        esquiva: treinado("Reflexos") ? defesa + reflexos : "",
        bloqueio: treinado("Fortitude") ? fortitude : "",
        carga: forca > 0 ? forca * 5 : 2
      };
      return { valores };
    },
    totalPericia: p => (TREINO[(p || {}).grau] || 0) + num((p || {}).outros)
  };
})();
