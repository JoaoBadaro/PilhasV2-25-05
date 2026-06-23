import { useState, useRef, useEffect } from "react";

// ─── Palette ──────────────────────────────────────────────────
const C = {
  bg:       "#0d1117", panel:  "#161b22", border: "#30363d",
  par:      "#58a6ff", parDk:  "#1a3050",
  impar:    "#f78166", imparDk:"#501a1a",
  senha:    "#3fb950", senhaDk:"#0f3020",
  atend:    "#d29922", atendDk:"#3d2a00",
  guiche:   "#a371f7", guicheDk:"#2d1f4a",
  muted:    "#8b949e", text:   "#e6edf3",
  warn:     "#f85149", accent: "#7ee787",
};

// ─── Estruturas JS que espelham o C++ ─────────────────────────

function makeFilaPonteiro() {
  let head = null, tail = null, size = 0;
  return {
    enfileirar(v) {
      const n = { v, next: null };
      if (tail) tail.next = n; tail = n;
      if (!head) head = n;
      size++;
    },
    desenfileirar() {
      if (!head) return null;
      const val = head.v; head = head.next;
      if (!head) tail = null;
      size--;
      return val;
    },
    verFrente() { return head ? head.v : null; },
    vazia()     { return head === null; },
    getTam()    { return size; },
    toArray()   { const a=[]; let c=head; while(c){a.push(c.v);c=c.next;} return a; },
  };
}

function makeStack() {
  let data = [];
  return {
    push(v)   { data.push(v); },
    pop()     { return data.pop() ?? null; },
    empty()   { return data.length === 0; },
    size()    { return data.length; },
    toArray() { return [...data].reverse(); },
  };
}

// ─── Componentes visuais ──────────────────────────────────────

function Badge({ label, value, color }) {
  return (
    <div style={{
      display:"flex", flexDirection:"column", alignItems:"center",
      background: color+"22", border:`1px solid ${color}44`,
      borderRadius:8, padding:"8px 16px", minWidth:80,
    }}>
      <span style={{ fontSize:20, fontWeight:700, color, fontFamily:"monospace" }}>{value}</span>
      <span style={{ fontSize:10, color:C.muted, letterSpacing:1.5, marginTop:2 }}>{label}</span>
    </div>
  );
}

function QueueViz({ label, items, color, darkColor }) {
  const show = items.slice(0, 12);
  return (
    <div style={{ flex:1 }}>
      <div style={{ fontSize:10, fontWeight:700, letterSpacing:2, color, marginBottom:6 }}>
        {label} <span style={{ color:C.muted, fontWeight:400 }}>({items.length})</span>
      </div>
      <div style={{
        border:`1px solid ${color}44`, borderRadius:8,
        background: darkColor+"33", minHeight:48,
        display:"flex", flexDirection:"row", flexWrap:"wrap",
        alignItems:"center", gap:4, padding:"8px 10px",
      }}>
        {items.length === 0 && <span style={{ color:C.muted, fontSize:11, fontFamily:"monospace" }}>vazia</span>}
        {show.map((v,i) => (
          <span key={i} style={{
            padding:"3px 9px", borderRadius:5,
            background: i===0 ? color+"44" : color+"18",
            border:`1px solid ${color}${i===0?"99":"33"}`,
            color: i===0 ? color : C.text,
            fontFamily:"monospace", fontSize:13,
            fontWeight: i===0?700:400,
          }}>
            {String(v).padStart(3,"0")}
            {i===0 && <span style={{ fontSize:8, marginLeft:4, color }}>◀FRENTE</span>}
          </span>
        ))}
        {items.length > 12 && <span style={{ color:C.muted, fontSize:11 }}>+{items.length-12}</span>}
      </div>
    </div>
  );
}

