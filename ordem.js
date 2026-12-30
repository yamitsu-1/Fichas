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

  // Origens: [perícias treinadas, poder, resumo]
  const ORIGENS = {
    "Acadêmico":[["Ciências","Investigação"],"Saber é Poder","Teste de Intelecto: 2 PE para +5."],
    "Agente de Saúde":[["Intuição","Medicina"],"Técnica Medicinal","Ao curar alguém, somas o Intelecto aos PV curados."],
    "Amnésico":[[],"Vislumbres do Passado","1x por sessão, Intelecto (DT 10) para reconhecer pessoas ou lugares; se passares, 1d4 PE temporários. Perícias: duas à escolha do mestre."],
    "Artista":[["Artes","Enganação"],"Magnum Opus","1x por missão alguém reconhece-te: +5 em testes de Presença contra essa pessoa."],
    "Atleta":[["Acrobacia","Atletismo"],"110%","Perícia de Força ou Agilidade (exceto Luta e Pontaria): 2 PE para +5."],
    "Chef":[["Fortitude","Profissão"],"Ingrediente Secreto","No interlúdio cozinhas um prato especial: quem comer recebe o benefício de dois pratos."],
    "Criminoso":[["Crime","Furtividade"],"O Crime Compensa","No fim da missão guardas um item achado; na próxima não conta para o limite de itens."],
    "Cultista Arrependido":[["Ocultismo","Religião"],"Traços do Outro Lado","Um poder paranormal à escolha; começas com metade da Sanidade da classe."],
    "Desgarrado":[["Fortitude","Sobrevivência"],"Calejado","+1 PV por cada 5% de NEX."],
    "Engenheiro":[["Profissão","Tecnologia"],"Ferramenta Favorita","Um item (não arma) conta como uma categoria abaixo."],
    "Executivo":[["Diplomacia","Profissão"],"Processo Otimizado","Teste estendido ou rever documentos: 2 PE para +5."],
    "Investigador":[["Investigação","Percepção"],"Faro para Pistas","1x por cena, ao procurar pistas: 1 PE para +5."],
    "Lutador":[["Luta","Reflexos"],"Mão Pesada","+2 no dano corpo a corpo."],
    "Magnata":[["Diplomacia","Pilotagem"],"Patrocinador da Ordem","Limite de crédito sempre um nível acima."],
    "Mercenário":[["Iniciativa","Intimidação"],"Posição de Combate","No 1.º turno de cada cena de ação: 2 PE para uma ação de movimento extra."],
    "Militar":[["Pontaria","Tática"],"Para Bellum","+2 no dano com armas de fogo."],
    "Operário":[["Fortitude","Profissão"],"Ferramenta de Trabalho","Com uma arma simples ou tática ligada à profissão: +1 no ataque, dano e margem de ameaça."],
    "Policial":[["Percepção","Pontaria"],"Patrulha","+2 em Defesa."],
    "Religioso":[["Religião","Vontade"],"Acalentar","+5 em Religião para acalmar; a pessoa acalmada recebe 1d6 + Presença de SAN."],
    "Servidor Público":[["Intuição","Vontade"],"Espírito Cívico","Ao ajudar num teste: 1 PE para dar +2 extra."],
    "Teórico da Conspiração":[["Investigação","Ocultismo"],"Eu Já Sabia","Resistência a dano mental igual ao Intelecto."],
    "T.I.":[["Investigação","Tecnologia"],"Motor de Busca","Com internet: 2 PE para trocar um teste de perícia por Tecnologia."],
    "Trabalhador Rural":[["Adestramento","Sobrevivência"],"Desbravador","Adestramento ou Sobrevivência: 2 PE para +5. Terreno difícil não te atrasa."],
    "Trambiqueiro":[["Crime","Enganação"],"Impostor","1x por cena: 2 PE para trocar um teste de perícia por Enganação."],
    "Universitário":[["Atualidades","Investigação"],"Dedicação","+1 PE e mais 1 a cada NEX ímpar (15%, 25%…). Limite de PE por turno +1 (não muda a DT)."],
    "Vítima":[["Reflexos","Vontade"],"Cicatrizes Psicológicas","+1 SAN por cada 5% de NEX."]
  };
  // Trilhas: [classe, poderes de NEX 10, 40, 65 e 99]
  const TRILHAS = {
    "Aniquilador":["Combatente",["A Favorita","Arma favorita: categoria reduzida em I."],["Técnica Secreta","Arma favorita reduz II. 2 PE por efeito no ataque: Amplo (alvo extra adjacente) ou Destruidor (multiplicador de crítico +1)."],["Técnica Sublime","Novos efeitos: Letal (margem de ameaça +2, até +5) e Perfurante (ignora 5 de resistência)."],["Máquina de Matar","Arma favorita reduz III, margem de ameaça +2 e mais um dado de dano."]],
    "Comandante de Campo":["Combatente",["Inspirar Confiança","Reação e 2 PE: aliado em alcance curto repete um teste."],["Estrategista","Ação padrão e 1 PE por aliado (máx. Intelecto): ganham uma ação de movimento."],["Brecha na Guarda","1x por rodada, reação e 2 PE quando um aliado causa dano: ataque extra no mesmo inimigo. Alcances anteriores passam a médio."],["Oficial Comandante","Ação padrão e 5 PE: aliados em alcance médio ganham uma ação padrão."]],
    "Guerreiro":["Combatente",["Técnica Letal","Margem de ameaça +2 em ataques corpo a corpo."],["Revidar","Ao bloquear: reação e 2 PE para contra-atacar."],["Força Opressora","Ao acertar corpo a corpo: 1 PE para derrubar ou empurrar como ação livre."],["Potência Máxima","Ataque Especial com armas corpo a corpo tem os bónus em dobro."]],
    "Operações Especiais":["Combatente",["Iniciativa Aprimorada","+5 em Iniciativa e ação de movimento extra na 1.ª rodada."],["Ataque Extra","1x por rodada: 2 PE para um ataque adicional."],["Surto de Adrenalina","1x por rodada: 5 PE para uma ação padrão ou de movimento extra."],["Sempre Alerta","Ação padrão extra no início de cada combate."]],
    "Tropa de Choque":["Combatente",["Casca Grossa","+1 PV por cada 5% de NEX; ao bloquear somas o Vigor à resistência."],["Cai Dentro","Reação e 1 PE quando atacam um aliado: Vontade (DT Vig) ou o inimigo ataca-te a ti."],["Duro de Matar","Reação e 2 PE: metade do dano não paranormal (em NEX 85% também paranormal)."],["Inquebrável","Machucado: +5 Defesa e RD 5. A morrer continuas a agir."]],
    "Atirador de Elite":["Especialista",["Mira de Elite","Proficiência com armas de balas longas; somas Intelecto ao dano delas."],["Disparo Letal","Ao mirar: 1 PE para margem de ameaça +2 no próximo ataque."],["Disparo Impactante","Arma de fogo: 2 PE para fazer uma manobra em vez de dano."],["Atirar para Matar","Crítico com arma de fogo causa dano máximo."]],
    "Infiltrador":["Especialista",["Ataque Furtivo","1x por rodada, alvo desprevenido ou flanqueado: 1 PE para +1d6 (2d6 em NEX 40, 3d6 em 65, 4d6 em 99)."],["Gatuno","+5 em Atletismo e Crime; escondes-te sem perder deslocamento."],["Assassinar","Movimento e 3 PE: dobras os dados do Ataque Furtivo contra o alvo, que pode cair (Fortitude DT Agi)."],["Sombra Fugaz","3 PE para ignorar a penalidade de Furtividade depois de uma ação chamativa."]],
    "Médico de Campo":["Especialista",["Paramédico","Requer Medicina e kit. Ação padrão e 2 PE: cura 2d10 PV (+1d10 em NEX 40, 65 e 99, +1 PE por dado)."],["Equipe de Trauma","Ação padrão e 2 PE: tiras uma condição a um aliado adjacente."],["Resgate","Aproximas-te de um aliado ferido como ação livre; ao curá-lo ambos ganham +5 Defesa."],["Reanimação","1x por cena, ação completa e 10 PE: trazes alguém de volta à vida."]],
    "Negociador":["Especialista",["Eloquência","Ação completa e 1 PE por alvo: ficam fascinados se vencerem as tuas palavras o teste."],["Discurso Motivador","Ação padrão e 4 PE: +1d20 em perícias para aliados (8 PE para +2d20 em NEX 65)."],["Eu Conheço um Cara","1x por missão pedes um favor aos teus contactos."],["Truque de Mestre","5 PE: imitas uma habilidade que viste um aliado usar na cena."]],
    "Técnico":["Especialista",["Inventário Otimizado","Carga calculada com Força + Intelecto."],["Remendão","1 PE para consertar equipamento; equipamento geral reduz I categoria."],["Improvisar","Ação completa e 2 PE (+2 por categoria): crias um equipamento até ao fim da cena."],["Preparado para Tudo","3 PE por categoria: afinal tinhas o item na bolsa."]],
    "Conduíte":["Ocultista",["Ampliar Ritual","+2 PE: aumenta o alcance um passo ou dobra a área."],["Acelerar Ritual","1x por rodada, +4 PE: ritual como ação livre."],["Anular Ritual","Pagas o custo do ritual e vences um teste de Ocultismo para o anular."],["Canalizar o Medo","Aprendes o ritual Canalizar o Medo."]],
    "Flagelador":["Ocultista",["Poder do Flagelo","Podes pagar rituais com PV (2 PV por PE)."],["Abraçar a Dor","Reação e 2 PE: metade do dano não paranormal."],["Absorver Agonia","Ao deitar inimigos a 0 PV com ritual: PE temporários iguais ao círculo."],["Medo Tangível","Aprendes o ritual Medo Tangível."]],
    "Graduado":["Ocultista",["Saber Ampliado","Aprendes um ritual extra de 1.º círculo e de cada novo círculo."],["Grimório Ritualístico","Grimório com rituais de 1.º/2.º círculo (quantidade igual ao Intelecto)."],["Rituais Eficientes","DT dos teus rituais +5."],["Conhecendo o Medo","Aprendes o ritual Conhecendo o Medo."]],
    "Intuitivo":["Ocultista",["Mente Sã","+5 em testes de resistência contra efeitos paranormais."],["Presença Poderosa","Somas a Presença ao limite de PE por turno para rituais (não para a DT)."],["Inabalável","RD 10 a dano mental e paranormal."],["Presença do Medo","Aprendes o ritual Presença do Medo."]],
    "Lâmina Paranormal":["Ocultista",["Lâmina Maldita","Aprendes Amaldiçoar Arma; podes atacar com Ocultismo usando essa arma."],["Gladiador Paranormal","Ao acertar corpo a corpo: 2 PE temporários (máx. por cena = limite de PE)."],["Conjuração Marcial","1x por rodada, 2 PE: ataque livre ao lançar um ritual de ação padrão."],["Lâmina do Medo","Aprendes o ritual Lâmina do Medo."]]
  };
  // Poderes de classe à escolha
  const PODERES_CLASSE = {
    Combatente:{
      "Armamento Pesado":"Proficiência com armas pesadas. Requer For 2.",
      "Artista Marcial":"Desarmado: 1d6 letal e ágil (1d8 em NEX 35, 1d10 em NEX 70).",
      "Ataque de Oportunidade":"Reação e 1 PE quando um ser sai do espaço adjacente.",
      "Combater com Duas Armas":"Dois ataques (uma arma leve), com −1d20 nos ataques. Requer Agi 3 e Luta ou Pontaria.",
      "Combate Defensivo":"Ao agredir: −1d20 nos ataques e +5 Defesa. Requer Int 2.",
      "Golpe Demolidor":"1 PE: dois dados extra ao quebrar ou atacar objetos. Requer For 2 e Luta.",
      "Golpe Pesado":"Armas corpo a corpo causam mais um dado de dano.",
      "Incansável":"1x por cena, 2 PE: ação de investigação extra usando Força ou Agilidade.",
      "Presteza Atlética":"1 PE: facilitar investigação com Força ou Agilidade.",
      "Proteção Pesada":"Proficiência com proteções pesadas. Requer NEX 30%.",
      "Reflexos Defensivos":"+2 em Defesa e em testes de resistência. Requer Agi 2.",
      "Saque Rápido":"Sacar ou guardar itens como ação livre. Requer Iniciativa.",
      "Segurar o Gatilho":"Ao acertar com arma de fogo, mais ataques por 2 PE cumulativos. Requer NEX 60%.",
      "Sentido Tático":"Movimento e 2 PE: Intelecto na Defesa e resistências até ao fim da cena. Requer Int 2, Percepção e Tática.",
      "Tanque de Guerra":"Proteção pesada dá +2 de Defesa e RD. Requer Proteção Pesada.",
      "Tiro Certeiro":"Arma de disparo: Agilidade no dano, sem penalidade em corpo a corpo. Requer Pontaria.",
      "Tiro de Cobertura":"Ação padrão e 1 PE: Pontaria contra Vontade para prender o alvo (−5 nos ataques dele)."
    },
    Especialista:{
      "Artista Marcial":"Desarmado: 1d6 letal e ágil (1d8 em NEX 35, 1d10 em NEX 70).",
      "Balística Avançada":"Proficiência com armas de fogo táticas e +2 no dano com armas de fogo.",
      "Conhecimento Aplicado":"2 PE: usar Intelecto numa perícia (exceto Luta e Pontaria). Requer Int 2.",
      "Hacker":"+5 em Tecnologia para invadir sistemas. Requer Tecnologia.",
      "Mãos Rápidas":"1 PE: teste de Crime como ação livre. Requer Agi 3 e Crime.",
      "Mochila de Utilidades":"Um item (não arma) reduz uma categoria e 1 espaço.",
      "Movimento Tático":"1 PE: ignoras terreno difícil e escalada. Requer Atletismo.",
      "Na Trilha Certa":"Ao achar pistas, 1 PE para +1d20 no próximo teste (cumulativo).",
      "Nerd":"1x por cena, 2 PE e Atualidades (DT 20): informação útil.",
      "Ninja Urbano":"Proficiência com armas táticas (não de fogo) e +2 no dano corpo a corpo e de disparo.",
      "Pensamento Ágil":"1x por rodada em investigação, 2 PE: procurar pistas outra vez.",
      "Perito em Explosivos":"Intelecto na DT dos explosivos e podes poupar alvos.",
      "Primeira Impressão":"+2d20 no 1.º teste social de cada cena."
    },
    Ocultista:{
      "Camuflar Ocultismo":"Escondes símbolos; +2 PE para lançar ritual sem componentes nem gestos.",
      "Criar Selo":"Fabricas selos de rituais (máximo igual à Presença).",
      "Envolto em Mistério":"+5 em Enganação e Intimidação contra quem não sabe Ocultismo.",
      "Especialista em Elemento":"DT +2 nos rituais do elemento escolhido.",
      "Ferramentas Paranormais":"Item paranormal reduz I categoria e ativa sem PE.",
      "Fluxo de Poder":"Manténs dois rituais sustentados com uma ação livre. Requer NEX 60%.",
      "Guiado pelo Paranormal":"1x por cena, 2 PE: ação de investigação extra.",
      "Identificação Paranormal":"+10 em Ocultismo para identificar criaturas, objetos e rituais.",
      "Improvisar Componentes":"1x por cena, Investigação (DT 15): achas componentes ritualísticos.",
      "Intuição Paranormal":"Intelecto ou Presença ao facilitar investigação.",
      "Mestre em Elemento":"Rituais do elemento custam −1 PE. Requer Especialista nele e NEX 45%.",
      "Ritual Potente":"Intelecto no dano ou cura dos rituais. Requer Int 2.",
      "Ritual Predileto":"Um ritual conhecido custa −1 PE.",
      "Tatuagem Ritualística":"Rituais pessoais em ti custam −1 PE."
    }
  };
  const REPETIVEIS = {
    "Transcender":"Ganhas um poder paranormal (adiciona-o nos Poderes paranormais), mas não ganhas SAN neste aumento de NEX.",
    "Treinamento em Perícia":"Duas perícias sobem um grau (muda o grau nas Perícias)."
  };
  const SEM = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const achar = (tabela, nome) => Object.keys(tabela).find(k => SEM(k) === SEM(nome));

  const nivelNex = d => { const n = num(d.nex); return n < 5 ? 0 : n >= 99 ? 20 : Math.floor(n / 5); };
  // Habilidades que a ficha ganha sozinha pela origem, classe e trilha.
  function automaticas(d) {
    const out = [], nex = num(d.nex), o = achar(ORIGENS, d.origem), t = achar(TRILHAS, d.trilha);
    const junta = (nome, fonte, efeito) => out.push({ nome, fonte, efeito });
    if (o) junta(ORIGENS[o][1], "Origem: " + o, ORIGENS[o][2]);
    const passo = nex >= 85 ? 4 : nex >= 55 ? 3 : nex >= 25 ? 2 : 1;
    if (d.classe === "Combatente") junta("Ataque Especial", "Combatente", `Ao atacar: ${passo + 1} PE para +${passo * 5} (dividido entre ataque e dano).`);
    if (d.classe === "Especialista") {
      junta("Eclético", "Especialista", "2 PE: és treinado numa perícia para o teste." + (nex >= 75 ? " +4 PE: expert." : nex >= 40 ? " +2 PE: veterano." : ""));
      junta("Perito", "Especialista", `Duas perícias treinadas à escolha: ${passo + 1} PE para +1d${4 + passo * 2}.`);
    }
    if (d.classe === "Ocultista") junta("Escolhido pelo Outro Lado", "Ocultista", `Lanças rituais até ao ${passo}.º círculo.`);
    if (t) [10, 40, 65, 99].forEach((n, i) => { if (nex >= n) junta(TRILHAS[t][i + 1][0], `${t} · NEX ${n}%`, TRILHAS[t][i + 1][1]); });
    return out;
  }

  // Bónus permanentes. Os que dependem da situação (cenas de ação, estar machucado…) ficam de fora.
  function bonusPoderes(d) {
    const b = { pv:0, pe:0, san:0, defesa:0, limite:0, limiteRitual:0, dt:0, carga:false, bloqueio:false, pericias:{}, resistencias:[] };
    const mais = (nomes, v) => nomes.forEach(n => b.pericias[n] = (b.pericias[n] || 0) + v);
    const nivel = nivelNex(d), classe = CLASSES[d.classe];
    const vistos = new Set();
    for (const p of [...automaticas(d), ...(d.habs || []), ...(d.poderes || [])]) {
      const nome = String(p.nome || "").trim(), af = !!p.afinidade;
      // Transcender conta cada vez: esse aumento de NEX não dá Sanidade.
      if (nome === "Transcender") { if (classe) b.san -= classe.san[1]; continue; }
      if (vistos.has(nome)) continue;
      vistos.add(nome);
      if (nome === "Precognição") { b.defesa += 2; mais(["Fortitude","Reflexos","Vontade"], 2); }
      if (nome === "Reflexos Defensivos") { b.defesa += 2; mais(["Fortitude","Reflexos","Vontade"], 2); }
      if (nome === "Patrulha") b.defesa += 2;
      if (nome === "Sensitivo") mais(["Diplomacia","Intimidação","Intuição"], 5);
      if (nome === "Visão do Oculto") mais(["Percepção"], 5);
      if (nome === "Iniciativa Aprimorada") mais(["Iniciativa"], 5);
      if (nome === "Gatuno") mais(["Atletismo","Crime"], 5);
      if (nome === "Potencial Aprimorado") b.pe += nivel * (af ? 2 : 1);
      if (nome === "Sangue de Ferro") { b.pv += nivel * 2; if (af) mais(["Fortitude"], 5); }
      if (nome === "Calejado") b.pv += nivel;
      if (nome === "Casca Grossa") { b.pv += nivel; b.bloqueio = true; }
      if (nome === "Cicatrizes Psicológicas") b.san += nivel;
      if (nome === "Traços do Outro Lado" && classe) b.san -= Math.floor(classe.san[0] / 2);
      if (nome === "Dedicação" && nivel) { b.pe += 1 + Math.floor((nivel - 1) / 2); b.limite += 1; }
      if (nome === "Presença Poderosa") b.limiteRitual += num(d.pre);
      if (nome === "Rituais Eficientes") b.dt += 5;
      if (nome === "Inventário Otimizado") b.carga = true;
      if (nome === "Eu Já Sabia") b.resistencias.push("RD mental " + num(d.int));
      if (nome === "Inabalável") b.resistencias.push("RD mental 10", "RD paranormal 10");
      if (nome === "Mente Sã") b.resistencias.push("+5 em testes contra paranormal");
      const r = /^Resistir a (.+)$/.exec(nome);
      if (r) b.resistencias.push("RD " + r[1] + " " + (af ? 20 : 10));
    }
    return b;
  }

  window.SISTEMAS = window.SISTEMAS || {};
  window.SISTEMAS.ordem = {
    nome: "Ordem Paranormal",
    campoNome: "nome",
    resumo: d => [d.classe, d.nex ? "NEX " + d.nex + "%" : ""].filter(Boolean).join(" · "),
    novaFicha: () => ({ nome:"Novo agente", nex:5, agi:1, for:1, int:1, pre:1, vig:1, deslocamento:9 }),
    // O que aparece no modo de consulta.
    vista: {
      recursos: [["PV","pv","pvMax","Pontos de vida"],["PE","pe","peMax","Pontos de esforço"],["SAN","san","sanMax","Sanidade"]],
      separadores: [["Combate",["Ataques"]],["Perícias",["Perícias"]],["Habilidades",["Habilidades","Outras habilidades","Poderes paranormais"]],["Rituais",["Rituais"]],["Inventário",["Inventário","Notas"]]],
      // Pela ordem em que ficam na roda, a começar no topo e no sentido dos ponteiros.
      roda: [["agi","AGI","Agilidade"],["int","INT","Intelecto"],["vig","VIG","Vigor"],["pre","PRE","Presença"],["for","FOR","Força"]],
      escudo: ["Defesa","defesa", d => "= 10 + AGI " + (d.agi ?? 0) + " + equip. " + (d.defBonus || 0) +
        (bonusPoderes(d).defesa ? " + poderes " + bonusPoderes(d).defesa : "")],
      valores: [["Esquiva","esquiva"],["Bloqueio","bloqueio"],["NEX %","nex"],["PE / rodada","peTurno"],["Desl. (m)","deslocamento"],["Carga","carga"]]
    },
    // Bibliotecas: a chave é a lista da ficha onde aparece o botão. "add" diz o que se acrescenta a cada lista.
    bibliotecas: {
      inventario: { titulo:"Biblioteca de equipamentos",
        abas:[["arma","Armas"],["municao","Munições"],["protecao","Proteções"],["geral","Equipamento"],["paranormal","Paranormais"]],
        filtro:["Todas as categorias",["0","I","II","III"],"Categoria "],
        entradas:[
        {"aba": "arma", "nome": "Coronhada", "categoria": "—", "sub": "Simples, leve · 1d4/1d6 · crít. x2 · — · tipo I · cat. — · esp. —", "add": {"ataques": {"nome": "Coronhada", "dano": "1d4/1d6", "critico": "x2", "alcance": "—"}}},
        {"aba": "arma", "nome": "Faca", "categoria": "0", "sub": "Simples, leve · 1d4 · crít. 19 · Curto · tipo C · cat. 0 · esp. 1", "add": {"ataques": {"nome": "Faca", "dano": "1d4", "critico": "19", "alcance": "Curto"}, "inventario": {"item": "Faca", "categoria": "0", "espaco": "1"}}},
        {"aba": "arma", "nome": "Martelo", "categoria": "0", "sub": "Simples, leve · 1d6 · crít. x2 · — · tipo I · cat. 0 · esp. 1", "add": {"ataques": {"nome": "Martelo", "dano": "1d6", "critico": "x2", "alcance": "—"}, "inventario": {"item": "Martelo", "categoria": "0", "espaco": "1"}}},
        {"aba": "arma", "nome": "Punhal", "categoria": "0", "sub": "Simples, leve · 1d4 · crít. x3 · — · tipo P · cat. 0 · esp. 1", "add": {"ataques": {"nome": "Punhal", "dano": "1d4", "critico": "x3", "alcance": "—"}, "inventario": {"item": "Punhal", "categoria": "0", "espaco": "1"}}},
        {"aba": "arma", "nome": "Bastão", "categoria": "0", "sub": "Simples, uma mão · 1d6/1d8 · crít. x2 · — · tipo I · cat. 0 · esp. 1", "add": {"ataques": {"nome": "Bastão", "dano": "1d6/1d8", "critico": "x2", "alcance": "—"}, "inventario": {"item": "Bastão", "categoria": "0", "espaco": "1"}}},
        {"aba": "arma", "nome": "Machete", "categoria": "0", "sub": "Simples, uma mão · 1d6 · crít. 19 · — · tipo C · cat. 0 · esp. 1", "add": {"ataques": {"nome": "Machete", "dano": "1d6", "critico": "19", "alcance": "—"}, "inventario": {"item": "Machete", "categoria": "0", "espaco": "1"}}},
        {"aba": "arma", "nome": "Lança", "categoria": "0", "sub": "Simples, uma mão · 1d6 · crít. x2 · Curto · tipo P · cat. 0 · esp. 1", "add": {"ataques": {"nome": "Lança", "dano": "1d6", "critico": "x2", "alcance": "Curto"}, "inventario": {"item": "Lança", "categoria": "0", "espaco": "1"}}},
        {"aba": "arma", "nome": "Cajado", "categoria": "0", "sub": "Simples, duas mãos · 1d6/1d6 · crít. x2 · — · tipo I · cat. 0 · esp. 2", "add": {"ataques": {"nome": "Cajado", "dano": "1d6/1d6", "critico": "x2", "alcance": "—"}, "inventario": {"item": "Cajado", "categoria": "0", "espaco": "2"}}},
        {"aba": "arma", "nome": "Arco", "categoria": "0", "sub": "Simples, disparo · 1d6 · crít. x3 · Médio · tipo P · cat. 0 · esp. 2", "add": {"ataques": {"nome": "Arco", "dano": "1d6", "critico": "x3", "alcance": "Médio"}, "inventario": {"item": "Arco", "categoria": "0", "espaco": "2"}}},
        {"aba": "arma", "nome": "Besta", "categoria": "0", "sub": "Simples, disparo · 1d8 · crít. 19 · Médio · tipo P · cat. 0 · esp. 2", "add": {"ataques": {"nome": "Besta", "dano": "1d8", "critico": "19", "alcance": "Médio"}, "inventario": {"item": "Besta", "categoria": "0", "espaco": "2"}}},
        {"aba": "arma", "nome": "Pistola", "categoria": "I", "sub": "Simples, fogo leve · 1d12 · crít. 18 · Curto · tipo B · cat. I · esp. 1", "add": {"ataques": {"nome": "Pistola", "dano": "1d12", "critico": "18", "alcance": "Curto"}, "inventario": {"item": "Pistola", "categoria": "I", "espaco": "1"}}},
        {"aba": "arma", "nome": "Revólver", "categoria": "I", "sub": "Simples, fogo leve · 2d6 · crít. 19/x3 · Curto · tipo B · cat. I · esp. 1", "add": {"ataques": {"nome": "Revólver", "dano": "2d6", "critico": "19/x3", "alcance": "Curto"}, "inventario": {"item": "Revólver", "categoria": "I", "espaco": "1"}}},
        {"aba": "arma", "nome": "Fuzil de caça", "categoria": "I", "sub": "Simples, fogo duas mãos · 2d8 · crít. 19/x3 · Médio · tipo B · cat. I · esp. 2", "add": {"ataques": {"nome": "Fuzil de caça", "dano": "2d8", "critico": "19/x3", "alcance": "Médio"}, "inventario": {"item": "Fuzil de caça", "categoria": "I", "espaco": "2"}}},
        {"aba": "arma", "nome": "Machadinha", "categoria": "0", "sub": "Tática, leve · 1d6 · crít. x3 · Curto · tipo C · cat. 0 · esp. 1", "add": {"ataques": {"nome": "Machadinha", "dano": "1d6", "critico": "x3", "alcance": "Curto"}, "inventario": {"item": "Machadinha", "categoria": "0", "espaco": "1"}}},
        {"aba": "arma", "nome": "Nunchaku", "categoria": "0", "sub": "Tática, leve · 1d8 · crít. x2 · — · tipo I · cat. 0 · esp. 1", "add": {"ataques": {"nome": "Nunchaku", "dano": "1d8", "critico": "x2", "alcance": "—"}, "inventario": {"item": "Nunchaku", "categoria": "0", "espaco": "1"}}},
        {"aba": "arma", "nome": "Corrente", "categoria": "0", "sub": "Tática, uma mão · 1d8 · crít. x2 · — · tipo I · cat. 0 · esp. 1", "add": {"ataques": {"nome": "Corrente", "dano": "1d8", "critico": "x2", "alcance": "—"}, "inventario": {"item": "Corrente", "categoria": "0", "espaco": "1"}}},
        {"aba": "arma", "nome": "Espada", "categoria": "I", "sub": "Tática, uma mão · 1d8/1d10 · crít. 19 · — · tipo C · cat. I · esp. 1", "add": {"ataques": {"nome": "Espada", "dano": "1d8/1d10", "critico": "19", "alcance": "—"}, "inventario": {"item": "Espada", "categoria": "I", "espaco": "1"}}},
        {"aba": "arma", "nome": "Florete", "categoria": "I", "sub": "Tática, uma mão · 1d6 · crít. 18 · — · tipo C · cat. I · esp. 1", "add": {"ataques": {"nome": "Florete", "dano": "1d6", "critico": "18", "alcance": "—"}, "inventario": {"item": "Florete", "categoria": "I", "espaco": "1"}}},
        {"aba": "arma", "nome": "Machado", "categoria": "I", "sub": "Tática, uma mão · 1d8 · crít. x3 · — · tipo C · cat. I · esp. 1", "add": {"ataques": {"nome": "Machado", "dano": "1d8", "critico": "x3", "alcance": "—"}, "inventario": {"item": "Machado", "categoria": "I", "espaco": "1"}}},
        {"aba": "arma", "nome": "Maça", "categoria": "I", "sub": "Tática, uma mão · 2d4 · crít. x2 · — · tipo I · cat. I · esp. 1", "add": {"ataques": {"nome": "Maça", "dano": "2d4", "critico": "x2", "alcance": "—"}, "inventario": {"item": "Maça", "categoria": "I", "espaco": "1"}}},
        {"aba": "arma", "nome": "Acha", "categoria": "I", "sub": "Tática, duas mãos · 1d12 · crít. x3 · — · tipo C · cat. I · esp. 2", "add": {"ataques": {"nome": "Acha", "dano": "1d12", "critico": "x3", "alcance": "—"}, "inventario": {"item": "Acha", "categoria": "I", "espaco": "2"}}},
        {"aba": "arma", "nome": "Gadanho", "categoria": "I", "sub": "Tática, duas mãos · 2d4 · crít. x4 · — · tipo C · cat. I · esp. 2", "add": {"ataques": {"nome": "Gadanho", "dano": "2d4", "critico": "x4", "alcance": "—"}, "inventario": {"item": "Gadanho", "categoria": "I", "espaco": "2"}}},
        {"aba": "arma", "nome": "Katana", "categoria": "I", "sub": "Tática, duas mãos · 1d10 · crít. 19 · — · tipo C · cat. I · esp. 2", "add": {"ataques": {"nome": "Katana", "dano": "1d10", "critico": "19", "alcance": "—"}, "inventario": {"item": "Katana", "categoria": "I", "espaco": "2"}}},
        {"aba": "arma", "nome": "Marreta", "categoria": "I", "sub": "Tática, duas mãos · 3d4 · crít. x2 · — · tipo I · cat. I · esp. 2", "add": {"ataques": {"nome": "Marreta", "dano": "3d4", "critico": "x2", "alcance": "—"}, "inventario": {"item": "Marreta", "categoria": "I", "espaco": "2"}}},
        {"aba": "arma", "nome": "Montante", "categoria": "I", "sub": "Tática, duas mãos · 2d6 · crít. 19 · — · tipo C · cat. I · esp. 2", "add": {"ataques": {"nome": "Montante", "dano": "2d6", "critico": "19", "alcance": "—"}, "inventario": {"item": "Montante", "categoria": "I", "espaco": "2"}}},
        {"aba": "arma", "nome": "Motosserra", "categoria": "I", "sub": "Tática, duas mãos · 3d6 · crít. x2 · — · tipo C · cat. I · esp. 2", "add": {"ataques": {"nome": "Motosserra", "dano": "3d6", "critico": "x2", "alcance": "—"}, "inventario": {"item": "Motosserra", "categoria": "I", "espaco": "2"}}},
        {"aba": "arma", "nome": "Arco Composto", "categoria": "I", "sub": "Tática, disparo · 1d10 · crít. x3 · Médio · tipo P · cat. I · esp. 2", "add": {"ataques": {"nome": "Arco Composto", "dano": "1d10", "critico": "x3", "alcance": "Médio"}, "inventario": {"item": "Arco Composto", "categoria": "I", "espaco": "2"}}},
        {"aba": "arma", "nome": "Balestra", "categoria": "I", "sub": "Tática, disparo · 1d12 · crít. 19 · Médio · tipo P · cat. I · esp. 2", "add": {"ataques": {"nome": "Balestra", "dano": "1d12", "critico": "19", "alcance": "Médio"}, "inventario": {"item": "Balestra", "categoria": "I", "espaco": "2"}}},
        {"aba": "arma", "nome": "Submetralhadora", "categoria": "I", "sub": "Tática, fogo uma mão · 2d6 · crít. 19/x3 · Curto · tipo B · cat. I · esp. 1", "add": {"ataques": {"nome": "Submetralhadora", "dano": "2d6", "critico": "19/x3", "alcance": "Curto"}, "inventario": {"item": "Submetralhadora", "categoria": "I", "espaco": "1"}}},
        {"aba": "arma", "nome": "Espingarda", "categoria": "I", "sub": "Tática, fogo duas mãos · 4d6 · crít. x3 · Curto · tipo B · cat. I · esp. 2", "add": {"ataques": {"nome": "Espingarda", "dano": "4d6", "critico": "x3", "alcance": "Curto"}, "inventario": {"item": "Espingarda", "categoria": "I", "espaco": "2"}}},
        {"aba": "arma", "nome": "Fuzil de assalto", "categoria": "II", "sub": "Tática, fogo duas mãos · 2d10 · crít. 19/x3 · Médio · tipo B · cat. II · esp. 2", "add": {"ataques": {"nome": "Fuzil de assalto", "dano": "2d10", "critico": "19/x3", "alcance": "Médio"}, "inventario": {"item": "Fuzil de assalto", "categoria": "II", "espaco": "2"}}},
        {"aba": "arma", "nome": "Fuzil de precisão", "categoria": "III", "sub": "Tática, fogo duas mãos · 2d10 · crít. 19/x3 · Longo · tipo B · cat. III · esp. 2", "add": {"ataques": {"nome": "Fuzil de precisão", "dano": "2d10", "critico": "19/x3", "alcance": "Longo"}, "inventario": {"item": "Fuzil de precisão", "categoria": "III", "espaco": "2"}}},
        {"aba": "arma", "nome": "Bazuca", "categoria": "III", "sub": "Pesada · 10d8 · crít. x2 · Médio · tipo I · cat. III · esp. 2", "add": {"ataques": {"nome": "Bazuca", "dano": "10d8", "critico": "x2", "alcance": "Médio"}, "inventario": {"item": "Bazuca", "categoria": "III", "espaco": "2"}}},
        {"aba": "arma", "nome": "Lança-chamas", "categoria": "III", "sub": "Pesada · 6d6 · crít. x2 · Curto · tipo Fogo · cat. III · esp. 2", "add": {"ataques": {"nome": "Lança-chamas", "dano": "6d6", "critico": "x2", "alcance": "Curto"}, "inventario": {"item": "Lança-chamas", "categoria": "III", "espaco": "2"}}},
        {"aba": "arma", "nome": "Metralhadora", "categoria": "II", "sub": "Pesada · 2d12 · crít. 19/x3 · Médio · tipo B · cat. II · esp. 2", "add": {"ataques": {"nome": "Metralhadora", "dano": "2d12", "critico": "19/x3", "alcance": "Médio"}, "inventario": {"item": "Metralhadora", "categoria": "II", "espaco": "2"}}},
        {"aba": "arma", "nome": "Baioneta", "categoria": "0", "sub": "cat. 0 · esp. 1", "add": {"inventario": {"item": "Baioneta", "categoria": "0", "espaco": "1"}}},
        {"aba": "municao", "nome": "Balas curtas", "categoria": "0", "sub": "Pistolas, revólveres e submetralhadoras. Dura 2 cenas. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Balas curtas", "categoria": "0", "espaco": "1"}}},
        {"aba": "municao", "nome": "Balas longas", "categoria": "I", "sub": "Fuzis e metralhadora. Dura 1 cena. · cat. I · esp. 1", "add": {"inventario": {"item": "Balas longas", "categoria": "I", "espaco": "1"}}},
        {"aba": "municao", "nome": "Cartuchos", "categoria": "I", "sub": "Espingarda. Dura 1 cena. · cat. I · esp. 1", "add": {"inventario": {"item": "Cartuchos", "categoria": "I", "espaco": "1"}}},
        {"aba": "municao", "nome": "Combustível", "categoria": "I", "sub": "Lança-chamas. Dura 1 cena. · cat. I · esp. 1", "add": {"inventario": {"item": "Combustível", "categoria": "I", "espaco": "1"}}},
        {"aba": "municao", "nome": "Flechas", "categoria": "0", "sub": "Arcos e bestas. Dura uma missão. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Flechas", "categoria": "0", "espaco": "1"}}},
        {"aba": "municao", "nome": "Foguete", "categoria": "I", "sub": "Bazuca. Um disparo cada. · cat. I · esp. 1", "add": {"inventario": {"item": "Foguete", "categoria": "I", "espaco": "1"}}},
        {"aba": "protecao", "nome": "Proteção Leve", "categoria": "I", "sub": "Defesa +5. · cat. I · esp. 2", "add": {"inventario": {"item": "Proteção Leve", "categoria": "I", "espaco": "2"}}},
        {"aba": "protecao", "nome": "Proteção Pesada", "categoria": "II", "sub": "Defesa +10, RD 2 (balístico, corte, impacto, perfuração), −5 em perícias com penalidade de carga. · cat. II · esp. 5", "add": {"inventario": {"item": "Proteção Pesada", "categoria": "II", "espaco": "5"}}},
        {"aba": "protecao", "nome": "Escudo", "categoria": "I", "sub": "Defesa +2, acumula com proteção. Ocupa uma mão. · cat. I · esp. 2", "add": {"inventario": {"item": "Escudo", "categoria": "I", "espaco": "2"}}},
        {"aba": "geral", "nome": "Kit de perícia", "categoria": "0", "sub": "Sem o kit: −5 nas perícias que o exigem. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Kit de perícia", "categoria": "0", "espaco": "1"}}},
        {"aba": "geral", "nome": "Utensílio", "categoria": "I", "sub": "+2 numa perícia (não Luta nem Pontaria). Tem de estar na mão. · cat. I · esp. 1", "add": {"inventario": {"item": "Utensílio", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Vestimenta", "categoria": "I", "sub": "+2 numa perícia (não Luta nem Pontaria). Máximo 2. · cat. I · esp. 1", "add": {"inventario": {"item": "Vestimenta", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Granada de atordoamento", "categoria": "0", "sub": "Raio 6m: atordoados 1 rodada (Fortitude reduz). · cat. 0 · esp. 1", "add": {"inventario": {"item": "Granada de atordoamento", "categoria": "0", "espaco": "1"}}},
        {"aba": "geral", "nome": "Granada de fragmentação", "categoria": "I", "sub": "Raio 6m: 8d6 de perfuração (Reflexos metade). · cat. I · esp. 1", "add": {"inventario": {"item": "Granada de fragmentação", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Granada de fumaça", "categoria": "0", "sub": "Raio 6m: cegos e camuflagem total, 2 rodadas. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Granada de fumaça", "categoria": "0", "espaco": "1"}}},
        {"aba": "geral", "nome": "Granada incendiária", "categoria": "I", "sub": "Raio 6m: 6d6 de fogo e em chamas (Reflexos reduz). · cat. I · esp. 1", "add": {"inventario": {"item": "Granada incendiária", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Mina antipessoal", "categoria": "I", "sub": "Comandada à distância, cone de 6m, 12d6 (Reflexos metade). · cat. I · esp. 1", "add": {"inventario": {"item": "Mina antipessoal", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Algemas", "categoria": "0", "sub": "Prende pulsos. Escapar: Acrobacia DT 30. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Algemas", "categoria": "0", "espaco": "1"}}},
        {"aba": "geral", "nome": "Arpéu", "categoria": "0", "sub": "Gancho para corda. Prender: Pontaria DT 15. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Arpéu", "categoria": "0", "espaco": "1"}}},
        {"aba": "geral", "nome": "Bandoleira", "categoria": "I", "sub": "1x por rodada sacas ou guardas um item como ação livre. · cat. I · esp. 1", "add": {"inventario": {"item": "Bandoleira", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Binóculos", "categoria": "0", "sub": "+5 Percepção ao longe. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Binóculos", "categoria": "0", "espaco": "1"}}},
        {"aba": "geral", "nome": "Bloqueador de sinal", "categoria": "I", "sub": "Corta telemóveis em alcance médio. · cat. I · esp. 1", "add": {"inventario": {"item": "Bloqueador de sinal", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Cicatrizante", "categoria": "I", "sub": "Ação padrão: cura 2d8+2 PV. · cat. I · esp. 1", "add": {"inventario": {"item": "Cicatrizante", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Corda", "categoria": "0", "sub": "10 metros. +5 Atletismo a descer. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Corda", "categoria": "0", "espaco": "1"}}},
        {"aba": "geral", "nome": "Equipamento de sobrevivência", "categoria": "0", "sub": "+5 Sobrevivência para acampar e orientar. · cat. 0 · esp. 2", "add": {"inventario": {"item": "Equipamento de sobrevivência", "categoria": "0", "espaco": "2"}}},
        {"aba": "geral", "nome": "Lanterna tática", "categoria": "I", "sub": "Cone de 9m. Pode ofuscar um ser. · cat. I · esp. 1", "add": {"inventario": {"item": "Lanterna tática", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Máscara de gás", "categoria": "0", "sub": "+10 Fortitude contra efeitos respiratórios. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Máscara de gás", "categoria": "0", "espaco": "1"}}},
        {"aba": "geral", "nome": "Mochila militar", "categoria": "I", "sub": "Não ocupa espaço e dá +2 de carga. · cat. I · esp. 0", "add": {"inventario": {"item": "Mochila militar", "categoria": "I", "espaco": "0"}}},
        {"aba": "geral", "nome": "Óculos de visão térmica", "categoria": "I", "sub": "Ignora penalidade de camuflagem. · cat. I · esp. 1", "add": {"inventario": {"item": "Óculos de visão térmica", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Pé de cabra", "categoria": "0", "sub": "+5 Força para arrombar. Serve de bastão. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Pé de cabra", "categoria": "0", "espaco": "1"}}},
        {"aba": "geral", "nome": "Pistola de dardos", "categoria": "I", "sub": "Sonífero em alcance curto, 2 dardos. · cat. I · esp. 1", "add": {"inventario": {"item": "Pistola de dardos", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Pistola sinalizadora", "categoria": "0", "sub": "Sinal luminoso; 2d6 de fogo. 2 cargas. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Pistola sinalizadora", "categoria": "0", "espaco": "1"}}},
        {"aba": "geral", "nome": "Soqueira", "categoria": "0", "sub": "+1 dano desarmado, letal. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Soqueira", "categoria": "0", "espaco": "1"}}},
        {"aba": "geral", "nome": "Spray de pimenta", "categoria": "I", "sub": "Adjacente: cego 1d4 rodadas. 2 usos. · cat. I · esp. 1", "add": {"inventario": {"item": "Spray de pimenta", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Taser", "categoria": "I", "sub": "1d6 elétrico e atordoado 1 rodada. 2 usos. · cat. I · esp. 1", "add": {"inventario": {"item": "Taser", "categoria": "I", "espaco": "1"}}},
        {"aba": "geral", "nome": "Traje hazmat", "categoria": "I", "sub": "+5 contra efeitos ambientais, RD químico 10. · cat. I · esp. 2", "add": {"inventario": {"item": "Traje hazmat", "categoria": "I", "espaco": "2"}}},
        {"aba": "paranormal", "nome": "Amarras de (Conhecimento)", "categoria": "II", "sub": "Prendem criaturas vulneráveis ao elemento. · cat. II · esp. 1", "add": {"inventario": {"item": "Amarras de (Conhecimento)", "categoria": "II", "espaco": "1"}}, "elemento": "Conhecimento"},
        {"aba": "paranormal", "nome": "Amarras de (Energia)", "categoria": "II", "sub": "Prendem criaturas vulneráveis ao elemento. · cat. II · esp. 1", "add": {"inventario": {"item": "Amarras de (Energia)", "categoria": "II", "espaco": "1"}}, "elemento": "Energia"},
        {"aba": "paranormal", "nome": "Amarras de (Morte)", "categoria": "II", "sub": "Prendem criaturas vulneráveis ao elemento. · cat. II · esp. 1", "add": {"inventario": {"item": "Amarras de (Morte)", "categoria": "II", "espaco": "1"}}, "elemento": "Morte"},
        {"aba": "paranormal", "nome": "Amarras de (Sangue)", "categoria": "II", "sub": "Prendem criaturas vulneráveis ao elemento. · cat. II · esp. 1", "add": {"inventario": {"item": "Amarras de (Sangue)", "categoria": "II", "espaco": "1"}}, "elemento": "Sangue"},
        {"aba": "paranormal", "nome": "Câmera de aura paranormal", "categoria": "II", "sub": "Ação padrão e 1 PE: foto revela auras. · cat. II · esp. 1", "add": {"inventario": {"item": "Câmera de aura paranormal", "categoria": "II", "espaco": "1"}}, "elemento": "Energia"},
        {"aba": "paranormal", "nome": "Componentes ritualísticos de (Conhecimento)", "categoria": "0", "sub": "Necessários para conjurar rituais do elemento. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Componentes ritualísticos de (Conhecimento)", "categoria": "0", "espaco": "1"}}, "elemento": "Conhecimento"},
        {"aba": "paranormal", "nome": "Componentes ritualísticos de (Energia)", "categoria": "0", "sub": "Necessários para conjurar rituais do elemento. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Componentes ritualísticos de (Energia)", "categoria": "0", "espaco": "1"}}, "elemento": "Energia"},
        {"aba": "paranormal", "nome": "Componentes ritualísticos de (Morte)", "categoria": "0", "sub": "Necessários para conjurar rituais do elemento. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Componentes ritualísticos de (Morte)", "categoria": "0", "espaco": "1"}}, "elemento": "Morte"},
        {"aba": "paranormal", "nome": "Componentes ritualísticos de (Sangue)", "categoria": "0", "sub": "Necessários para conjurar rituais do elemento. · cat. 0 · esp. 1", "add": {"inventario": {"item": "Componentes ritualísticos de (Sangue)", "categoria": "0", "espaco": "1"}}, "elemento": "Sangue"},
        {"aba": "paranormal", "nome": "Emissor de pulsos paranormais", "categoria": "II", "sub": "Atrai um elemento e afasta o oposto. 1 PE. · cat. II · esp. 1", "add": {"inventario": {"item": "Emissor de pulsos paranormais", "categoria": "II", "espaco": "1"}}},
        {"aba": "paranormal", "nome": "Escuta de ruídos paranormais", "categoria": "II", "sub": "Grava ruídos paranormais. 2 PE. · cat. II · esp. 1", "add": {"inventario": {"item": "Escuta de ruídos paranormais", "categoria": "II", "espaco": "1"}}},
        {"aba": "paranormal", "nome": "Medidor de estabilidade da membrana", "categoria": "II", "sub": "Avalia a Membrana (treinado em Ocultismo). · cat. II · esp. 1", "add": {"inventario": {"item": "Medidor de estabilidade da membrana", "categoria": "II", "espaco": "1"}}},
        {"aba": "paranormal", "nome": "Scanner de manifestação paranormal de (Conhecimento)", "categoria": "II", "sub": "1 PE por rodada: direção das manifestações. · cat. II · esp. 1", "add": {"inventario": {"item": "Scanner de manifestação paranormal de (Conhecimento)", "categoria": "II", "espaco": "1"}}, "elemento": "Conhecimento"},
        {"aba": "paranormal", "nome": "Scanner de manifestação paranormal de (Energia)", "categoria": "II", "sub": "1 PE por rodada: direção das manifestações. · cat. II · esp. 1", "add": {"inventario": {"item": "Scanner de manifestação paranormal de (Energia)", "categoria": "II", "espaco": "1"}}, "elemento": "Energia"},
        {"aba": "paranormal", "nome": "Scanner de manifestação paranormal de (Morte)", "categoria": "II", "sub": "1 PE por rodada: direção das manifestações. · cat. II · esp. 1", "add": {"inventario": {"item": "Scanner de manifestação paranormal de (Morte)", "categoria": "II", "espaco": "1"}}, "elemento": "Morte"},
        {"aba": "paranormal", "nome": "Scanner de manifestação paranormal de (Sangue)", "categoria": "II", "sub": "1 PE por rodada: direção das manifestações. · cat. II · esp. 1", "add": {"inventario": {"item": "Scanner de manifestação paranormal de (Sangue)", "categoria": "II", "espaco": "1"}}, "elemento": "Sangue"}
      ] },
      habs: { titulo:"Biblioteca de habilidades", unico:true,
        abas:[["Combatente","Combatente"],["Especialista","Especialista"],["Ocultista","Ocultista"],["Versatilidade","Versatilidade"]],
        entradas:[
          ...Object.entries(PODERES_CLASSE).flatMap(([classe, lista]) =>
            Object.entries({ ...lista, ...REPETIVEIS }).map(([nome, efeito]) => ({ aba:classe, nome, categoria:classe, sub:efeito, repetivel: nome in REPETIVEIS, add:{ habs:{ nome, efeito } } }))),
          ...Object.entries(TRILHAS).map(([trilha, t]) => ({ aba:"Versatilidade", nome:t[1][0], categoria:t[0], sub:`${t[0]} · ${trilha} — ${t[1][1]}`, add:{ habs:{ nome:t[1][0], efeito:t[1][1] } } }))
        ] },
      poderes: { titulo:"Poderes paranormais", unico:true,
        abas:[["","Todos"],["Geral", "Geral"],["Conhecimento", "Conhecimento"],["Energia", "Energia"],["Morte", "Morte"],["Sangue", "Sangue"]],
        entradas:[
        {"aba": "Geral", "nome": "Aprender Ritual", "sub": "Geral — Aprendes ou trocas um ritual de 1º círculo (2º a partir de NEX 45%, 3º a partir de 75%). Conta como poder do elemento do ritual.", "add": {"poderes": {"nome": "Aprender Ritual", "elemento": "Geral", "efeito": "Aprendes ou trocas um ritual de 1º círculo (2º a partir de NEX 45%, 3º a partir de 75%). Conta como poder do elemento do ritual."}}},
        {"aba": "Conhecimento", "nome": "Expansão de Conhecimento", "sub": "Conhecimento — Aprendes um poder de outra classe. Pré-requisito: Conhecimento 1. Afinidade: Um segundo poder de outra classe.", "add": {"poderes": {"nome": "Expansão de Conhecimento", "elemento": "Conhecimento", "efeito": "Aprendes um poder de outra classe. Pré-requisito: Conhecimento 1. Afinidade: Um segundo poder de outra classe."}}},
        {"aba": "Conhecimento", "nome": "Percepção Paranormal", "sub": "Conhecimento — Ao procurar pistas, repetes um dado abaixo de 10. Afinidade: Repetes até dois dados.", "add": {"poderes": {"nome": "Percepção Paranormal", "elemento": "Conhecimento", "efeito": "Ao procurar pistas, repetes um dado abaixo de 10. Afinidade: Repetes até dois dados."}}},
        {"aba": "Conhecimento", "nome": "Precognição", "sub": "Conhecimento — +2 em Defesa e resistências. Pré-requisito: Conhecimento 1. Afinidade: Imune a desprevenido.", "add": {"poderes": {"nome": "Precognição", "elemento": "Conhecimento", "efeito": "+2 em Defesa e resistências. Pré-requisito: Conhecimento 1. Afinidade: Imune a desprevenido."}}},
        {"aba": "Conhecimento", "nome": "Resistir a Conhecimento", "sub": "Conhecimento — RD 10 contra Conhecimento. Afinidade: RD 20.", "add": {"poderes": {"nome": "Resistir a Conhecimento", "elemento": "Conhecimento", "efeito": "RD 10 contra Conhecimento. Afinidade: RD 20."}}},
        {"aba": "Conhecimento", "nome": "Sensitivo", "sub": "Conhecimento — +5 em Diplomacia, Intimidação e Intuição. Afinidade: Em testes opostos, o oponente sofre −1 dado.", "add": {"poderes": {"nome": "Sensitivo", "elemento": "Conhecimento", "efeito": "+5 em Diplomacia, Intimidação e Intuição. Afinidade: Em testes opostos, o oponente sofre −1 dado."}}},
        {"aba": "Conhecimento", "nome": "Visão do Oculto", "sub": "Conhecimento — +5 Percepção e vês no escuro. Afinidade: Ignoras camuflagem.", "add": {"poderes": {"nome": "Visão do Oculto", "elemento": "Conhecimento", "efeito": "+5 Percepção e vês no escuro. Afinidade: Ignoras camuflagem."}}},
        {"aba": "Energia", "nome": "Afortunado", "sub": "Energia — 1x por rolagem repetes um 1 (exceto d20). Afinidade: Também 1x por teste um 1 no d20.", "add": {"poderes": {"nome": "Afortunado", "elemento": "Energia", "efeito": "1x por rolagem repetes um 1 (exceto d20). Afinidade: Também 1x por teste um 1 no d20."}}},
        {"aba": "Energia", "nome": "Campo Protetor", "sub": "Energia — Ao esquivar, 1 PE para +5 Defesa. Pré-requisito: Energia 1. Afinidade: +5 Reflexos; passar anula o dano em vez de reduzir.", "add": {"poderes": {"nome": "Campo Protetor", "elemento": "Energia", "efeito": "Ao esquivar, 1 PE para +5 Defesa. Pré-requisito: Energia 1. Afinidade: +5 Reflexos; passar anula o dano em vez de reduzir."}}},
        {"aba": "Energia", "nome": "Causalidade Fortuita", "sub": "Energia — DT para procurar pistas −5 até achares uma. Afinidade: O −5 aplica-se sempre.", "add": {"poderes": {"nome": "Causalidade Fortuita", "elemento": "Energia", "efeito": "DT para procurar pistas −5 até achares uma. Afinidade: O −5 aplica-se sempre."}}},
        {"aba": "Energia", "nome": "Golpe de Sorte", "sub": "Energia — +1 na margem de ameaça. Pré-requisito: Energia 1. Afinidade: +1 no multiplicador de crítico.", "add": {"poderes": {"nome": "Golpe de Sorte", "elemento": "Energia", "efeito": "+1 na margem de ameaça. Pré-requisito: Energia 1. Afinidade: +1 no multiplicador de crítico."}}},
        {"aba": "Energia", "nome": "Manipular Entropia", "sub": "Energia — 2 PE: outro ser repete um dado do teste. Pré-requisito: Energia 1. Afinidade: Repete todos os dados que escolheres.", "add": {"poderes": {"nome": "Manipular Entropia", "elemento": "Energia", "efeito": "2 PE: outro ser repete um dado do teste. Pré-requisito: Energia 1. Afinidade: Repete todos os dados que escolheres."}}},
        {"aba": "Energia", "nome": "Resistir a Energia", "sub": "Energia — RD 10 contra Energia. Afinidade: RD 20.", "add": {"poderes": {"nome": "Resistir a Energia", "elemento": "Energia", "efeito": "RD 10 contra Energia. Afinidade: RD 20."}}},
        {"aba": "Morte", "nome": "Encarar a Morte", "sub": "Morte — Em cenas de ação, limite de PE +1. Afinidade: Limite +3 no total.", "add": {"poderes": {"nome": "Encarar a Morte", "elemento": "Morte", "efeito": "Em cenas de ação, limite de PE +1. Afinidade: Limite +3 no total."}}},
        {"aba": "Morte", "nome": "Escapar da Morte", "sub": "Morte — 1x por cena ficas com 1 PV em vez de 0 (não em dano massivo). Pré-requisito: Morte 1. Afinidade: Evitas todo o dano; em massivo ficas com 1 PV.", "add": {"poderes": {"nome": "Escapar da Morte", "elemento": "Morte", "efeito": "1x por cena ficas com 1 PV em vez de 0 (não em dano massivo). Pré-requisito: Morte 1. Afinidade: Evitas todo o dano; em massivo ficas com 1 PV."}}},
        {"aba": "Morte", "nome": "Potencial Aprimorado", "sub": "Morte — +1 PE por nível de NEX. Afinidade: +2 PE por nível de NEX no total.", "add": {"poderes": {"nome": "Potencial Aprimorado", "elemento": "Morte", "efeito": "+1 PE por nível de NEX. Afinidade: +2 PE por nível de NEX no total."}}},
        {"aba": "Morte", "nome": "Potencial Reaproveitado", "sub": "Morte — 1x por rodada, ao passar resistência, 2 PE temporários. Afinidade: 3 PE temporários.", "add": {"poderes": {"nome": "Potencial Reaproveitado", "elemento": "Morte", "efeito": "1x por rodada, ao passar resistência, 2 PE temporários. Afinidade: 3 PE temporários."}}},
        {"aba": "Morte", "nome": "Resistir a Morte", "sub": "Morte — RD 10 contra Morte. Afinidade: RD 20.", "add": {"poderes": {"nome": "Resistir a Morte", "elemento": "Morte", "efeito": "RD 10 contra Morte. Afinidade: RD 20."}}},
        {"aba": "Morte", "nome": "Surto Temporal", "sub": "Morte — 1x por cena, 3 PE: uma ação padrão extra. Pré-requisito: Morte 2. Afinidade: 1x por turno.", "add": {"poderes": {"nome": "Surto Temporal", "elemento": "Morte", "efeito": "1x por cena, 3 PE: uma ação padrão extra. Pré-requisito: Morte 2. Afinidade: 1x por turno."}}},
        {"aba": "Sangue", "nome": "Anatomia Insana", "sub": "Sangue — 50% de ignorar dano extra de crítico ou furtivo. Pré-requisito: Sangue 2. Afinidade: Imune a críticos e furtivos.", "add": {"poderes": {"nome": "Anatomia Insana", "elemento": "Sangue", "efeito": "50% de ignorar dano extra de crítico ou furtivo. Pré-requisito: Sangue 2. Afinidade: Imune a críticos e furtivos."}}},
        {"aba": "Sangue", "nome": "Arma de Sangue", "sub": "Sangue — Movimento e 2 PE: arma leve de 1d6 de Sangue; 1 PE para ataque extra. Afinidade: Permanente, 1d10.", "add": {"poderes": {"nome": "Arma de Sangue", "elemento": "Sangue", "efeito": "Movimento e 2 PE: arma leve de 1d6 de Sangue; 1 PE para ataque extra. Afinidade: Permanente, 1d10."}}},
        {"aba": "Sangue", "nome": "Resistir a Sangue", "sub": "Sangue — RD 10 contra Sangue. Afinidade: RD 20.", "add": {"poderes": {"nome": "Resistir a Sangue", "elemento": "Sangue", "efeito": "RD 10 contra Sangue. Afinidade: RD 20."}}},
        {"aba": "Sangue", "nome": "Sangue Fervente", "sub": "Sangue — Machucado: +1 em Agilidade ou Força. Pré-requisito: Sangue 2. Afinidade: +2.", "add": {"poderes": {"nome": "Sangue Fervente", "elemento": "Sangue", "efeito": "Machucado: +1 em Agilidade ou Força. Pré-requisito: Sangue 2. Afinidade: +2."}}},
        {"aba": "Sangue", "nome": "Sangue Vivo", "sub": "Sangue — Ao ficar machucado, cura acelerada 2 (até metade dos PV). Pré-requisito: Sangue 1. Afinidade: Cura acelerada 5.", "add": {"poderes": {"nome": "Sangue Vivo", "elemento": "Sangue", "efeito": "Ao ficar machucado, cura acelerada 2 (até metade dos PV). Pré-requisito: Sangue 1. Afinidade: Cura acelerada 5."}}},
        {"aba": "Sangue", "nome": "Sangue de Ferro", "sub": "Sangue — +2 PV por nível de NEX. Afinidade: +5 Fortitude, imune a venenos e doenças.", "add": {"poderes": {"nome": "Sangue de Ferro", "elemento": "Sangue", "efeito": "+2 PV por nível de NEX. Afinidade: +5 Fortitude, imune a venenos e doenças."}}}
      ] },
      rituais: { titulo:"Biblioteca de rituais", unico:true,
        abas:[["","Todos"],["1","1º"],["2","2º"],["3","3º"],["4","4º"]],
        filtro:["Todos os elementos",["Conhecimento", "Energia", "Morte", "Sangue", "Medo"],""],
        entradas:[
        {"aba": "1", "nome": "Amaldiçoar Arma (Conhecimento)", "categoria": "Conhecimento", "sub": "Conhecimento · 1º círculo · 1 PE — Arma corpo a corpo ou munição +1d6 de Conhecimento. D(+2) +2d6. V(+5) +4d6.", "add": {"rituais": {"nome": "Amaldiçoar Arma (Conhecimento)", "elemento": "Conhecimento", "circulo": "1", "custo": "1", "efeito": "Arma corpo a corpo ou munição +1d6 de Conhecimento. D(+2) +2d6. V(+5) +4d6."}}},
        {"aba": "1", "nome": "Compreensão Paranormal", "categoria": "Conhecimento", "sub": "Conhecimento · 1º círculo · 1 PE — Toque: entendes línguas humanas escritas ou faladas. D(+2) vários alvos. V(+5) falas qualquer idioma.", "add": {"rituais": {"nome": "Compreensão Paranormal", "elemento": "Conhecimento", "circulo": "1", "custo": "1", "efeito": "Toque: entendes línguas humanas escritas ou faladas. D(+2) vários alvos. V(+5) falas qualquer idioma."}}},
        {"aba": "1", "nome": "Enfeitiçar", "categoria": "Conhecimento", "sub": "Conhecimento · 1º círculo · 1 PE — Alvo fica prestativo, +10 Diplomacia (Vontade anula). D(+2) sugeres uma ação. V(+5) todos no alcance.", "add": {"rituais": {"nome": "Enfeitiçar", "elemento": "Conhecimento", "circulo": "1", "custo": "1", "efeito": "Alvo fica prestativo, +10 Diplomacia (Vontade anula). D(+2) sugeres uma ação. V(+5) todos no alcance."}}},
        {"aba": "1", "nome": "Ouvir os Sussurros", "categoria": "Conhecimento", "sub": "Conhecimento · 1º círculo · 1 PE — Pergunta de sim/não sobre o que vais fazer (1 em 1d6 falha). D(+2) até um dia no futuro. V(+5) uma pergunta por rodada.", "add": {"rituais": {"nome": "Ouvir os Sussurros", "elemento": "Conhecimento", "circulo": "1", "custo": "1", "efeito": "Pergunta de sim/não sobre o que vais fazer (1 em 1d6 falha). D(+2) até um dia no futuro. V(+5) uma pergunta por rodada."}}},
        {"aba": "1", "nome": "Perturbação", "categoria": "Conhecimento", "sub": "Conhecimento · 1º círculo · 1 PE — Ordem curta durante 1 rodada: fuja, largue, pare, sente-se ou venha (Vontade anula). D(+2) 1 ser e \"sofra\" 3d8. V(+5) até 5 seres ou \"ataque\".", "add": {"rituais": {"nome": "Perturbação", "elemento": "Conhecimento", "circulo": "1", "custo": "1", "efeito": "Ordem curta durante 1 rodada: fuja, largue, pare, sente-se ou venha (Vontade anula). D(+2) 1 ser e \"sofra\" 3d8. V(+5) até 5 seres ou \"ataque\"."}}},
        {"aba": "1", "nome": "Tecer Ilusão", "categoria": "Conhecimento", "sub": "Conhecimento · 1º círculo · 1 PE — Ilusão visual ou sonora, 4 cubos de 1,5m. D(+2) maior, combinada e sustentada. V(+5) perigo mortal, 6d6.", "add": {"rituais": {"nome": "Tecer Ilusão", "elemento": "Conhecimento", "circulo": "1", "custo": "1", "efeito": "Ilusão visual ou sonora, 4 cubos de 1,5m. D(+2) maior, combinada e sustentada. V(+5) perigo mortal, 6d6."}}},
        {"aba": "1", "nome": "Terceiro Olho", "categoria": "Conhecimento", "sub": "Conhecimento · 1º círculo · 1 PE — Vês auras paranormais em alcance longo. D(+2) dura 1 dia. V(+5) vês o invisível.", "add": {"rituais": {"nome": "Terceiro Olho", "elemento": "Conhecimento", "circulo": "1", "custo": "1", "efeito": "Vês auras paranormais em alcance longo. D(+2) dura 1 dia. V(+5) vês o invisível."}}},
        {"aba": "1", "nome": "Amaldiçoar Arma (Energia)", "categoria": "Energia", "sub": "Energia · 1º círculo · 1 PE — Arma corpo a corpo ou munição +1d6 de Energia. D(+2) +2d6. V(+5) +4d6.", "add": {"rituais": {"nome": "Amaldiçoar Arma (Energia)", "elemento": "Energia", "circulo": "1", "custo": "1", "efeito": "Arma corpo a corpo ou munição +1d6 de Energia. D(+2) +2d6. V(+5) +4d6."}}},
        {"aba": "1", "nome": "Amaldiçoar Tecnologia", "categoria": "Energia", "sub": "Energia · 1º círculo · 1 PE — Acessório ou arma de fogo ganha 1 modificação. D(+2) duas. V(+5) três.", "add": {"rituais": {"nome": "Amaldiçoar Tecnologia", "elemento": "Energia", "circulo": "1", "custo": "1", "efeito": "Acessório ou arma de fogo ganha 1 modificação. D(+2) duas. V(+5) três."}}},
        {"aba": "1", "nome": "Coincidência Forçada", "categoria": "Energia", "sub": "Energia · 1º círculo · 1 PE — 1 ser ganha +2 em perícias. D(+2) aliados. V(+5) aliados e +5.", "add": {"rituais": {"nome": "Coincidência Forçada", "elemento": "Energia", "circulo": "1", "custo": "1", "efeito": "1 ser ganha +2 em perícias. D(+2) aliados. V(+5) aliados e +5."}}},
        {"aba": "1", "nome": "Eletrocussão", "categoria": "Energia", "sub": "Energia · 1º círculo · 1 PE — 3d6 elétrico e vulnerável (Fortitude parcial); dobro em eletrónicos. D(+2) linha de 30m, 6d6. V(+5) vários alvos, 8d6.", "add": {"rituais": {"nome": "Eletrocussão", "elemento": "Energia", "circulo": "1", "custo": "1", "efeito": "3d6 elétrico e vulnerável (Fortitude parcial); dobro em eletrónicos. D(+2) linha de 30m, 6d6. V(+5) vários alvos, 8d6."}}},
        {"aba": "1", "nome": "Embaralhar", "categoria": "Energia", "sub": "Energia · 1º círculo · 1 PE — 3 cópias: Defesa +6 (−2 por cópia perdida). D(+2) 5 cópias, +10. V(+5) 8 cópias, +16.", "add": {"rituais": {"nome": "Embaralhar", "elemento": "Energia", "circulo": "1", "custo": "1", "efeito": "3 cópias: Defesa +6 (−2 por cópia perdida). D(+2) 5 cópias, +10. V(+5) 8 cópias, +16."}}},
        {"aba": "1", "nome": "Luz", "categoria": "Energia", "sub": "Energia · 1º círculo · 1 PE — Objeto ilumina 9m de raio. D(+2) 4 esferas móveis. V(+5) luz solar, ofusca inimigos.", "add": {"rituais": {"nome": "Luz", "elemento": "Energia", "circulo": "1", "custo": "1", "efeito": "Objeto ilumina 9m de raio. D(+2) 4 esferas móveis. V(+5) luz solar, ofusca inimigos."}}},
        {"aba": "1", "nome": "Polarização Caótica", "categoria": "Energia", "sub": "Energia · 1º círculo · 1 PE — Atrai ou repele metal (repelir: RD 5 físico). D(+2) arremessa objetos. V(+5) levita ser ou objeto.", "add": {"rituais": {"nome": "Polarização Caótica", "elemento": "Energia", "circulo": "1", "custo": "1", "efeito": "Atrai ou repele metal (repelir: RD 5 físico). D(+2) arremessa objetos. V(+5) levita ser ou objeto."}}},
        {"aba": "1", "nome": "Cinerária", "categoria": "Medo", "sub": "Medo · 1º círculo · 1 PE — Névoa de 6m: DT dos rituais +5. D(+2) custam −2 PE. V(+5) dano maximizado.", "add": {"rituais": {"nome": "Cinerária", "elemento": "Medo", "circulo": "1", "custo": "1", "efeito": "Névoa de 6m: DT dos rituais +5. D(+2) custam −2 PE. V(+5) dano maximizado."}}},
        {"aba": "1", "nome": "Amaldiçoar Arma (Morte)", "categoria": "Morte", "sub": "Morte · 1º círculo · 1 PE — Arma corpo a corpo ou munição +1d6 de Morte. D(+2) +2d6. V(+5) +4d6.", "add": {"rituais": {"nome": "Amaldiçoar Arma (Morte)", "elemento": "Morte", "circulo": "1", "custo": "1", "efeito": "Arma corpo a corpo ou munição +1d6 de Morte. D(+2) +2d6. V(+5) +4d6."}}},
        {"aba": "1", "nome": "Cicatrização", "categoria": "Morte", "sub": "Morte · 1º círculo · 1 PE — Cura 3d8+3 PV; o alvo envelhece 1 ano. D(+2) 5d8+5. V(+9) vários seres, 7d8+7.", "add": {"rituais": {"nome": "Cicatrização", "elemento": "Morte", "circulo": "1", "custo": "1", "efeito": "Cura 3d8+3 PV; o alvo envelhece 1 ano. D(+2) 5d8+5. V(+9) vários seres, 7d8+7."}}},
        {"aba": "1", "nome": "Consumir Manancial", "categoria": "Morte", "sub": "Morte · 1º círculo · 1 PE — Ganhas 3d6 PV temporários. D(+2) 6d6. V(+5) drena todos num raio de 6m.", "add": {"rituais": {"nome": "Consumir Manancial", "elemento": "Morte", "circulo": "1", "custo": "1", "efeito": "Ganhas 3d6 PV temporários. D(+2) 6d6. V(+5) drena todos num raio de 6m."}}},
        {"aba": "1", "nome": "Decadência", "categoria": "Morte", "sub": "Morte · 1º círculo · 1 PE — Toque: 2d8+2 de Morte (Fortitude metade). D(+2) 3d8+3 junto com ataque. V(+5) raio 6m, 8d8+8.", "add": {"rituais": {"nome": "Decadência", "elemento": "Morte", "circulo": "1", "custo": "1", "efeito": "Toque: 2d8+2 de Morte (Fortitude metade). D(+2) 3d8+3 junto com ataque. V(+5) raio 6m, 8d8+8."}}},
        {"aba": "1", "nome": "Definhar", "categoria": "Morte", "sub": "Morte · 1º círculo · 1 PE — Alvo fatigado (passa: vulnerável). D(+2) exausto. V(+5) até 5 seres.", "add": {"rituais": {"nome": "Definhar", "elemento": "Morte", "circulo": "1", "custo": "1", "efeito": "Alvo fatigado (passa: vulnerável). D(+2) exausto. V(+5) até 5 seres."}}},
        {"aba": "1", "nome": "Espirais da Perdição", "categoria": "Morte", "sub": "Morte · 1º círculo · 1 PE — Alvo −1 dado em ataques. D(+2) −2 dados. V(+8) seres escolhidos.", "add": {"rituais": {"nome": "Espirais da Perdição", "elemento": "Morte", "circulo": "1", "custo": "1", "efeito": "Alvo −1 dado em ataques. D(+2) −2 dados. V(+8) seres escolhidos."}}},
        {"aba": "1", "nome": "Nuvem de Cinzas", "categoria": "Morte", "sub": "Morte · 1º círculo · 1 PE — Nuvem de 6m dá camuflagem. D(+2) seres escolhidos veem através. V(+5) abranda e −2 em ataques.", "add": {"rituais": {"nome": "Nuvem de Cinzas", "elemento": "Morte", "circulo": "1", "custo": "1", "efeito": "Nuvem de 6m dá camuflagem. D(+2) seres escolhidos veem através. V(+5) abranda e −2 em ataques."}}},
        {"aba": "1", "nome": "Amaldiçoar Arma (Sangue)", "categoria": "Sangue", "sub": "Sangue · 1º círculo · 1 PE — Arma corpo a corpo ou munição +1d6 de Sangue. D(+2) +2d6. V(+5) +4d6.", "add": {"rituais": {"nome": "Amaldiçoar Arma (Sangue)", "elemento": "Sangue", "circulo": "1", "custo": "1", "efeito": "Arma corpo a corpo ou munição +1d6 de Sangue. D(+2) +2d6. V(+5) +4d6."}}},
        {"aba": "1", "nome": "Arma Atroz", "categoria": "Sangue", "sub": "Sangue · 1º círculo · 1 PE — Arma corpo a corpo +2 ataque e +1 margem (sustentado). D(+2) +5 ataque. V(+5) +5, +2 margem e multiplicador.", "add": {"rituais": {"nome": "Arma Atroz", "elemento": "Sangue", "circulo": "1", "custo": "1", "efeito": "Arma corpo a corpo +2 ataque e +1 margem (sustentado). D(+2) +5 ataque. V(+5) +5, +2 margem e multiplicador."}}},
        {"aba": "1", "nome": "Armadura de Sangue", "categoria": "Sangue", "sub": "Sangue · 1º círculo · 1 PE — Defesa +5 (não soma com equipamento). D(+5) +10 e RD 5. V(+9) +15 e RD 10.", "add": {"rituais": {"nome": "Armadura de Sangue", "elemento": "Sangue", "circulo": "1", "custo": "1", "efeito": "Defesa +5 (não soma com equipamento). D(+5) +10 e RD 5. V(+9) +15 e RD 10."}}},
        {"aba": "1", "nome": "Corpo Adaptado", "categoria": "Sangue", "sub": "Sangue · 1º círculo · 1 PE — Imune a calor e frio, respira na água. D(+2) 1 dia. V(+5) vários alvos.", "add": {"rituais": {"nome": "Corpo Adaptado", "elemento": "Sangue", "circulo": "1", "custo": "1", "efeito": "Imune a calor e frio, respira na água. D(+2) 1 dia. V(+5) vários alvos."}}},
        {"aba": "1", "nome": "Distorcer Aparência", "categoria": "Sangue", "sub": "Sangue · 1º círculo · 1 PE — Mudas de aparência, +10 Enganação para disfarce. D(+2) outro ser. V(+5) seres escolhidos.", "add": {"rituais": {"nome": "Distorcer Aparência", "elemento": "Sangue", "circulo": "1", "custo": "1", "efeito": "Mudas de aparência, +10 Enganação para disfarce. D(+2) outro ser. V(+5) seres escolhidos."}}},
        {"aba": "1", "nome": "Fortalecimento Sensorial", "categoria": "Sangue", "sub": "Sangue · 1º círculo · 1 PE — +1 dado em Investigação, Luta, Percepção e Pontaria. D(+2) inimigos −1 dado para te atacar. V(+5) imune a surpresa, +10 Defesa e Reflexos.", "add": {"rituais": {"nome": "Fortalecimento Sensorial", "elemento": "Sangue", "circulo": "1", "custo": "1", "efeito": "+1 dado em Investigação, Luta, Percepção e Pontaria. D(+2) inimigos −1 dado para te atacar. V(+5) imune a surpresa, +10 Defesa e Reflexos."}}},
        {"aba": "1", "nome": "Ódio Incontrolável", "categoria": "Sangue", "sub": "Sangue · 1º círculo · 1 PE — +2 ataque e dano corpo a corpo, RD 5; sem calma nem rituais. D(+2) ataque extra. V(+5) +5 e metade do dano físico.", "add": {"rituais": {"nome": "Ódio Incontrolável", "elemento": "Sangue", "circulo": "1", "custo": "1", "efeito": "+2 ataque e dano corpo a corpo, RD 5; sem calma nem rituais. D(+2) ataque extra. V(+5) +5 e metade do dano físico."}}},
        {"aba": "2", "nome": "Aprimorar Mente", "categoria": "Conhecimento", "sub": "Conhecimento · 2º círculo · 3 PE — +1 em Intelecto ou Presença. D(+3) +2. V(+7) +3.", "add": {"rituais": {"nome": "Aprimorar Mente", "elemento": "Conhecimento", "circulo": "2", "custo": "3", "efeito": "+1 em Intelecto ou Presença. D(+3) +2. V(+7) +3."}}},
        {"aba": "2", "nome": "Detecção de Ameaças", "categoria": "Conhecimento", "sub": "Conhecimento · 2º círculo · 3 PE — Pressentes perigos em 18m; Percepção DT 20 localiza. D(+3) não ficas desprevenido. V(+5) dura 1 dia.", "add": {"rituais": {"nome": "Detecção de Ameaças", "elemento": "Conhecimento", "circulo": "2", "custo": "3", "efeito": "Pressentes perigos em 18m; Percepção DT 20 localiza. D(+3) não ficas desprevenido. V(+5) dura 1 dia."}}},
        {"aba": "2", "nome": "Esconder dos Olhos", "categoria": "Conhecimento", "sub": "Conhecimento · 2º círculo · 3 PE — Invisível 1 rodada, +15 Furtividade; acaba ao atacar. D(+3) esfera para aliados. V(+7) 1 ser, sustentado, não acaba ao atacar.", "add": {"rituais": {"nome": "Esconder dos Olhos", "elemento": "Conhecimento", "circulo": "2", "custo": "3", "efeito": "Invisível 1 rodada, +15 Furtividade; acaba ao atacar. D(+3) esfera para aliados. V(+7) 1 ser, sustentado, não acaba ao atacar."}}},
        {"aba": "2", "nome": "Invadir Mente", "categoria": "Conhecimento", "sub": "Conhecimento · 2º círculo · 3 PE — Rajada mental 6d6 (Vontade parcial) ou ligação telepática de 1 dia. D(+3) 10d6 ou ver pelo alvo. V(+7) vários alvos ou 5 pessoas.", "add": {"rituais": {"nome": "Invadir Mente", "elemento": "Conhecimento", "circulo": "2", "custo": "3", "efeito": "Rajada mental 6d6 (Vontade parcial) ou ligação telepática de 1 dia. D(+3) 10d6 ou ver pelo alvo. V(+7) vários alvos ou 5 pessoas."}}},
        {"aba": "2", "nome": "Localização", "categoria": "Conhecimento", "sub": "Conhecimento · 2º círculo · 3 PE — Indica direção de pessoa ou objeto em 90m. D(+3) caminho para entrar ou sair. V(+7) raio de 1 km.", "add": {"rituais": {"nome": "Localização", "elemento": "Conhecimento", "circulo": "2", "custo": "3", "efeito": "Indica direção de pessoa ou objeto em 90m. D(+3) caminho para entrar ou sair. V(+7) raio de 1 km."}}},
        {"aba": "2", "nome": "Chamas do Caos", "categoria": "Energia", "sub": "Energia · 2º círculo · 3 PE — Controla fogo: chamejar arma +1d6, esquentar, extinguir ou modelar (3d6). D(+3) labaredas 4d6. V(+7) 8d6.", "add": {"rituais": {"nome": "Chamas do Caos", "elemento": "Energia", "circulo": "2", "custo": "3", "efeito": "Controla fogo: chamejar arma +1d6, esquentar, extinguir ou modelar (3d6). D(+3) labaredas 4d6. V(+7) 8d6."}}},
        {"aba": "2", "nome": "Contenção Fantasmagórica", "categoria": "Energia", "sub": "Energia · 2º círculo · 3 PE — 3 laços agarram o alvo (Reflexos anula). D(+3) 6 laços. V(+5) laços destruídos causam 2d6+2.", "add": {"rituais": {"nome": "Contenção Fantasmagórica", "elemento": "Energia", "circulo": "2", "custo": "3", "efeito": "3 laços agarram o alvo (Reflexos anula). D(+3) 6 laços. V(+5) laços destruídos causam 2d6+2."}}},
        {"aba": "2", "nome": "Dissonância Acústica", "categoria": "Energia", "sub": "Energia · 2º círculo · 3 PE — Raio 6m: surdez e sem rituais. D(+1) silêncio num objeto. V(+3) som não sai da área.", "add": {"rituais": {"nome": "Dissonância Acústica", "elemento": "Energia", "circulo": "2", "custo": "3", "efeito": "Raio 6m: surdez e sem rituais. D(+1) silêncio num objeto. V(+3) som não sai da área."}}},
        {"aba": "2", "nome": "Sopro do Caos", "categoria": "Energia", "sub": "Energia · 2º círculo · 3 PE — Controla o ar: ascender, sopro ou vento. D(+3) alvos Grandes. V(+9) Enormes.", "add": {"rituais": {"nome": "Sopro do Caos", "elemento": "Energia", "circulo": "2", "custo": "3", "efeito": "Controla o ar: ascender, sopro ou vento. D(+3) alvos Grandes. V(+9) Enormes."}}},
        {"aba": "2", "nome": "Tela de Ruído", "categoria": "Energia", "sub": "Energia · 2º círculo · 3 PE — 30 PV temporários contra dano físico, ou reação RD 15. D(+3) 60 ou RD 30. V(+7) esfera impenetrável.", "add": {"rituais": {"nome": "Tela de Ruído", "elemento": "Energia", "circulo": "2", "custo": "3", "efeito": "30 PV temporários contra dano físico, ou reação RD 15. D(+3) 60 ou RD 30. V(+7) esfera impenetrável."}}},
        {"aba": "2", "nome": "Proteção contra Rituais", "categoria": "Medo", "sub": "Medo · 2º círculo · 3 PE — RD paranormal 5 e +5 em resistências. D(+3) até 5 seres. V(+6) RD 10 e +10.", "add": {"rituais": {"nome": "Proteção contra Rituais", "elemento": "Medo", "circulo": "2", "custo": "3", "efeito": "RD paranormal 5 e +5 em resistências. D(+3) até 5 seres. V(+6) RD 10 e +10."}}},
        {"aba": "2", "nome": "Rejeitar Névoa", "categoria": "Medo", "sub": "Medo · 2º círculo · 3 PE — Raio 6m: rituais custam +2 PE por círculo e demoram mais. D(+2) DT −5. V(+5) dano mínimo.", "add": {"rituais": {"nome": "Rejeitar Névoa", "elemento": "Medo", "circulo": "2", "custo": "3", "efeito": "Raio 6m: rituais custam +2 PE por círculo e demoram mais. D(+2) DT −5. V(+5) dano mínimo."}}},
        {"aba": "2", "nome": "Desacelerar Impacto", "categoria": "Morte", "sub": "Morte · 2º círculo · 3 PE — Reação: queda lenta; projéteis causam metade. V(+3) até 100 espaços.", "add": {"rituais": {"nome": "Desacelerar Impacto", "elemento": "Morte", "circulo": "2", "custo": "3", "efeito": "Reação: queda lenta; projéteis causam metade. V(+3) até 100 espaços."}}},
        {"aba": "2", "nome": "Eco Espiral", "categoria": "Morte", "sub": "Morte · 2º círculo · 3 PE — Concentras 1 turno; o alvo repete o dano sofrido (Fortitude metade). D(+3) até 5 seres. V(+7) até 3 rodadas.", "add": {"rituais": {"nome": "Eco Espiral", "elemento": "Morte", "circulo": "2", "custo": "3", "efeito": "Concentras 1 turno; o alvo repete o dano sofrido (Fortitude metade). D(+3) até 5 seres. V(+7) até 3 rodadas."}}},
        {"aba": "2", "nome": "Miasma Entrópico", "categoria": "Morte", "sub": "Morte · 2º círculo · 3 PE — Raio 6m: 4d8 químico e enjoado. D(+3) 6d8 de Morte. V(+7) dura 3 rodadas.", "add": {"rituais": {"nome": "Miasma Entrópico", "elemento": "Morte", "circulo": "2", "custo": "3", "efeito": "Raio 6m: 4d8 químico e enjoado. D(+3) 6d8 de Morte. V(+7) dura 3 rodadas."}}},
        {"aba": "2", "nome": "Paradoxo", "categoria": "Morte", "sub": "Morte · 2º círculo · 3 PE — Raio 6m: 6d6 de Morte (Fortitude metade). D(+3) esfera móvel 4d6. V(+7) 13d6, pode matar.", "add": {"rituais": {"nome": "Paradoxo", "elemento": "Morte", "circulo": "2", "custo": "3", "efeito": "Raio 6m: 6d6 de Morte (Fortitude metade). D(+3) esfera móvel 4d6. V(+7) 13d6, pode matar."}}},
        {"aba": "2", "nome": "Velocidade Mortal", "categoria": "Morte", "sub": "Morte · 2º círculo · 3 PE — +1 ação de movimento (sustentado). D(+3) +1 ação padrão. V(+7) vários alvos.", "add": {"rituais": {"nome": "Velocidade Mortal", "elemento": "Morte", "circulo": "2", "custo": "3", "efeito": "+1 ação de movimento (sustentado). D(+3) +1 ação padrão. V(+7) vários alvos."}}},
        {"aba": "2", "nome": "Aprimorar Físico", "categoria": "Sangue", "sub": "Sangue · 2º círculo · 3 PE — +1 em Agilidade ou Força. D(+3) +2. V(+7) +3.", "add": {"rituais": {"nome": "Aprimorar Físico", "elemento": "Sangue", "circulo": "2", "custo": "3", "efeito": "+1 em Agilidade ou Força. D(+3) +2. V(+7) +3."}}},
        {"aba": "2", "nome": "Descarnar", "categoria": "Sangue", "sub": "Sangue · 2º círculo · 3 PE — 6d8 corte e Sangue e hemorragia (Fortitude parcial). D(+3) 10d8 e 4d8. V(+7) teus ataques +4d8.", "add": {"rituais": {"nome": "Descarnar", "elemento": "Sangue", "circulo": "2", "custo": "3", "efeito": "6d8 corte e Sangue e hemorragia (Fortitude parcial). D(+3) 10d8 e 4d8. V(+7) teus ataques +4d8."}}},
        {"aba": "2", "nome": "Flagelo de Sangue", "categoria": "Sangue", "sub": "Sangue · 2º círculo · 3 PE — Marca uma ordem; desobedecer: 10d6. D(+3) qualquer ser. V(+7) 1 dia.", "add": {"rituais": {"nome": "Flagelo de Sangue", "elemento": "Sangue", "circulo": "2", "custo": "3", "efeito": "Marca uma ordem; desobedecer: 10d6. D(+3) qualquer ser. V(+7) 1 dia."}}},
        {"aba": "2", "nome": "Hemofagia", "categoria": "Sangue", "sub": "Sangue · 2º círculo · 3 PE — 6d6 de Sangue, curas metade. D(+3) junto com ataque. V(+7) repetes a cada rodada, 4d6.", "add": {"rituais": {"nome": "Hemofagia", "elemento": "Sangue", "circulo": "2", "custo": "3", "efeito": "6d6 de Sangue, curas metade. D(+3) junto com ataque. V(+7) repetes a cada rodada, 4d6."}}},
        {"aba": "2", "nome": "Transfusão Vital", "categoria": "Sangue", "sub": "Sangue · 2º círculo · 3 PE — Dás até 30 PV teus a outro ser. D(+3) até 50. V(+7) até 100.", "add": {"rituais": {"nome": "Transfusão Vital", "elemento": "Sangue", "circulo": "2", "custo": "3", "efeito": "Dás até 30 PV teus a outro ser. D(+3) até 50. V(+7) até 100."}}},
        {"aba": "3", "nome": "Alterar Memória", "categoria": "Conhecimento", "sub": "Conhecimento · 3º círculo · 6 PE — Altera ou apaga a última hora (Vontade anula). V(+4) 24 horas.", "add": {"rituais": {"nome": "Alterar Memória", "elemento": "Conhecimento", "circulo": "3", "custo": "6", "efeito": "Altera ou apaga a última hora (Vontade anula). V(+4) 24 horas."}}},
        {"aba": "3", "nome": "Contato Paranormal", "categoria": "Conhecimento", "sub": "Conhecimento · 3º círculo · 6 PE — Seis d6 para somar a testes; cada 6 tira 2 SAN. D(+4) d8, tira 3. V(+9) d12, tira 5.", "add": {"rituais": {"nome": "Contato Paranormal", "elemento": "Conhecimento", "circulo": "3", "custo": "6", "efeito": "Seis d6 para somar a testes; cada 6 tira 2 SAN. D(+4) d8, tira 3. V(+9) d12, tira 5."}}},
        {"aba": "3", "nome": "Mergulho Mental", "categoria": "Conhecimento", "sub": "Conhecimento · 3º círculo · 6 PE — Lês pensamentos: alvo responde sim/não sem mentir. V(+4) à distância.", "add": {"rituais": {"nome": "Mergulho Mental", "elemento": "Conhecimento", "circulo": "3", "custo": "6", "efeito": "Lês pensamentos: alvo responde sim/não sem mentir. V(+4) à distância."}}},
        {"aba": "3", "nome": "Vidência", "categoria": "Conhecimento", "sub": "Conhecimento · 3º círculo · 6 PE — Vês e ouves um ser à distância, 5 rodadas (Vontade anula).", "add": {"rituais": {"nome": "Vidência", "elemento": "Conhecimento", "circulo": "3", "custo": "6", "efeito": "Vês e ouves um ser à distância, 5 rodadas (Vontade anula)."}}},
        {"aba": "3", "nome": "Convocação Instantânea", "categoria": "Energia", "sub": "Energia · 3º círculo · 6 PE — Traz um objeto marcado (até 2 espaços). D(+4) até 10. V(+9) recipiente escondido.", "add": {"rituais": {"nome": "Convocação Instantânea", "elemento": "Energia", "circulo": "3", "custo": "6", "efeito": "Traz um objeto marcado (até 2 espaços). D(+4) até 10. V(+9) recipiente escondido."}}},
        {"aba": "3", "nome": "Salto Fantasma", "categoria": "Energia", "sub": "Energia · 3º círculo · 6 PE — Teletransporte em alcance médio. D(+2) reação, +10 Defesa. V(+4) longo, mais 2 seres.", "add": {"rituais": {"nome": "Salto Fantasma", "elemento": "Energia", "circulo": "3", "custo": "6", "efeito": "Teletransporte em alcance médio. D(+2) reação, +10 Defesa. V(+4) longo, mais 2 seres."}}},
        {"aba": "3", "nome": "Transfigurar Terra", "categoria": "Energia", "sub": "Energia · 3º círculo · 6 PE — 9 cubos: amolecer (10d6), modelar ou solidificar. D(+3) 15 cubos. V(+7) também metais.", "add": {"rituais": {"nome": "Transfigurar Terra", "elemento": "Energia", "circulo": "3", "custo": "6", "efeito": "9 cubos: amolecer (10d6), modelar ou solidificar. D(+3) 15 cubos. V(+7) também metais."}}},
        {"aba": "3", "nome": "Transfigurar Água", "categoria": "Energia", "sub": "Energia · 3º círculo · 6 PE — Raio 30m: congelar, derreter, enchente, evaporar (5d8) ou partir. V(+5) evaporar 10d8.", "add": {"rituais": {"nome": "Transfigurar Água", "elemento": "Energia", "circulo": "3", "custo": "6", "efeito": "Raio 30m: congelar, derreter, enchente, evaporar (5d8) ou partir. V(+5) evaporar 10d8."}}},
        {"aba": "3", "nome": "Dissipar Ritual", "categoria": "Medo", "sub": "Medo · 3º círculo · 6 PE — Teste de Ocultismo anula rituais ativos num alvo ou área.", "add": {"rituais": {"nome": "Dissipar Ritual", "elemento": "Medo", "circulo": "3", "custo": "6", "efeito": "Teste de Ocultismo anula rituais ativos num alvo ou área."}}},
        {"aba": "3", "nome": "Poeira da Podridão", "categoria": "Morte", "sub": "Morte · 3º círculo · 6 PE — Raio 6m: 4d8 de Morte por turno, impede cura (sustentado). V(+4) 4d8+16.", "add": {"rituais": {"nome": "Poeira da Podridão", "elemento": "Morte", "circulo": "3", "custo": "6", "efeito": "Raio 6m: 4d8 de Morte por turno, impede cura (sustentado). V(+4) 4d8+16."}}},
        {"aba": "3", "nome": "Tentáculos de Lodo", "categoria": "Morte", "sub": "Morte · 3º círculo · 6 PE — Raio 6m: agarram e esmagam 4d6. V(+5) raio 9m, 6d6.", "add": {"rituais": {"nome": "Tentáculos de Lodo", "elemento": "Morte", "circulo": "3", "custo": "6", "efeito": "Raio 6m: agarram e esmagam 4d6. V(+5) raio 9m, 6d6."}}},
        {"aba": "3", "nome": "Zerar Entropia", "categoria": "Morte", "sub": "Morte · 3º círculo · 6 PE — Pessoa paralisada (passa: lenta). D(+4) qualquer ser. V(+11) seres escolhidos.", "add": {"rituais": {"nome": "Zerar Entropia", "elemento": "Morte", "circulo": "3", "custo": "6", "efeito": "Pessoa paralisada (passa: lenta). D(+4) qualquer ser. V(+11) seres escolhidos."}}},
        {"aba": "3", "nome": "Âncora Temporal", "categoria": "Morte", "sub": "Morte · 3º círculo · 6 PE — Alvo não se desloca se falhar Vontade a cada turno. V(+4) vários seres.", "add": {"rituais": {"nome": "Âncora Temporal", "elemento": "Morte", "circulo": "3", "custo": "6", "efeito": "Alvo não se desloca se falhar Vontade a cada turno. V(+4) vários seres."}}},
        {"aba": "3", "nome": "Ferver Sangue", "categoria": "Sangue", "sub": "Sangue · 3º círculo · 6 PE — 4d8 por turno e fraco (Fortitude parcial). V(+4) seres escolhidos.", "add": {"rituais": {"nome": "Ferver Sangue", "elemento": "Sangue", "circulo": "3", "custo": "6", "efeito": "4d8 por turno e fraco (Fortitude parcial). V(+4) seres escolhidos."}}},
        {"aba": "3", "nome": "Forma Monstruosa", "categoria": "Sangue", "sub": "Sangue · 3º círculo · 6 PE — Grande, +5 ataque e dano, 30 PV temporários; fúria, sem rituais. D(+3) mais imunidades. V(+9) +10 e 50 PV.", "add": {"rituais": {"nome": "Forma Monstruosa", "elemento": "Sangue", "circulo": "3", "custo": "6", "efeito": "Grande, +5 ataque e dano, 30 PV temporários; fúria, sem rituais. D(+3) mais imunidades. V(+9) +10 e 50 PV."}}},
        {"aba": "3", "nome": "Purgatório", "categoria": "Sangue", "sub": "Sangue · 3º círculo · 6 PE — Raio 6m: inimigos vulneráveis a dano físico; sair causa 6d6.", "add": {"rituais": {"nome": "Purgatório", "elemento": "Sangue", "circulo": "3", "custo": "6", "efeito": "Raio 6m: inimigos vulneráveis a dano físico; sair causa 6d6."}}},
        {"aba": "3", "nome": "Vomitar Pestes", "categoria": "Sangue", "sub": "Sangue · 3º círculo · 6 PE — Enxame causa 5d12 (Reflexos metade). D(+2) agarra. V(+5) Enorme e voa.", "add": {"rituais": {"nome": "Vomitar Pestes", "elemento": "Sangue", "circulo": "3", "custo": "6", "efeito": "Enxame causa 5d12 (Reflexos metade). D(+2) agarra. V(+5) Enorme e voa."}}},
        {"aba": "4", "nome": "Controle Mental", "categoria": "Conhecimento", "sub": "Conhecimento · 4º círculo · 10 PE — Dominas pessoa ou animal (Vontade parcial). D(+5) até 5. V(+10) até 10.", "add": {"rituais": {"nome": "Controle Mental", "elemento": "Conhecimento", "circulo": "4", "custo": "10", "efeito": "Dominas pessoa ou animal (Vontade parcial). D(+5) até 5. V(+10) até 10."}}},
        {"aba": "4", "nome": "Inexistir", "categoria": "Conhecimento", "sub": "Conhecimento · 4º círculo · 10 PE — Toque: 10d12+10 (passa: 2d12). A 0 PV é apagado. D(+5) 15d12+15. V(+10) 20d12+20.", "add": {"rituais": {"nome": "Inexistir", "elemento": "Conhecimento", "circulo": "4", "custo": "10", "efeito": "Toque: 10d12+10 (passa: 2d12). A 0 PV é apagado. D(+5) 15d12+15. V(+10) 20d12+20."}}},
        {"aba": "4", "nome": "Possessão", "categoria": "Conhecimento", "sub": "Conhecimento · 4º círculo · 10 PE — Controlas o corpo de uma pessoa viva ou morta, 1 dia (Vontade anula).", "add": {"rituais": {"nome": "Possessão", "elemento": "Conhecimento", "circulo": "4", "custo": "10", "efeito": "Controlas o corpo de uma pessoa viva ou morta, 1 dia (Vontade anula)."}}},
        {"aba": "4", "nome": "Alterar Destino", "categoria": "Energia", "sub": "Energia · 4º círculo · 10 PE — Reação: +15 numa resistência ou na Defesa. V(+5) num aliado.", "add": {"rituais": {"nome": "Alterar Destino", "elemento": "Energia", "circulo": "4", "custo": "10", "efeito": "Reação: +15 numa resistência ou na Defesa. V(+5) num aliado."}}},
        {"aba": "4", "nome": "Deflagração de Energia", "categoria": "Energia", "sub": "Energia · 4º círculo · 10 PE — Raio 15m: 3d10x10 e avaria tecnologia (Fortitude parcial). V(+5) só alvos escolhidos.", "add": {"rituais": {"nome": "Deflagração de Energia", "elemento": "Energia", "circulo": "4", "custo": "10", "efeito": "Raio 15m: 3d10x10 e avaria tecnologia (Fortitude parcial). V(+5) só alvos escolhidos."}}},
        {"aba": "4", "nome": "Teletransporte", "categoria": "Energia", "sub": "Energia · 4º círculo · 10 PE — Até 5 seres, até 1000 km; Ocultismo DT 25 a 35. V(+5) qualquer local da Terra.", "add": {"rituais": {"nome": "Teletransporte", "elemento": "Energia", "circulo": "4", "custo": "10", "efeito": "Até 5 seres, até 1000 km; Ocultismo DT 25 a 35. V(+5) qualquer local da Terra."}}},
        {"aba": "4", "nome": "Canalizar o Medo", "categoria": "Medo", "sub": "Medo · 4º círculo · 10 PE — Outra pessoa pode conjurar 1x um ritual teu até 3º círculo. Exige poder de trilha.", "add": {"rituais": {"nome": "Canalizar o Medo", "elemento": "Medo", "circulo": "4", "custo": "10", "efeito": "Outra pessoa pode conjurar 1x um ritual teu até 3º círculo. Exige poder de trilha."}}},
        {"aba": "4", "nome": "Conhecendo o Medo", "categoria": "Medo", "sub": "Medo · 4º círculo · 10 PE — Alvo fica a 0 SAN (passa: 10d6 mental). Exige poder de trilha.", "add": {"rituais": {"nome": "Conhecendo o Medo", "elemento": "Medo", "circulo": "4", "custo": "10", "efeito": "Alvo fica a 0 SAN (passa: 10d6 mental). Exige poder de trilha."}}},
        {"aba": "4", "nome": "Lâmina do Medo", "categoria": "Medo", "sub": "Medo · 4º círculo · 10 PE — Alvo vai a 0 PV (passa: 10d8 de Medo). Exige poder de trilha.", "add": {"rituais": {"nome": "Lâmina do Medo", "elemento": "Medo", "circulo": "4", "custo": "10", "efeito": "Alvo vai a 0 PV (passa: 10d8 de Medo). Exige poder de trilha."}}},
        {"aba": "4", "nome": "Medo Tangível", "categoria": "Medo", "sub": "Medo · 4º círculo · 10 PE — Imune a muitas condições e a morrer por dano físico. Exige poder de trilha.", "add": {"rituais": {"nome": "Medo Tangível", "elemento": "Medo", "circulo": "4", "custo": "10", "efeito": "Imune a muitas condições e a morrer por dano físico. Exige poder de trilha."}}},
        {"aba": "4", "nome": "Presença do Medo", "categoria": "Medo", "sub": "Medo · 4º círculo · 10 PE — Raio 9m: 5d8 mental e 5d8 de Medo (Vontade metade). Exige poder de trilha.", "add": {"rituais": {"nome": "Presença do Medo", "elemento": "Medo", "circulo": "4", "custo": "10", "efeito": "Raio 9m: 5d8 mental e 5d8 de Medo (Vontade metade). Exige poder de trilha."}}},
        {"aba": "4", "nome": "Convocar o Algoz", "categoria": "Morte", "sub": "Morte · 4º círculo · 10 PE — O maior medo do alvo persegue-o; pode deixá-lo a 0 PV.", "add": {"rituais": {"nome": "Convocar o Algoz", "elemento": "Morte", "circulo": "4", "custo": "10", "efeito": "O maior medo do alvo persegue-o; pode deixá-lo a 0 PV."}}},
        {"aba": "4", "nome": "Distorção Temporal", "categoria": "Morte", "sub": "Morte · 4º círculo · 10 PE — Ages 3 rodadas num bolsão de tempo, sem te mover nem interagir.", "add": {"rituais": {"nome": "Distorção Temporal", "elemento": "Morte", "circulo": "4", "custo": "10", "efeito": "Ages 3 rodadas num bolsão de tempo, sem te mover nem interagir."}}},
        {"aba": "4", "nome": "Fim Inevitável", "categoria": "Morte", "sub": "Morte · 4º círculo · 10 PE — Vácuo puxa todos em 90m; tocar causa 100. D(+5) não te afeta. V(+10) poupa escolhidos.", "add": {"rituais": {"nome": "Fim Inevitável", "elemento": "Morte", "circulo": "4", "custo": "10", "efeito": "Vácuo puxa todos em 90m; tocar causa 100. D(+5) não te afeta. V(+10) poupa escolhidos."}}},
        {"aba": "4", "nome": "Capturar o Coração", "categoria": "Sangue", "sub": "Sangue · 4º círculo · 10 PE — Pessoa obcecada ajuda-te (Vontade parcial).", "add": {"rituais": {"nome": "Capturar o Coração", "elemento": "Sangue", "circulo": "4", "custo": "10", "efeito": "Pessoa obcecada ajuda-te (Vontade parcial)."}}},
        {"aba": "4", "nome": "Invólucro de Carne", "categoria": "Sangue", "sub": "Sangue · 4º círculo · 10 PE — Clone teu com as mesmas estatísticas, segue ordens.", "add": {"rituais": {"nome": "Invólucro de Carne", "elemento": "Sangue", "circulo": "4", "custo": "10", "efeito": "Clone teu com as mesmas estatísticas, segue ordens."}}},
        {"aba": "4", "nome": "Vínculo de Sangue", "categoria": "Sangue", "sub": "Sangue · 4º círculo · 10 PE — O alvo recebe metade do dano que sofres, ou o inverso.", "add": {"rituais": {"nome": "Vínculo de Sangue", "elemento": "Sangue", "circulo": "4", "custo": "10", "efeito": "O alvo recebe metade do dano que sofres, ou o inverso."}}}
      ] }
    },
    // Elemento de uma linha (ritual, poder ou item), para lhe dar a cor certa.
    elementoDe: x => x.elemento || (/\((Conhecimento|Energia|Morte|Sangue|Medo)\)$/.exec(x.nome || x.item || "") || [])[1] ||
      ((x.item || x.nome) === "Câmera de aura paranormal" ? "Energia" : ""),
    // Ficha técnica de cada ritual: [execução, alcance, rótulo, alvo, duração, resistência, requisito discente, requisito verdadeiro].
    detalhesRitual: {"Alterar Destino":["reação","pessoal","Alvo","você","instantânea","","",""],
      "Alterar Memória":["padrão","toque","Alvo","1 pessoa","instantânea","Vontade anula","","4"],
      "Amaldiçoar Arma":["padrão","toque","Alvo","1 arma corpo a corpo ou pacote de munição","cena","","2","3a"],
      "Amaldiçoar Tecnologia":["padrão","toque","Alvo","1 acessório ou arma de fogo","cena","","2","3a"],
      "Âncora Temporal":["padrão","curto","Alvo","1 ser","cena","Vontade parcial","","4"],
      "Aprimorar Físico":["padrão","toque","Alvo","1 ser","cena","","3","4a"],
      "Aprimorar Mente":["padrão","toque","Alvo","1 ser","cena","","3","4a"],
      "Arma Atroz":["padrão","toque","Alvo","1 arma corpo a corpo","sustentada","","2","3a"],
      "Armadura de Sangue":["padrão","pessoal","Alvo","você","cena","","3","4a"],
      "Canalizar o Medo":["padrão","toque","Alvo","1 pessoa","até ser descarregado","","",""],
      "Capturar o Coração":["padrão","curto","Alvo","1 pessoa","cena","Vontade parcial","",""],
      "Chamas do Caos":["padrão","curto","Alvo","ver efeito","cena","","","3"],
      "Cicatrização":["padrão","toque","Alvo","1 ser","instantânea","","2","4a"],
      "Cinerária":["padrão","curto","Área","nuvem de 6m de raio","cena","","",""],
      "Coincidência Forçada":["padrão","curto","Alvo","1 ser","cena","","2","3a"],
      "Compreensão Paranormal":["padrão","toque","Alvo","1 ser ou objeto","cena","Vontade anula","2","3"],
      "Conhecendo o Medo":["padrão","toque","Alvo","1 pessoa","instantânea","Vontade parcial","",""],
      "Consumir Manancial":["padrão","pessoal","Alvo","você","instantânea","","2","3a"],
      "Contato Paranormal":["completa","pessoal","Alvo","você","1 dia","","4","4a"],
      "Contenção Fantasmagórica":["padrão","médio","Alvo","1 ser","cena","Reflexos anula","3","3a"],
      "Controle Mental":["padrão","médio","Alvo","1 pessoa ou animal","sustentada","Vontade parcial","","a"],
      "Convocação Instantânea":["padrão","ilimitado","Alvo","1 objeto até 2 espaços","instantânea","Vontade anula","",""],
      "Convocar o Algoz":["padrão","1,5m","Alvo","1 pessoa","sustentada","Vontade e Fortitude parcial","",""],
      "Corpo Adaptado":["padrão","toque","Alvo","1 pessoa ou animal","cena","","",""],
      "Decadência":["padrão","toque","Alvo","1 ser","instantânea","Fortitude metade","","3"],
      "Definhar":["padrão","curto","Alvo","1 ser","cena","Fortitude parcial","2","3a"],
      "Deflagração de Energia":["completa","pessoal","Área","explosão de 15m de raio","instantânea","Fortitude parcial","",""],
      "Desacelerar Impacto":["reação","curto","Alvo","1 ser ou objetos até 10 espaços","até chegar ao solo ou cena","","",""],
      "Descarnar":["padrão","toque","Alvo","1 ser","instantânea","Fortitude parcial","3","3a"],
      "Detecção de Ameaças":["padrão","pessoal","Área","esfera de 18m de raio","cena","","3","4"],
      "Dissipar Ritual":["padrão","médio","Alvo","1 ser, objeto ou esfera de 3m","instantânea","","",""],
      "Dissonância Acústica":["padrão","médio","Área","esfera de 6m de raio","sustentada","","","3"],
      "Distorção Temporal":["padrão","pessoal","Alvo","ver efeito","3 rodadas","","",""],
      "Distorcer Aparência":["padrão","pessoal","Alvo","você","cena","Vontade desacredita","","3"],
      "Eco Espiral":["padrão","curto","Alvo","1 ser","2 rodadas","Fortitude metade","","4a"],
      "Eletrocussão":["padrão","curto","Alvo","1 ser ou objeto","instantânea","Fortitude parcial","2","3"],
      "Embaralhar":["padrão","pessoal","Alvo","você","cena","","2","3"],
      "Enfeitiçar":["padrão","curto","Alvo","1 pessoa","cena","Vontade anula","2","3"],
      "Esconder dos Olhos":["livre","pessoal","Alvo","você","1 rodada","","3","4a"],
      "Espirais da Perdição":["padrão","curto","Alvo","1 ser","cena","","2","3"],
      "Ferver Sangue":["padrão","curto","Alvo","1 ser","sustentada","Fortitude parcial","","4a"],
      "Fim Inevitável":["completa","extremo","Efeito","buraco negro de 1,5m","4 rodadas","Fortitude parcial","a","a"],
      "Flagelo de Sangue":["padrão","toque","Alvo","1 pessoa","cena","Fortitude parcial","3","4a"],
      "Forma Monstruosa":["padrão","pessoal","Alvo","você","cena","","","4a"],
      "Fortalecimento Sensorial":["padrão","pessoal","Alvo","você","cena","","2","4a"],
      "Hemofagia":["padrão","toque","Alvo","1 ser","instantânea","Fortitude metade","","4"],
      "Inexistir":["padrão","toque","Alvo","1 ser","instantânea","Vontade parcial","","a"],
      "Invadir Mente":["padrão","médio ou toque","Alvo","1 ser ou 2 pessoas voluntárias","instantânea ou 1 dia","Vontade parcial ou nenhuma","3","4"],
      "Invólucro de Carne":["padrão","curto","Efeito","1 clone teu","cena","","",""],
      "Lâmina do Medo":["padrão","toque","Alvo","1 ser","instantânea","Fortitude parcial","",""],
      "Localização":["padrão","pessoal","Área","círculo de 90m de raio","cena","","","4"],
      "Luz":["padrão","curto","Alvo","1 objeto","cena","Vontade anula","2","3"],
      "Medo Tangível":["padrão","pessoal","Alvo","você","cena","","",""],
      "Mergulho Mental":["padrão","toque","Alvo","1 pessoa","sustentada","Vontade parcial","","4"],
      "Miasma Entrópico":["padrão","médio","Área","nuvem de 6m de raio","instantânea","Fortitude parcial","","3"],
      "Nuvem de Cinzas":["padrão","curto","Efeito","nuvem de 6m de raio e altura","cena","","2","3"],
      "Ódio Incontrolável":["padrão","toque","Alvo","1 pessoa","cena","","","3a"],
      "Ouvir os Sussurros":["completa","pessoal","Alvo","você","instantânea","","2","3"],
      "Paradoxo":["padrão","médio","Área","esfera de 6m de raio","instantânea","Fortitude metade","","4"],
      "Perturbação":["padrão","curto","Alvo","1 pessoa","1 rodada","Vontade anula","","3a"],
      "Poeira da Podridão":["padrão","médio","Área","nuvem de 6m de raio","sustentada","Fortitude metade","",""],
      "Polarização Caótica":["padrão","curto","Alvo","você","sustentada","Vontade anula","",""],
      "Possessão":["padrão","longo","Alvo","1 pessoa viva ou morta","1 dia","Vontade anula","",""],
      "Presença do Medo":["padrão","pessoal","Área","emanação de 9m de raio","sustentada","Vontade metade","",""],
      "Proteção contra Rituais":["padrão","toque","Alvo","1 ser","cena","","3","4"],
      "Purgatório":["padrão","curto","Área","6m de raio","sustentada","Fortitude parcial","",""],
      "Rejeitar Névoa":["padrão","curto","Área","nuvem de 6m de raio","cena","","",""],
      "Salto Fantasma":["padrão","médio","Alvo","você","instantânea","","",""],
      "Sopro do Caos":["padrão","médio","Área","varia","sustentada","ver efeito","",""],
      "Tecer Ilusão":["padrão","médio","Efeito","até 4 cubos de 1,5m","cena","Vontade desacredita","2","3"],
      "Tela de Ruído":["padrão","pessoal","Alvo","você","cena","","","4"],
      "Teletransporte":["padrão","toque","Alvo","até 5 seres voluntários","instantânea","","",""],
      "Tentáculos de Lodo":["padrão","médio","Área","círculo de 6m de raio","cena","","",""],
      "Terceiro Olho":["padrão","pessoal","Alvo","você","cena","","",""],
      "Transfigurar Água":["padrão","longo","Área","esfera de 30m de raio","cena","ver efeito","",""],
      "Transfigurar Terra":["padrão","longo","Área","9 cubos de 1,5m","instantânea","ver efeito","","4"],
      "Transfusão Vital":["padrão","toque","Alvo","1 ser","instantânea","","3","4"],
      "Velocidade Mortal":["padrão","curto","Alvo","1 ser","sustentada","","","4a"],
      "Vidência":["completa","ilimitado","Alvo","1 ser","5 rodadas","Vontade anula","",""],
      "Vínculo de Sangue":["padrão","curto","Alvo","1 ser","cena","Fortitude anula","",""],
      "Vomitar Pestes":["padrão","médio","Efeito","1 enxame Grande","sustentada","Reflexos metade","",""],
      "Zerar Entropia":["padrão","curto","Alvo","1 pessoa","cena","Vontade parcial","4","4a"]},
    // DT dos rituais = 10 + limite de PE por turno + Presença.
    dtRituais: d => { const b = bonusPoderes(d), lim = num(d.peTurno) ? num(d.peTurno) - b.limite : nivelNex(d); return 10 + lim + num(d.pre) + b.dt; },
    automaticas,
    // Recurso gasto pelo botão "Usar" e avisos de estado.
    esforco: ["pe","peMax","PE"],
    limitePE: d => num(d.peTurno) ? num(d.peTurno) + bonusPoderes(d).limiteRitual : 0,
    estados(d) {
      const out = [], tem = v => v !== undefined && v !== null && v !== "";
      const ver = (k, max, zero, metade) => {
        if (!tem(d[max]) || !num(d[max])) return;
        const v = num(tem(d[k]) ? d[k] : d[max]);
        if (v <= 0) out.push({ texto: zero, grave:true });
        else if (metade && v <= num(d[max]) / 2) out.push({ texto: metade });
      };
      ver("pv","pvMax","A morrer","Machucado");
      ver("san","sanMax","Enlouquecendo","Perturbado");
      ver("pe","peMax","Sem PE");
      return out;
    },
    // Custos em PE que aparecem no texto de uma habilidade.
    custos(h) {
      const t = String(h.efeito || "");
      const achados = [...new Set([...t.matchAll(/(?<![\d+−d-])(\d+) PE(?! temporários| por)/g)].map(m => Number(m[1])))];
      if (["Ataque Especial","Perito"].includes(h.nome) && achados.length) return Array.from({ length: achados[0] - 1 }, (_, i) => i + 2);
      return achados;
    },
    periciasOrigem: nome => ORIGENS[achar(ORIGENS, nome)]?.[0] || [],
    seccoes: [
      { titulo:"Agente", campos:[
        {k:"nome",label:"Nome"},{k:"jogador",label:"Jogador"},{k:"origem",label:"Origem",tipo:"escolha",opcoes:Object.keys(ORIGENS)},
        {k:"classe",label:"Classe",tipo:"escolha",opcoes:Object.keys(CLASSES)},
        {k:"trilha",label:"Trilha",tipo:"escolha",opcoes:Object.keys(TRILHAS)},{k:"nex",label:"NEX (%)",tipo:"numero"} ]},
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
      { titulo:"Habilidades", habilidades:true, lista:{ k:"habs", colunas:[["nome","Habilidade"],["efeito","Efeito","texto"]] } },
      { titulo:"Outras habilidades", campos:[{k:"habilidades",label:"Texto livre",tipo:"texto"}] },
      { titulo:"Poderes paranormais", lista:{ k:"poderes", colunas:[["nome","Poder"],["elemento","Elemento"],["efeito","Efeito","texto"],["afinidade","Com afinidade","caixa"]] } },
      { titulo:"Rituais", lista:{ k:"rituais", colunas:[["nome","Ritual"],["elemento","Elemento"],["circulo","Círculo"],["custo","PE"],["efeito","Efeito","texto"]] } },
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
        return (TREINO[p.grau] || 0) + num(p.outros) + (b.pericias[nome] || 0);
      };
      const b = bonusPoderes(d);
      const defesa = 10 + agi + num(d.defBonus) + b.defesa;
      const reflexos = total("Reflexos"), fortitude = total("Fortitude");
      const treinado = n => (TREINO[((d.pericias || {})[n] || {}).grau] || 0) > 0;
      const valores = {
        pvMax: c.pv[0] + vig + (nivel - 1) * (c.pv[1] + vig) + b.pv,
        peMax: c.pe[0] + pre + (nivel - 1) * (c.pe[1] + pre) + b.pe,
        sanMax: c.san[0] + (nivel - 1) * c.san[1] + b.san,
        peTurno: nivel + b.limite,
        defesa,
        esquiva: treinado("Reflexos") ? defesa + reflexos : "",
        bloqueio: treinado("Fortitude") ? fortitude : "",
        carga: (b.carga ? forca + num(d.int) : forca) > 0 ? (b.carga ? forca + num(d.int) : forca) * 5 : 2
      };
      return { valores };
    },
    bonusPoderes,
    totalPericia: (p, nome, d) => (TREINO[(p || {}).grau] || 0) + num((p || {}).outros) + (d ? bonusPoderes(d).pericias[nome] || 0 : 0)
  };
})();