function StackViz({ label, items, color, darkColor }) {
  const show = items.slice(0,7);
  return (
    <div style={{ flex:1, minWidth:110 }}>
      <div style={{ fontSize:10, fontWeight:700, letterSpacing:2, color, marginBottom:6 }}>
        {label} <span style={{ color:C.muted, fontWeight:400 }}>({items.length})</span>
      </div>
      <div style={{
        border:`1px solid ${color}44`, borderRadius:8,
        background:darkColor+"33", minHeight:120,
        display:"flex", flexDirection:"column", overflow:"hidden",
      }}>
        {items.length>0 && (
          <div style={{ fontSize:9, color, padding:"3px 8px",
            borderBottom:`1px dashed ${color}44`, letterSpacing:1 }}>▲ TOPO</div>
        )}
        {items.length===0 && (
          <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center",
            color:C.muted, fontSize:11, fontFamily:"monospace" }}>vazia</div>
        )}
        {show.map((v,i) => (
          <div key={i} style={{
            padding:"4px 12px", fontFamily:"monospace", fontSize:13,
            color: i===0 ? color : C.text,
            fontWeight: i===0?700:400,
            background: i===0 ? color+"22" : "transparent",
            borderBottom:`1px solid ${color}18`,
          }}>{v}</div>
        ))}
        {items.length>7 && <div style={{ padding:"3px 12px", fontSize:10, color:C.muted }}>...+{items.length-7}</div>}
        <div style={{ marginTop:"auto", height:5, background:color+"66", borderTop:`2px solid ${color}` }} />
      </div>
    </div>
  );
}

function Log({ lines }) {
  const ref = useRef(null);
  useEffect(() => { if(ref.current) ref.current.scrollTop=ref.current.scrollHeight; }, [lines]);
  return (
    <div ref={ref} style={{
      background:"#010409", border:`1px solid ${C.border}`, borderRadius:8,
      padding:"8px 12px", maxHeight:160, overflowY:"auto",
      fontFamily:"monospace", fontSize:11, lineHeight:1.7,
    }}>
      {lines.map((l,i) => <div key={i} style={{ color:l.c||C.text }}>{l.t}</div>)}
    </div>
  );
}

// ─── Tab: Pilhas ──────────────────────────────────────────────
function TabPilhas() {
  const TOTAL = 30;
  const [phase, setPhase]   = useState("input");
  const [nums,  setNums]    = useState([]);
  const [prev,  setPrev]    = useState(null);
  const [input, setInput]   = useState("");
  const [err,   setErr]     = useState("");
  const [log,   setLog]     = useState([{t:"$ Digite 30 inteiros em ordem crescente.",c:C.accent}]);

  const [plPar,  setPlPar]  = useState(makeStack);
  const [plImp,  setPlImp]  = useState(makeStack);
  const [pvPar,  setPvPar]  = useState(makeStack);
  const [pvImp,  setPvImp]  = useState(makeStack);

  const [resPlPar,  setResPlPar]  = useState([]);
  const [resPlImp,  setResPlImp]  = useState([]);
  const [resPvPar,  setResPvPar]  = useState([]);
  const [resPvImp,  setResPvImp]  = useState([]);

  function addLog(t,c) { setLog(l=>[...l,{t,c}]); }

  function handleAdd() {
    const n = parseInt(input.trim(),10);
    if (isNaN(n)) { setErr("Digite um inteiro válido."); return; }
    if (prev!==null && n<=prev) {
      setErr(`${n} não é maior que ${prev}.`);
      return;
    }
    setErr("");
    const newNums = [...nums, n];
    setNums(newNums); setPrev(n); setInput("");
    const par = n%2===0;
    addLog(`  [${String(newNums.length).padStart(2,"0")}] ${n} → ${par?"par":"ímpar"}`, par?C.par:C.impar);
    if(par){ plPar.push(n); pvPar.push(n); setPlPar({...plPar}); setPvPar({...pvPar}); }
    else   { plImp.push(n); pvImp.push(n); setPlImp({...plImp}); setPvImp({...pvImp}); }
    if(newNums.length===TOTAL) finalize(plPar,plImp,pvPar,pvImp);
  }

  function finalize(pp,pi,vp,vi) {
    setResPlPar(pp.toArray()); setResPlImp(pi.toArray());
    setResPvPar(vp.toArray()); setResPvImp(vi.toArray());
    addLog("",""); addLog("$ Desempilhando...",C.accent);
    addLog("  Lista — Pares:   "+pp.toArray().join(" "),C.par);
    addLog("  Lista — Ímpares: "+pi.toArray().join(" "),C.impar);
    addLog("  Vetor — Pares:   "+vp.toArray().join(" "),C.par);
    addLog("  Vetor — Ímpares: "+vi.toArray().join(" "),C.impar);
    setPhase("result");
  }

  function reset() {
    setPhase("input"); setNums([]); setPrev(null); setInput(""); setErr("");
    setPlPar(makeStack()); setPlImp(makeStack());
    setPvPar(makeStack()); setPvImp(makeStack());
    setResPlPar([]); setResPlImp([]); setResPvPar([]); setResPvImp([]);
    setLog([{t:"$ Reiniciado. Digite 30 inteiros em ordem crescente.",c:C.accent}]);
  }

  const ppArr = phase==="result"?resPlPar:plPar.toArray();
  const piArr = phase==="result"?resPlImp:plImp.toArray();
  const vpArr = phase==="result"?resPvPar:pvPar.toArray();
  const viArr = phase==="result"?resPvImp:pvImp.toArray();
  const prog  = (nums.length/TOTAL)*100;

  return (
    <div>
      <div style={{ marginBottom:14 }}>
        <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, color:C.muted, marginBottom:4 }}>
          <span>PROGRESSO</span>
          <span style={{ color:nums.length===TOTAL?C.accent:C.text }}>{nums.length}/{TOTAL}</span>
        </div>
        <div style={{ height:5, background:C.border, borderRadius:3, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${prog}%`,
            background:`linear-gradient(90deg,${C.par},${C.accent})`,
            borderRadius:3, transition:"width 0.3s" }} />
        </div>
      </div>

      {phase==="input" && (
        <div style={{ marginBottom:14 }}>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <span style={{ color:C.muted, fontSize:12 }}>[{String(nums.length+1).padStart(2,"0")}]$</span>
            <input autoFocus type="number" value={input}
              onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&handleAdd()}
              placeholder={prev!==null?`> ${prev}`:"qualquer inteiro"}
              style={{ flex:1, padding:"7px 11px", background:C.panel,
                border:`1px solid ${err?C.warn:C.border}`, borderRadius:6,
                color:C.text, fontFamily:"monospace", fontSize:14, outline:"none" }} />
            <button onClick={handleAdd} style={{
              padding:"7px 16px", background:C.accent+"22",
              border:`1px solid ${C.accent}`, borderRadius:6,
              color:C.accent, cursor:"pointer", fontFamily:"monospace",
              fontSize:12, fontWeight:700 }}>PUSH</button>
            <button onClick={reset} style={{
              padding:"7px 12px", background:"transparent",
              border:`1px solid ${C.border}`, borderRadius:6,
              color:C.muted, cursor:"pointer", fontFamily:"monospace", fontSize:11 }}>↺</button>
          </div>
          {err && <div style={{ marginTop:5, fontSize:11, color:C.warn, paddingLeft:38 }}>⚠ {err}</div>}
        </div>
      )}

      {phase==="result" && (
        <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:10 }}>
          <button onClick={reset} style={{ padding:"6px 14px", background:"transparent",
            border:`1px solid ${C.border}`, borderRadius:6,
            color:C.muted, cursor:"pointer", fontFamily:"monospace", fontSize:11 }}>↺ Reiniciar</button>
        </div>
      )}

      <div style={{ marginBottom:8, fontSize:10, color:C.muted, letterSpacing:2 }}>LISTA ENCADEADA</div>
      <div style={{ display:"flex", gap:10, marginBottom:14 }}>
        <StackViz label="Pares"   items={ppArr} color={C.par}   darkColor={C.parDk} />
        <StackViz label="Ímpares" items={piArr} color={C.impar} darkColor={C.imparDk} />
      </div>

      <div style={{ marginBottom:8, fontSize:10, color:C.muted, letterSpacing:2 }}>VETOR ESTÁTICO</div>
      <div style={{ display:"flex", gap:10, marginBottom:14 }}>
        <StackViz label="Pares"   items={vpArr} color={C.par}   darkColor={C.parDk} />
        <StackViz label="Ímpares" items={viArr} color={C.impar} darkColor={C.imparDk} />
      </div>

      <Log lines={log} />

      {nums.length>0 && (
        <div style={{ marginTop:12 }}>
          <div style={{ fontSize:9, color:C.muted, letterSpacing:2, marginBottom:5 }}>HISTÓRICO</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:4 }}>
            {nums.map((n,i) => (
              <span key={i} style={{
                padding:"2px 7px", borderRadius:4, fontSize:11, fontFamily:"monospace",
                background:(n%2===0?C.parDk:C.imparDk)+"88",
                color:n%2===0?C.par:C.impar,
                border:`1px solid ${(n%2===0?C.par:C.impar)}33`,
              }}>{n}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Tab: Atendimento v1 (fila ponteiro) ─────────────────────
function TabAtendimento() {
  const [sg, setSg]   = useState(() => makeFilaPonteiro());
  const [sa, setSa]   = useState(() => makeFilaPonteiro());
  const [prox, setProx] = useState(1);
  const [log,  setLog]  = useState([{ t:"$ Fila com ponteiros (lista encadeada) iniciada.", c:C.accent }]);
  const [ended, setEnded] = useState(false);
  const [flash, setFlash] = useState(null);

  function addLog(t,c) { setLog(l=>[...l,{t,c}]); }
  function doFlash(type) { setFlash(type); setTimeout(()=>setFlash(null),600); }

  function gerarSenha() {
    const senha = prox;
    sg.enfileirar(senha);
    setSg({...sg}); setProx(prox+1);
    addLog(`  [1] Senha gerada: ${String(senha).padStart(3,"0")}  |  Aguardando: ${sg.getTam()}`, C.senha);
    doFlash("gen");
  }
  function realizarAtendimento() {
    if (sg.vazia()) { addLog("  [2] Nenhuma senha aguardando.", C.warn); doFlash("err"); return; }
    const senha = sg.desenfileirar(); setSg({...sg});
    sa.enfileirar(senha); setSa({...sa});
    addLog(`  [2] Atendida: ${String(senha).padStart(3,"0")}  |  Restam: ${sg.getTam()}`, C.atend);
    doFlash("atend");
  }
  function sair() {
    if (!sg.vazia()) { addLog(`  [0] Saída bloqueada: ${sg.getTam()} senha(s) aguardando.`, C.warn); doFlash("err"); return; }
    addLog("",""); addLog(`$ Sistema encerrado. Senhas atendidas: ${sa.getTam()}`, C.accent);
    setEnded(true);
  }
  function reset() {
    setSg(makeFilaPonteiro()); setSa(makeFilaPonteiro());
    setProx(1); setEnded(false);
    setLog([{ t:"$ Sistema reiniciado.", c:C.accent }]);
  }

  const flashColor = flash==="gen"?C.senha:flash==="atend"?C.atend:flash==="err"?C.warn:"transparent";

  return (
    <div>
      <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap" }}>
        <Badge label="AGUARDANDO"  value={sg.getTam()} color={C.senha} />
        <Badge label="ATENDIDAS"   value={sa.getTam()} color={C.atend} />
        <Badge label="PRÓX. SENHA" value={String(prox).padStart(3,"0")} color={C.muted} />
      </div>
      {!ended ? (
        <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
          {[
            { label:"0 · SAIR",               fn:sair,                color:C.warn  },
            { label:"1 · GERAR SENHA",         fn:gerarSenha,          color:C.senha },
            { label:"2 · ATENDIMENTO",         fn:realizarAtendimento, color:C.atend },
          ].map(b=>(
            <button key={b.label} onClick={b.fn} style={{
              flex:1, minWidth:130, padding:"10px 12px",
              background:b.color+"18", border:`1px solid ${b.color}`,
              borderRadius:8, color:b.color, cursor:"pointer",
              fontFamily:"monospace", fontSize:12, fontWeight:700,
            }}>{b.label}</button>
          ))}
        </div>
      ) : (
        <div style={{
          background:C.accent+"18", border:`1px solid ${C.accent}`,
          borderRadius:8, padding:"14px 18px", marginBottom:16,
          display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:10,
        }}>
          <div>
            <div style={{ color:C.accent, fontWeight:700, fontFamily:"monospace" }}>✓ Sistema encerrado</div>
            <div style={{ color:C.muted, fontSize:12, marginTop:2 }}>{sa.getTam()} senha(s) atendida(s).</div>
          </div>
          <button onClick={reset} style={{ padding:"8px 18px", background:"transparent",
            border:`1px solid ${C.border}`, borderRadius:6, color:C.muted, cursor:"pointer",
            fontFamily:"monospace", fontSize:12 }}>↺ Reiniciar</button>
        </div>
      )}
      <div style={{ display:"flex", gap:12, marginBottom:14, flexWrap:"wrap" }}>
        <QueueViz label="senhasGeradas"   items={sg.toArray()} color={C.senha} darkColor={C.senhaDk} />
        <QueueViz label="senhasAtendidas" items={sa.toArray()} color={C.atend} darkColor={C.atendDk} />
      </div>
      <div style={{ height:3, borderRadius:2, marginBottom:12, background:flashColor,
        transition:"background 0.1s", opacity:flash?1:0 }} />
      <Log lines={log} />
    </div>
  );
}

// ─── Tab: Atendimento v2.0 (multi-guichê) ────────────────────
function TabAtendimentoV2() {
  // Estado central: fila de senhas geradas e lista de guichês
  const [sg,      setSg]      = useState(() => makeFilaPonteiro());
  const [guiches, setGuiches] = useState([]);   // [{id, fila:[]}]
  const [prox,    setProx]    = useState(1);
  const [log,     setLog]     = useState([{ t:"$ Sistema v2.0 — multi-guichê (ponteiros) iniciado.", c:C.accent }]);
  const [ended,   setEnded]   = useState(false);
  const [flash,   setFlash]   = useState(null);
  // modal de seleção de guichê
  const [modal,   setModal]   = useState(null); // "atend" | "listar"
  const [selId,   setSelId]   = useState(null);
  // painel de listagem
  const [viewId,  setViewId]  = useState(null);

  function addLog(t,c) { setLog(l=>[...l,{t,c}]); }
  function doFlash(t)  { setFlash(t); setTimeout(()=>setFlash(null),600); }

  // ── Opção 0: Sair ──────────────────────────────────────────
  function sair() {
    if (!sg.vazia()) {
      addLog(`  [0] Saída bloqueada: ${sg.getTam()} senha(s) aguardando.`, C.warn);
      doFlash("err"); return;
    }
    const total = guiches.reduce((s,g)=>s+g.fila.length,0);
    addLog("",""); addLog(`$ Sistema encerrado. Total de senhas atendidas: ${total}`, C.accent);
    setEnded(true);
  }

  // ── Opção 1: Gerar senha ───────────────────────────────────
  function gerarSenha() {
    const senha = prox;
    sg.enfileirar(senha);
    setSg({...sg}); setProx(prox+1);
    addLog(`  [1] Senha gerada: ${String(senha).padStart(3,"0")}  |  Aguardando: ${sg.getTam()}`, C.senha);
    doFlash("gen");
  }

  // ── Opção 2: Abrir guichê ──────────────────────────────────
  function abrirGuiche() {
    const novoId = guiches.length + 1;
    const novo = { id:novoId, fila:[] };
    const novaLista = [...guiches, novo];
    setGuiches(novaLista);
    addLog(`  [2] Guichê ${String(novoId).padStart(2,"0")} aberto.  Total: ${novaLista.length}`, C.guiche);
    doFlash("guiche");
  }

  // ── Opção 3: Realizar atendimento ─────────────────────────
  function iniciarAtendimento() {
    if (sg.vazia())      { addLog("  [3] Nenhuma senha aguardando.", C.warn); doFlash("err"); return; }
    if (!guiches.length) { addLog("  [3] Nenhum guichê aberto. Abra um guichê primeiro.", C.warn); doFlash("err"); return; }
    setModal("atend"); setSelId(guiches[0].id);
  }
  function confirmarAtendimento() {
    const g = guiches.find(x=>x.id===selId);
    if (!g) return;
    const senha = sg.desenfileirar(); setSg({...sg});
    g.fila.push(senha);
    setGuiches([...guiches]);
    addLog(`  [3] Guichê ${String(selId).padStart(2,"0")} atendeu senha ${String(senha).padStart(3,"0")}  |  Restam: ${sg.getTam()}`, C.atend);
    doFlash("atend"); setModal(null); setSelId(null);
  }

  // ── Opção 4: Listar senhas atendidas ──────────────────────
  function iniciarListar() {
    if (!guiches.length) { addLog("  [4] Nenhum guichê aberto.", C.warn); doFlash("err"); return; }
    setModal("listar"); setSelId(guiches[0].id);
  }
  function confirmarListar() {
    setViewId(selId); setModal(null); setSelId(null);
  }

  // ── Reset ─────────────────────────────────────────────────
  function reset() {
    setSg(makeFilaPonteiro()); setGuiches([]); setProx(1);
    setEnded(false); setModal(null); setSelId(null); setViewId(null);
    setLog([{ t:"$ Sistema reiniciado.", c:C.accent }]);
  }

  const totalAtendidas = guiches.reduce((s,g)=>s+g.fila.length,0);
  const flashColor = flash==="gen"?C.senha:flash==="atend"?C.atend:flash==="guiche"?C.guiche:flash==="err"?C.warn:"transparent";
  const viewGuiche = viewId!=null ? guiches.find(x=>x.id===viewId) : null;

  return (
    <div>
      {/* Status badges */}
      <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap" }}>
        <Badge label="AGUARDANDO"  value={sg.getTam()}                    color={C.senha}  />
        <Badge label="GUICHÊS"     value={guiches.length}                 color={C.guiche} />
        <Badge label="ATENDIDAS"   value={totalAtendidas}                 color={C.atend}  />
        <Badge label="PRÓX. SENHA" value={String(prox).padStart(3,"0")}  color={C.muted}  />
      </div>

      {/* Botões do menu */}
      {!ended ? (
        <div style={{ display:"flex", gap:6, marginBottom:16, flexWrap:"wrap" }}>
          {[
            { label:"0 · SAIR",              fn:sair,              color:C.warn   },
            { label:"1 · GERAR SENHA",        fn:gerarSenha,        color:C.senha  },
            { label:"2 · ABRIR GUICHÊ",       fn:abrirGuiche,       color:C.guiche },
            { label:"3 · ATENDIMENTO",         fn:iniciarAtendimento,color:C.atend  },
            { label:"4 · LISTAR ATENDIDAS",    fn:iniciarListar,     color:C.par    },
          ].map(b=>(
            <button key={b.label} onClick={b.fn} style={{
              flex:"1 1 130px", padding:"9px 10px",
              background:b.color+"18", border:`1px solid ${b.color}`,
              borderRadius:8, color:b.color, cursor:"pointer",
              fontFamily:"monospace", fontSize:11, fontWeight:700,
              letterSpacing:0.3,
            }}>{b.label}</button>
          ))}
        </div>
      ) : (
        <div style={{
          background:C.accent+"18", border:`1px solid ${C.accent}`,
          borderRadius:8, padding:"14px 18px", marginBottom:16,
          display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:10,
        }}>
          <div>
            <div style={{ color:C.accent, fontWeight:700, fontFamily:"monospace" }}>✓ Sistema encerrado</div>
            <div style={{ color:C.muted, fontSize:12, marginTop:2 }}>
              {totalAtendidas} senha(s) atendida(s) em {guiches.length} guichê(s).
            </div>
          </div>
          <button onClick={reset} style={{ padding:"8px 18px", background:"transparent",
            border:`1px solid ${C.border}`, borderRadius:6, color:C.muted,
            cursor:"pointer", fontFamily:"monospace", fontSize:12 }}>↺ Reiniciar</button>
        </div>
      )}

      {/* Modal de seleção de guichê */}
      {modal && (
        <div style={{
          background:C.panel, border:`1px solid ${modal==="atend"?C.atend:C.par}`,
          borderRadius:10, padding:"14px 16px", marginBottom:14,
        }}>
          <div style={{ fontSize:11, color:C.muted, marginBottom:10, letterSpacing:1 }}>
            {modal==="atend"
              ? `SELECIONE O GUICHÊ (próxima senha: ${String(sg.verFrente()).padStart(3,"0")})`
              : "SELECIONE O GUICHÊ PARA LISTAR"}
          </div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:12 }}>
            {guiches.map(g=>(
              <button key={g.id} onClick={()=>setSelId(g.id)} style={{
                padding:"7px 14px", borderRadius:6, fontFamily:"monospace", fontSize:13,
                cursor:"pointer", fontWeight:selId===g.id?700:400,
                background: selId===g.id?(modal==="atend"?C.atend:C.par)+"33":"transparent",
                border:`1px solid ${selId===g.id?(modal==="atend"?C.atend:C.par):C.border}`,
                color: selId===g.id?(modal==="atend"?C.atend:C.par):C.muted,
              }}>
                G-{String(g.id).padStart(2,"0")}
                <span style={{ fontSize:9, marginLeft:5, opacity:0.7 }}>({g.fila.length})</span>
              </button>
            ))}
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={modal==="atend"?confirmarAtendimento:confirmarListar} style={{
              padding:"8px 20px", borderRadius:6, fontFamily:"monospace", fontSize:12,
              fontWeight:700, cursor:"pointer",
              background:(modal==="atend"?C.atend:C.par)+"33",
              border:`1px solid ${modal==="atend"?C.atend:C.par}`,
              color:modal==="atend"?C.atend:C.par,
            }}>{modal==="atend"?"CONFIRMAR ATENDIMENTO":"VER LISTA"}</button>
            <button onClick={()=>{setModal(null);setSelId(null);}} style={{
              padding:"8px 16px", borderRadius:6, fontFamily:"monospace", fontSize:12,
              cursor:"pointer", background:"transparent",
              border:`1px solid ${C.border}`, color:C.muted,
            }}>CANCELAR</button>
          </div>
        </div>
      )}

      {/* Painel de listagem de senhas de um guichê */}
      {viewGuiche && (
        <div style={{
          background:C.panel, border:`1px solid ${C.par}44`,
          borderRadius:10, padding:"14px 16px", marginBottom:14,
        }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
            <div style={{ fontSize:11, color:C.par, letterSpacing:1, fontWeight:700 }}>
              GUICHÊ {String(viewGuiche.id).padStart(2,"0")} — {viewGuiche.fila.length} SENHA(S) ATENDIDA(S)
            </div>
            <button onClick={()=>setViewId(null)} style={{
              padding:"3px 10px", borderRadius:5, fontFamily:"monospace", fontSize:10,
              cursor:"pointer", background:"transparent",
              border:`1px solid ${C.border}`, color:C.muted,
            }}>✕</button>
          </div>
          {viewGuiche.fila.length===0
            ? <div style={{ color:C.muted, fontSize:11, fontFamily:"monospace" }}>(nenhuma senha atendida)</div>
            : <div style={{ display:"flex", flexWrap:"wrap", gap:4 }}>
                {viewGuiche.fila.map((s,i)=>(
                  <span key={i} style={{
                    padding:"4px 10px", borderRadius:5, fontFamily:"monospace", fontSize:13,
                    background:C.atendDk+"88", border:`1px solid ${C.atend}44`, color:C.atend,
                  }}>{String(s).padStart(3,"0")}</span>
                ))}
              </div>
          }
        </div>
      )}

      {/* Fila de senhas geradas */}
      <div style={{ marginBottom:14 }}>
        <QueueViz label="senhasGeradas (aguardando)" items={sg.toArray()} color={C.senha} darkColor={C.senhaDk} />
      </div>

      {/* Guichês e suas filas */}
      {guiches.length > 0 && (
        <div style={{ marginBottom:14 }}>
          <div style={{ fontSize:10, color:C.muted, letterSpacing:2, marginBottom:8 }}>
            GUICHÊS E SENHAS ATENDIDAS
          </div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
            {guiches.map(g=>(
              <div key={g.id} style={{
                flex:"1 1 160px",
                background:C.guicheDk+"55", border:`1px solid ${C.guiche}44`,
                borderRadius:8, padding:"10px 12px",
              }}>
                <div style={{ fontSize:11, color:C.guiche, fontWeight:700,
                  fontFamily:"monospace", marginBottom:6, letterSpacing:1 }}>
                  GUICHÊ {String(g.id).padStart(2,"0")}
                  <span style={{ color:C.muted, fontWeight:400, marginLeft:6 }}>({g.fila.length})</span>
                </div>
                {g.fila.length===0
                  ? <div style={{ color:C.muted, fontSize:10, fontFamily:"monospace" }}>nenhuma senha</div>
                  : <div style={{ display:"flex", flexWrap:"wrap", gap:3 }}>
                      {g.fila.slice(0,8).map((s,i)=>(
                        <span key={i} style={{
                          padding:"2px 7px", borderRadius:4, fontSize:11, fontFamily:"monospace",
                          background:C.atendDk+"88", color:C.atend,
                          border:`1px solid ${C.atend}33`,
                        }}>{String(s).padStart(3,"0")}</span>
                      ))}
                      {g.fila.length>8 && <span style={{ fontSize:10, color:C.muted }}>+{g.fila.length-8}</span>}
                    </div>
                }
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ height:3, borderRadius:2, marginBottom:12, background:flashColor,
        transition:"background 0.1s", opacity:flash?1:0 }} />
      <Log lines={log} />
    </div>
  );
}

// ─── App raiz ─────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("v2");

  const tabs = [
    { id:"pilhas", label:"Pilhas (P1)"       },
    { id:"atend",  label:"Atendimento v1"    },
    { id:"v2",     label:"Atendimento v2.0 ★"},
  ];

  return (
    <div style={{
      minHeight:"100vh", background:C.bg, color:C.text,
      fontFamily:"'Courier New', monospace", padding:"20px 16px",
      boxSizing:"border-box",
    }}>
      <div style={{ maxWidth:860, margin:"0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:10, color:C.muted, letterSpacing:3, marginBottom:4 }}>
            ESTRUTURAS DE DADOS — C++
          </div>
          <h1 style={{ margin:0, fontSize:"clamp(16px,3.5vw,24px)", fontWeight:700, color:C.text }}>
            Pilhas · Filas · Sistema de Atendimento
          </h1>
          <div style={{ fontSize:11, color:C.muted, marginTop:3 }}>
            lista encadeada · vetor estático · vetor circular · multi-guichê (ponteiros)
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:6, marginBottom:20,
          borderBottom:`1px solid ${C.border}`, paddingBottom:0 }}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{
              padding:"8px 18px",
              background: tab===t.id ? C.panel : "transparent",
              border:`1px solid ${tab===t.id?C.border:"transparent"}`,
              borderBottom: tab===t.id?`2px solid ${t.id==="v2"?C.guiche:C.accent}`:`2px solid transparent`,
              borderRadius:"6px 6px 0 0",
              color: tab===t.id ? (t.id==="v2"?C.guiche:C.text) : C.muted,
              cursor:"pointer", fontFamily:"monospace",
              fontSize:12, fontWeight: tab===t.id?700:400,
              marginBottom:-1,
            }}>{t.label}</button>
          ))}
        </div>

        {tab==="pilhas" && <TabPilhas />}
        {tab==="atend"  && <TabAtendimento key="v1" />}
        {tab==="v2"     && <TabAtendimentoV2 key="v2" />}
      </div>
    </div>
  );
}
