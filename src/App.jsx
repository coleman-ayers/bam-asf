import { useState, useEffect, useCallback, useRef } from "react";

/* ═══════════════════════════════════════════════════════════
   ADAPTIVE SHOOTING FRAMEWORK — v4
   BAM Coaching Tools
   ═══════════════════════════════════════════════════════════ */

const C = {
  bg: "#080808", bg1: "#0f0f0f", bg2: "#161616", bg3: "#1c1c1c", bg4: "#222",
  bd: "#252525", bd2: "#333",
  gold: "#C9B97A", goldD: "#C9B97A14", goldB: "#e8d98a",
  wh: "#eeece4", wh2: "#aaa89e", wh3: "#666",
  red: "#d95f5f", redD: "#d95f5f14", redB: "#e87575",
  yellow: "#d4932a", yellowD: "#d4932a14",
  green: "#5aad6a", greenD: "#5aad6a14",
  blue: "#5b8fd4", blueD: "#5b8fd414",
};

const ZONE_COLOR  = { Red: C.red,    Yellow: C.yellow, Green: C.green };
const ZONE_BG     = { Red: C.redD,   Yellow: C.yellowD, Green: C.greenD };
const ZONE_BORDER = { Red: "#d95f5f44", Yellow: "#d4932a44", Green: "#5aad6a44" };

// ── Score definitions ─────────────────────────────────────────
const SCORES = {
  fluidity_l1: [
    { v:1, label:"Red fluidity",       color: C.red    },
    { v:2, label:"Yellow fluidity",    color: C.yellow },
    { v:3, label:"Green standstill",   color: C.green  },
    { v:4, label:"Dynamic fluidity",   color: C.gold   },
    { v:5, label:"Adaptive fluidity",  color: C.goldB  },
  ],
  mentality: [
    { v:1, label:"Complete non-shooter",   color: C.red    },
    { v:2, label:"Has rare streaks",       color: C.yellow },
    { v:3, label:"Lots of work to do",     color: C.yellow },
    { v:4, label:"Slightly inconsistent",  color: C.gold   },
    { v:5, label:"Elite shooter mentality",color: C.green  },
  ],
  adaptability_l1: [
    { v:1, label:"In the red zone",           color: C.red    },
    { v:2, label:"Robotic shooter",           color: C.yellow },
    { v:3, label:"Stationary adaptability",   color: C.yellow },
    { v:4, label:"Good shooter on the move",  color: C.gold   },
    { v:5, label:"Extreme adaptability",      color: C.green  },
  ],
  three: [
    { v:1, label:"1 — Needs work",  color: C.red    },
    { v:2, label:"2 — Developing",  color: C.yellow },
    { v:3, label:"3 — Proficient",  color: C.green  },
  ],
  five: [
    { v:1, label:"1", color: C.red    },
    { v:2, label:"2", color: C.yellow },
    { v:3, label:"3", color: C.yellow },
    { v:4, label:"4", color: C.gold   },
    { v:5, label:"5", color: C.green  },
  ],
};

const QUESTIONS = {
  1: [
    { id:"zone",           type:"zone",  label:"Overall Zone",    desc:"What zone is this player currently in?", section:"Zone" },
    { id:"recoord_hand",   type:"flag",  label:"Hand Placement",  desc:"Is hand placement in the red zone?", section:"Technical Flags" },
    { id:"recoord_fluidity",type:"flag", label:"Red Fluidity",    desc:"Is fluidity/sequencing in the red zone?", section:"Technical Flags" },
    { id:"recoord_base",   type:"flag",  label:"Base Alignment",  desc:"Is base alignment in the red zone?", section:"Technical Flags" },
    { id:"l1_fluidity",    type:"score", scores:"fluidity_l1",  label:"Fluidity",     desc:"Rate this player's overall shooting fluidity.", section:"Scores", autoFillFrom:"zone", autoFillMap:{ Red:1 } },
    { id:"l1_mentality",   type:"score", scores:"mentality",    label:"Mentality",    desc:"Rate this player's shooting mentality.", section:"Scores" },
    { id:"l1_adaptability",type:"score", scores:"adaptability_l1", label:"Adaptability", desc:"Rate this player's shooting adaptability.", section:"Scores" },
    { id:"eval_type",      type:"eval_type", label:"Eval Type",  desc:"How was this evaluation conducted?", section:"Context" },
    { id:"eval_date",      type:"date",  label:"Eval Date",      desc:"When did this evaluation take place?", section:"Context" },
    { id:"_notes",         type:"notes", label:"Session Notes",  desc:"Add context about this session (optional).", section:"Context" },
  ],
  2: [
    { id:"zone",           type:"zone",  label:"Overall Zone",    desc:"What zone is this player currently in?", section:"Zone" },
    { id:"recoord_hand",   type:"flag",  label:"Hand Placement",  desc:"Is hand placement in the red zone?", section:"Technical Flags" },
    { id:"recoord_fluidity",type:"flag", label:"Red Fluidity",    desc:"Is fluidity/sequencing in the red zone?", section:"Technical Flags" },
    { id:"recoord_base",   type:"flag",  label:"Base Alignment",  desc:"Is base alignment in the red zone?", section:"Technical Flags" },
    { id:"l2_static_fluidity",  type:"score", scores:"three",    label:"Static Fluidity",    desc:"General sequencing in a stationary setting.", section:"Fluidity", autoFillFrom:"zone", autoFillMap:{ Red:1 } },
    { id:"l2_dynamic_fluidity", type:"score", scores:"three",    label:"Dynamic Fluidity",   desc:"Fluidity while moving and off the dribble.", section:"Fluidity" },
    { id:"l2_arc",              type:"score", scores:"three",    label:"Arc",                desc:"Consistency and quality of shot arc.", section:"Fluidity" },
    { id:"l2_mentality",        type:"score", scores:"mentality",label:"Mentality",          desc:"Rate this player's shooting mentality.", section:"Mentality" },
    { id:"l2_consistency_chaos",type:"score", scores:"five",     label:"Consistency in Chaos",desc:"Ability to maintain form under pressure.", section:"Adaptability" },
    { id:"l2_adjusting_technique",type:"score",scores:"five",    label:"Adjusting Technique",desc:"Ability to adapt technique to imperfect conditions.", section:"Adaptability" },
    { id:"l2_cognitive_load",   type:"score", scores:"three",    label:"Cognitive Load",     desc:"How well does the player handle decisions while shooting?", section:"Cognitive & Tactical" },
    { id:"l2_finding_shots",    type:"score", scores:"three",    label:"Finding Shots",      desc:"Tactical ability to find and create shot opportunities.", section:"Cognitive & Tactical" },
    { id:"eval_type", type:"eval_type", label:"Eval Type", desc:"How was this evaluation conducted?", section:"Context" },
    { id:"eval_date", type:"date",  label:"Eval Date", desc:"When did this evaluation take place?", section:"Context" },
    { id:"_notes",    type:"notes", label:"Session Notes", desc:"Add context about this session (optional).", section:"Context" },
  ],
  3: [
    { id:"zone",           type:"zone",  label:"Overall Zone",    desc:"What zone is this player currently in?", section:"Zone" },
    { id:"recoord_hand",   type:"flag",  label:"Hand Placement",  desc:"Is hand placement in the red zone?", section:"Technical Flags" },
    { id:"recoord_fluidity",type:"flag", label:"Red Fluidity",    desc:"Is fluidity/sequencing in the red zone?", section:"Technical Flags" },
    { id:"recoord_base",   type:"flag",  label:"Base Alignment",  desc:"Is base alignment in the red zone?", section:"Technical Flags" },
    { id:"l3_general_sequencing",type:"score",scores:"three", label:"General Sequencing",   desc:"Overall sequencing and energy transfer.", section:"Fluidity", autoFillFrom:"zone", autoFillMap:{ Red:1 } },
    { id:"l3_dynamic_fluidity",  type:"score",scores:"three", label:"Dynamic Fluidity",     desc:"Fluidity while moving at speed.", section:"Fluidity" },
    { id:"l3_arc",               type:"score",scores:"three", label:"Arc",                  desc:"Consistency and quality of shot arc.", section:"Fluidity" },
    { id:"l3_ball_speed",        type:"score",scores:"three", label:"Ball Speed",           desc:"Speed of ball release and energy generation.", section:"Fluidity" },
    { id:"l3_range",             type:"score",scores:"three", label:"Range",                desc:"Effective shooting range with good form.", section:"Fluidity" },
    { id:"l3_catch_footwork",    type:"score",scores:"three", label:"Catch / Footwork Sync",desc:"Synchronization between catch and footwork.", section:"Fluidity" },
    { id:"l3_game_winner",  type:"score",scores:"mentality", label:"Game Winner Mentality", desc:"Assertiveness in high-pressure moments.", section:"Mentality" },
    { id:"l3_next_shot",    type:"score",scores:"mentality", label:"Next Shot Mentality",   desc:"Bounceback ability after a miss.", section:"Mentality" },
    { id:"l3_hunter",       type:"score",scores:"mentality", label:"Hunter Mentality",      desc:"Actively seeking shot opportunities.", section:"Mentality" },
    { id:"l3_pickups_hands",      type:"score",scores:"five", label:"Pickups / Hands",          desc:"Stability of hand placement during pickups.", section:"Adaptability" },
    { id:"l3_quiet_eye",          type:"score",scores:"five", label:"Quiet Eye",                desc:"Visual focus and target lock under pressure.", section:"Adaptability" },
    { id:"l3_footwork_stability", type:"score",scores:"five", label:"Footwork Stability",       desc:"Consistency of footwork across varied situations.", section:"Adaptability" },
    { id:"l3_footwork_adapt",     type:"score",scores:"five", label:"Footwork Adaptability",    desc:"Shooting from varied or imperfect footwork.", section:"Adaptability" },
    { id:"l3_lift_path",          type:"score",scores:"five", label:"Lift Path Adaptability",   desc:"Adjusting lift path from different catch points.", section:"Adaptability" },
    { id:"l3_translational",      type:"score",scores:"five", label:"Translational Adaptability",desc:"Accuracy while drifting laterally.", section:"Adaptability" },
    { id:"l3_rotational",         type:"score",scores:"five", label:"Rotational Adaptability",  desc:"Accuracy when rotating in the air.", section:"Adaptability" },
    { id:"l3_release",            type:"score",scores:"five", label:"Release Adaptability",     desc:"Varied release timings and heights.", section:"Adaptability" },
    { id:"l3_cognitive_load",  type:"score",scores:"three", label:"Cognitive Load",   desc:"Decision-making under defensive pressure.", section:"Cognitive & Tactical" },
    { id:"l3_finding_shots",   type:"score",scores:"three", label:"Finding Shots",    desc:"Tactical ability to find shot opportunities.", section:"Cognitive & Tactical" },
    { id:"eval_type", type:"eval_type", label:"Eval Type", desc:"How was this evaluation conducted?", section:"Context" },
    { id:"eval_date", type:"date",  label:"Eval Date", desc:"When did this evaluation take place?", section:"Context" },
    { id:"_notes",    type:"notes", label:"Session Notes", desc:"Add context about this session (optional).", section:"Context" },
  ],
};

// ── Utils ─────────────────────────────────────────────────────
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const getOpt = (key, val) => SCORES[key]?.find(s => s.v === val);
const fmtDate = d => d ? new Date(d).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}) : "—";
const daysSince = d => d ? Math.floor((Date.now()-new Date(d).getTime())/(864e5)) : null;

const getCoreKeys = lvl => ({
  fluidity:     lvl===1?"l1_fluidity":    lvl===2?"l2_static_fluidity":"l3_general_sequencing",
  mentality:    lvl===1?"l1_mentality":   lvl===2?"l2_mentality":      "l3_game_winner",
  adaptability: lvl===1?"l1_adaptability":lvl===2?"l2_consistency_chaos":"l3_pickups_hands",
});
const getCoreScoreKey = lvl => ({
  fluidity:     lvl===1?"fluidity_l1":"three",
  mentality:    "mentality",
  adaptability: lvl===1?"adaptability_l1":"five",
});
const getTopWeakness = evals => {
  if (!evals?.length) return null;
  const latest = evals[evals.length-1];
  const qs = QUESTIONS[latest.level].filter(q=>q.type==="score");
  let lowest=null, label=null;
  for (const q of qs) {
    const v = latest.answers[q.id];
    if (v!=null && (lowest===null||v<lowest)) { lowest=v; label=q.label; }
  }
  return label;
};
const getTrend = (evals, key) => {
  const valid = evals.filter(e=>e.answers[key]!=null);
  if (valid.length<2) return null;
  const p=valid[valid.length-2].answers[key], c=valid[valid.length-1].answers[key];
  return c>p?"up":c<p?"down":"same";
};
const hasDraft = (pid, lvl) => !!localStorage.getItem(`asf_draft_${pid}_${lvl}`);

// ── Design tokens ─────────────────────────────────────────────
const s = {
  app: { minHeight:"100vh", background:C.bg, color:C.wh, fontFamily:"'DM Mono','Courier New',monospace", display:"flex", flexDirection:"column" },
  hdr: { borderBottom:`1px solid ${C.bd}`, padding:"14px 28px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, background:C.bg, zIndex:30, backdropFilter:"blur(8px)" },
  logo: { fontFamily:"'Bebas Neue',sans-serif", fontSize:18, color:C.gold, letterSpacing:4 },
  pg: { flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"40px 20px" },
  card: { background:C.bg1, border:`1px solid ${C.bd}`, borderRadius:14, padding:"36px 40px", maxWidth:580, width:"100%" },
  bigT: { fontFamily:"'Bebas Neue',sans-serif", fontSize:32, color:C.gold, letterSpacing:3, marginBottom:4 },
  lbl: { fontSize:10, color:C.wh3, letterSpacing:2, textTransform:"uppercase", marginBottom:5, display:"block" },
  inp: { width:"100%", background:C.bg2, border:`1px solid ${C.bd}`, borderRadius:8, padding:"11px 13px", color:C.wh, fontSize:13, fontFamily:"'DM Mono',monospace", outline:"none", boxSizing:"border-box" },
  btn: { background:C.gold, color:"#080808", border:"none", borderRadius:8, padding:"11px 24px", fontFamily:"'Bebas Neue',sans-serif", fontSize:15, letterSpacing:2, cursor:"pointer", transition:"opacity 0.15s" },
  ghost: { background:"transparent", color:C.wh3, border:`1px solid ${C.bd}`, borderRadius:8, padding:"9px 16px", fontFamily:"'DM Mono',monospace", fontSize:11, cursor:"pointer", transition:"all 0.1s", letterSpacing:1 },
  warn: { background:C.redD, border:`1px solid ${C.red}44`, borderRadius:8, padding:"10px 13px", marginBottom:14, fontSize:12, color:C.red, lineHeight:1.6 },
  tag: (extra={}) => ({ display:"inline-block", fontSize:10, letterSpacing:2, textTransform:"uppercase", color:C.wh3, background:C.bg3, border:`1px solid ${C.bd}`, borderRadius:4, padding:"3px 9px", marginBottom:14, ...extra }),
  divider: { height:1, background:C.bd, margin:"18px 0" },
  nav: { display:"flex", gap:10, marginTop:24 },
};

// ── Toast ─────────────────────────────────────────────────────
function Toast({ msg, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2400); return ()=>clearTimeout(t); }, []);
  return (
    <div style={{ position:"fixed", bottom:28, left:"50%", transform:"translateX(-50%)", background:C.bg3, border:`1px solid ${C.bd2}`, borderRadius:10, padding:"12px 22px", fontSize:13, color:C.wh, zIndex:200, display:"flex", alignItems:"center", gap:10, boxShadow:"0 8px 32px #00000088" }}>
      <span style={{ color:C.green }}>✓</span> {msg}
    </div>
  );
}

// ── Confirm Modal ─────────────────────────────────────────────
function Confirm({ msg, onConfirm, onCancel }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"#00000090", zIndex:300, display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ background:C.bg1, border:`1px solid ${C.bd2}`, borderRadius:12, padding:"28px 32px", maxWidth:360, width:"90%" }}>
        <div style={{ fontSize:14, color:C.wh, lineHeight:1.7, marginBottom:22 }}>{msg}</div>
        <div style={{ display:"flex", gap:10 }}>
          <button style={{ ...s.ghost, flex:1 }} onClick={onCancel}>Cancel</button>
          <button style={{ ...s.btn, flex:1, background:C.red, letterSpacing:1, fontSize:13 }} onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ── Micro ─────────────────────────────────────────────────────
const ZonePill = ({ zone }) => zone ? (
  <span style={{ background:ZONE_BG[zone], color:ZONE_COLOR[zone], border:`1px solid ${ZONE_BORDER[zone]}`, borderRadius:4, padding:"2px 8px", fontSize:10, letterSpacing:1 }}>{zone.toUpperCase()}</span>
) : <span style={{ color:C.wh3, fontSize:11 }}>—</span>;

const Trend = ({ dir }) => (!dir||dir==="same") ? null : (
  <span style={{ color:dir==="up"?C.green:C.red, fontSize:11, marginLeft:4 }}>{dir==="up"?"↑":"↓"}</span>
);

// ── Dashboard ─────────────────────────────────────────────────
function Dashboard({ players, setPlayers, onAdd, onSelectPlayer }) {
  const [search, setSearch]       = useState("");
  const [filterZone, setFilterZone] = useState("All");
  const [sortBy, setSortBy]       = useState("name");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName]   = useState("");
  const [confirm, setConfirm]     = useState(null);
  const [toast, setToast]         = useState(null);
  const editRef = useRef(null);

  useEffect(() => { if (editRef.current) editRef.current.focus(); }, [editingId]);

  const startEdit = (p, e) => { e.stopPropagation(); setEditingId(p.id); setEditName(p.name); };
  const saveEdit  = (id) => {
    if (!editName.trim()) return;
    setPlayers(prev => prev.map(p => p.id===id ? {...p,name:editName.trim()} : p));
    setEditingId(null);
    setToast("Player renamed.");
  };

  const deletePlayer = (id) => {
    setPlayers(prev => prev.filter(p => p.id!==id));
    setConfirm(null);
    setToast("Player deleted.");
  };

  const getZone = p => p.evals?.[p.evals.length-1]?.answers?.zone;
  const getFluidity = p => {
    const e = p.evals?.[p.evals.length-1]; if (!e) return -1;
    return e.answers[getCoreKeys(e.level).fluidity] ?? -1;
  };

  const filtered = players
    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    .filter(p => filterZone==="All" || getZone(p)===filterZone)
    .sort((a,b) => {
      if (sortBy==="name") return a.name.localeCompare(b.name);
      if (sortBy==="fluidity") return getFluidity(b)-getFluidity(a);
      if (sortBy==="zone") { const o={Red:0,Yellow:1,Green:2}; return (o[getZone(a)]??3)-(o[getZone(b)]??3); }
      return 0;
    });

  const attentionCount = players.filter(p=>p.needsAttention).length;
  const cols = "2fr 1fr 1fr 2fr 80px 44px";

  return (
    <div style={{ flex:1, padding:"28px 32px" }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:22 }}>
        <div>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:28, color:C.gold, letterSpacing:3 }}>ASF ROSTER</div>
          <div style={{ fontSize:11, color:C.wh3 }}>
            {players.length} player{players.length!==1?"s":""}
            {attentionCount>0 && <span style={{ color:C.red, marginLeft:12 }}>⚠ {attentionCount} flagged</span>}
          </div>
        </div>
        <button style={s.btn} onClick={onAdd}>+ ADD PLAYER</button>
      </div>

      {/* Filters */}
      <div style={{ display:"flex", gap:8, marginBottom:18, flexWrap:"wrap", alignItems:"center" }}>
        <input style={{ ...s.inp, width:200, padding:"8px 12px", fontSize:12 }} placeholder="Search players..." value={search} onChange={e=>setSearch(e.target.value)} />
        {["All","Red","Yellow","Green"].map(z => (
          <button key={z} onClick={()=>setFilterZone(z)} style={{ ...s.ghost, fontSize:10, padding:"6px 12px", borderColor:filterZone===z?(z==="All"?C.gold:ZONE_COLOR[z]):C.bd, color:filterZone===z?(z==="All"?C.gold:ZONE_COLOR[z]):C.wh3 }}>
            {z}
          </button>
        ))}
        <select value={sortBy} onChange={e=>setSortBy(e.target.value)} style={{ ...s.ghost, background:C.bg2, fontSize:10, padding:"6px 10px" }}>
          <option value="name">Name</option>
          <option value="fluidity">Fluidity ↓</option>
          <option value="zone">Zone</option>
        </select>
      </div>

      {/* Table */}
      {players.length===0 ? (
        <div style={{ textAlign:"center", padding:"72px 0", border:`1px dashed ${C.bd}`, borderRadius:12 }}>
          <div style={{ fontSize:28, marginBottom:10 }}>🏀</div>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:20, letterSpacing:2, color:C.wh3, marginBottom:6 }}>NO PLAYERS YET</div>
          <div style={{ fontSize:12, color:C.wh3 }}>Add your first player to begin.</div>
        </div>
      ) : (
        <div style={{ border:`1px solid ${C.bd}`, borderRadius:12, overflow:"hidden" }}>
          <div style={{ display:"grid", gridTemplateColumns:cols, background:C.bg2, padding:"9px 18px", borderBottom:`1px solid ${C.bd}` }}>
            {["Player","Zone","Level","Weakness","Last Eval",""].map(h => (
              <div key={h} style={{ fontSize:10, letterSpacing:2, textTransform:"uppercase", color:C.wh3 }}>{h}</div>
            ))}
          </div>
          {filtered.map((p,i) => {
            const latest = p.evals?.[p.evals.length-1];
            const zone = latest?.answers?.zone;
            const days = daysSince(latest?.answers?.eval_date || latest?.date);
            return (
              <div key={p.id} style={{ borderBottom:i<filtered.length-1?`1px solid ${C.bd}`:"none", background:p.needsAttention?"#d95f5f06":"transparent", borderLeft:p.needsAttention?`3px solid ${C.red}`:"3px solid transparent" }}>
                <div
                  onClick={()=>onSelectPlayer(p)}
                  style={{ display:"grid", gridTemplateColumns:cols, padding:"12px 18px", cursor:"pointer", transition:"background 0.1s", alignItems:"center" }}
                  onMouseEnter={e=>e.currentTarget.style.background=C.bg2}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                >
                  {/* Name cell — editable */}
                  <div style={{ display:"flex", alignItems:"center", gap:8 }} onClick={e=>e.stopPropagation()}>
                    {p.needsAttention && <span style={{ color:C.red, fontSize:10 }}>⚠</span>}
                    {editingId===p.id ? (
                      <input
                        ref={editRef}
                        style={{ ...s.inp, padding:"4px 8px", fontSize:13, width:"100%" }}
                        value={editName}
                        onChange={e=>setEditName(e.target.value)}
                        onKeyDown={e=>{ if(e.key==="Enter") saveEdit(p.id); if(e.key==="Escape") setEditingId(null); }}
                        onBlur={()=>saveEdit(p.id)}
                      />
                    ) : (
                      <span style={{ fontSize:13, color:C.wh, cursor:"text" }} onDoubleClick={e=>startEdit(p,e)} title="Double-click to rename">{p.name}</span>
                    )}
                  </div>
                  <div onClick={()=>onSelectPlayer(p)}><ZonePill zone={zone} /></div>
                  <div style={{ fontSize:12, color:C.wh3 }} onClick={()=>onSelectPlayer(p)}>{latest?`L${latest.level}`:"—"}</div>
                  <div style={{ fontSize:11, color:getTopWeakness(p.evals)?C.yellow:C.wh3 }} onClick={()=>onSelectPlayer(p)}>{getTopWeakness(p.evals)||"—"}</div>
                  <div style={{ fontSize:11, color:C.wh3 }} onClick={()=>onSelectPlayer(p)}>{days!=null?`${days}d ago`:"—"}</div>
                  <div style={{ display:"flex", gap:4 }}>
                    <button onClick={e=>{e.stopPropagation();startEdit(p,e);}} style={{ ...s.ghost, padding:"4px 8px", fontSize:10, borderColor:"transparent", color:C.wh3 }} title="Rename">✎</button>
                    <button onClick={e=>{e.stopPropagation();setConfirm(p.id);}} style={{ ...s.ghost, padding:"4px 8px", fontSize:10, borderColor:"transparent", color:C.wh3 }} title="Delete">✕</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {confirm && (
        <Confirm
          msg="Permanently delete this player and all their evaluation data? This cannot be undone."
          onConfirm={()=>deletePlayer(confirm)}
          onCancel={()=>setConfirm(null)}
        />
      )}
      {toast && <Toast msg={toast} onDone={()=>setToast(null)} />}
    </div>
  );
}

// ── Player Profile ─────────────────────────────────────────────
function PlayerProfile({ playerId, allPlayers, setPlayers, onClose, onStartEval }) {
  const [tab, setTab]         = useState("overview");
  const [compareA, setCompareA] = useState(null);
  const [compareB, setCompareB] = useState(null);
  const [notes, setNotes]     = useState("");
  const [copied, setCopied]   = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast]     = useState(null);

  const p = allPlayers.find(pl=>pl.id===playerId);
  useEffect(()=>{ if (p) setNotes(p.notes||""); },[playerId]);
  if (!p) return null;

  const evals = p.evals||[];
  const latest = evals[evals.length-1];
  const completedLevels = [...new Set(evals.map(e=>e.level))];
  const maxDone = completedLevels.length ? Math.max(...completedLevels) : 0;
  const coreKeys = latest ? getCoreKeys(latest.level) : {};
  const coreSkKeys = latest ? getCoreScoreKey(latest.level) : {};

  const saveNotes = val => {
    setNotes(val);
    setPlayers(prev=>prev.map(pl=>pl.id===p.id?{...pl,notes:val}:pl));
  };
  const toggleAttention = () => {
    setPlayers(prev=>prev.map(pl=>pl.id===p.id?{...pl,needsAttention:!pl.needsAttention}:pl));
  };
  const deleteEval = (idx) => {
    setPlayers(prev=>prev.map(pl=>pl.id===p.id?{...pl,evals:pl.evals.filter((_,i)=>i!==idx)}:pl));
    setConfirm(null);
    setToast("Evaluation deleted.");
  };
  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.href.split("?")[0]}?player=${p.id}`);
    setCopied(true); setTimeout(()=>setCopied(false),2000);
  };

  const CoreCard = ({ title, metricKey, scoresKey }) => {
    const val = latest?.answers?.[metricKey];
    const opt = getOpt(scoresKey, val);
    const trend = getTrend(evals, metricKey);
    return (
      <div style={{ background:C.bg2, border:`1px solid ${C.bd}`, borderRadius:10, padding:"13px 16px", flex:1 }}>
        <div style={{ fontSize:10, letterSpacing:2, textTransform:"uppercase", color:C.wh3, marginBottom:7 }}>{title}</div>
        {opt ? (
          <>
            <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:2 }}>
              <div style={{ width:7,height:7,borderRadius:"50%",background:opt.color }} />
              <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:22, color:opt.color, letterSpacing:1 }}>{opt.v}</span>
              <Trend dir={trend} />
            </div>
            <div style={{ fontSize:10, color:C.wh3 }}>{opt.label}</div>
          </>
        ) : <div style={{ fontSize:12,color:C.wh3 }}>—</div>}
      </div>
    );
  };

  // Full score breakdown for a given eval
  const ScoreBreakdown = ({ ev }) => {
    if (!ev) return null;
    const qs = QUESTIONS[ev.level].filter(q=>q.type==="score");
    const sections = [...new Set(qs.map(q=>q.section))];
    return (
      <div>
        {sections.map(sec => (
          <div key={sec} style={{ marginBottom:16 }}>
            <div style={{ fontSize:10, letterSpacing:2, textTransform:"uppercase", color:C.wh3, marginBottom:8 }}>{sec}</div>
            {qs.filter(q=>q.section===sec).map(q => {
              const val = ev.answers[q.id];
              const opt = getOpt(q.scores, val);
              return (
                <div key={q.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"7px 0", borderBottom:`1px solid ${C.bd}` }}>
                  <span style={{ fontSize:12, color:C.wh2 }}>{q.label}</span>
                  {opt ? (
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <div style={{ width:6,height:6,borderRadius:"50%",background:opt.color }} />
                      <span style={{ fontSize:12, color:opt.color }}>{opt.v} — {opt.label}</span>
                    </div>
                  ) : <span style={{ fontSize:12,color:C.wh3 }}>—</span>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  // Compare tab
  const CompareView = () => {
    if (evals.length<2) return <div style={{ textAlign:"center", padding:"32px", color:C.wh3, fontSize:13 }}>Need at least 2 evaluations to compare.</div>;
    const opts = evals.map((e,i)=>({ label:`L${e.level} · ${fmtDate(e.answers?.eval_date||e.date)}`, index:i }));
    const idxA = compareA ?? evals.length-2;
    const idxB = compareB ?? evals.length-1;
    const evA = evals[idxA], evB = evals[idxB];
    const allQs = QUESTIONS[Math.max(evA.level,evB.level)].filter(q=>q.type==="score");
    return (
      <div>
        <div style={{ display:"flex", gap:10, marginBottom:18 }}>
          {[{label:"Eval A",val:idxA,set:setCompareA},{label:"Eval B",val:idxB,set:setCompareB}].map(({label,val,set})=>(
            <div key={label} style={{ flex:1 }}>
              <div style={s.lbl}>{label}</div>
              <select style={{ ...s.ghost, width:"100%", background:C.bg2, fontSize:12, padding:"8px 10px" }} value={val} onChange={e=>set(Number(e.target.value))}>
                {opts.map(o=><option key={o.index} value={o.index}>{o.label}</option>)}
              </select>
            </div>
          ))}
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr 60px", padding:"7px 0", borderBottom:`1px solid ${C.bd}` }}>
          {["Metric","A","B","Δ"].map(h=><div key={h} style={{ fontSize:10,letterSpacing:2,textTransform:"uppercase",color:C.wh3 }}>{h}</div>)}
        </div>
        {allQs.map(q => {
          const vA=evA.answers[q.id], vB=evB.answers[q.id];
          const diff = vA!=null&&vB!=null ? vB-vA : null;
          return (
            <div key={q.id} style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr 60px", padding:"9px 0", borderBottom:`1px solid ${C.bd}`, alignItems:"center" }}>
              <span style={{ fontSize:12,color:C.wh2 }}>{q.label}</span>
              <span style={{ fontSize:12,color:getOpt(q.scores,vA)?.color||C.wh3 }}>{vA??'—'}</span>
              <span style={{ fontSize:12,color:getOpt(q.scores,vB)?.color||C.wh3 }}>{vB??'—'}</span>
              <span style={{ fontSize:12,color:diff==null?C.wh3:diff>0?C.green:diff<0?C.red:C.wh3 }}>
                {diff==null?"—":diff>0?`+${diff}`:diff===0?"=":diff}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div style={{ position:"fixed", top:0, right:0, width:500, height:"100vh", background:C.bg1, borderLeft:`1px solid ${C.bd}`, zIndex:100, overflowY:"auto", display:"flex", flexDirection:"column" }}>
      {/* Header */}
      <div style={{ padding:"16px 20px", borderBottom:`1px solid ${C.bd}`, position:"sticky", top:0, background:C.bg1, zIndex:10 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
          <div>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:22, color:C.gold, letterSpacing:2 }}>{p.name.toUpperCase()}</div>
            <div style={{ fontSize:10, color:C.wh3, letterSpacing:1 }}>
              {evals.length} EVAL{evals.length!==1?"S":""}
              {latest && <> · L{latest.level} · {daysSince(latest.answers?.eval_date||latest.date)}d ago</>}
              {latest?.answers?.eval_type && <> · {latest.answers.eval_type}</>}
            </div>
          </div>
          <div style={{ display:"flex", gap:6 }}>
            <button onClick={toggleAttention} style={{ ...s.ghost, fontSize:10, padding:"5px 10px", borderColor:p.needsAttention?C.red:C.bd, color:p.needsAttention?C.red:C.wh3 }}>
              {p.needsAttention?"⚠ Flagged":"⚠ Flag"}
            </button>
            <button style={{ ...s.ghost, padding:"5px 10px" }} onClick={onClose}>✕</button>
          </div>
        </div>
        <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
          {["overview","scores","compare","notes"].map(t=>(
            <button key={t} onClick={()=>setTab(t)} style={{ ...s.ghost, fontSize:10, padding:"5px 12px", borderColor:tab===t?C.gold:C.bd, color:tab===t?C.gold:C.wh3, textTransform:"uppercase", letterSpacing:1 }}>{t}</button>
          ))}
        </div>
      </div>

      <div style={{ padding:"20px", flex:1 }}>

        {/* ── OVERVIEW ── */}
        {tab==="overview" && <>
          {latest?.answers?.zone && (
            <div style={{ marginBottom:18 }}>
              <div style={s.tag()}>Zone</div>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ width:10,height:10,borderRadius:"50%",background:ZONE_COLOR[latest.answers.zone] }} />
                <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:18, color:ZONE_COLOR[latest.answers.zone], letterSpacing:2 }}>{latest.answers.zone.toUpperCase()} ZONE</span>
                <Trend dir={getTrend(evals,"zone")} />
              </div>
            </div>
          )}

          {latest && (
            <div style={{ marginBottom:18 }}>
              <div style={s.tag()}>Core Metrics</div>
              <div style={{ display:"flex", gap:8 }}>
                <CoreCard title="Fluidity"     metricKey={coreKeys.fluidity}     scoresKey={coreSkKeys.fluidity} />
                <CoreCard title="Mentality"    metricKey={coreKeys.mentality}    scoresKey={coreSkKeys.mentality} />
                <CoreCard title="Adaptability" metricKey={coreKeys.adaptability} scoresKey={coreSkKeys.adaptability} />
              </div>
            </div>
          )}

          {latest && (latest.answers.recoord_hand||latest.answers.recoord_fluidity||latest.answers.recoord_base) && (
            <div style={{ marginBottom:18 }}>
              <div style={s.tag()}>Re-Coord Flags</div>
              <div style={s.warn}>
                ⚠ {[latest.answers.recoord_hand&&"Hand Placement",latest.answers.recoord_fluidity&&"Red Fluidity",latest.answers.recoord_base&&"Base Alignment"].filter(Boolean).join(", ")}
              </div>
            </div>
          )}

          {getTopWeakness(evals) && (
            <div style={{ marginBottom:18 }}>
              <div style={s.tag()}>Top Weakness</div>
              <div style={{ background:C.yellowD, border:`1px solid ${C.yellow}33`, borderRadius:8, padding:"10px 13px", fontSize:13, color:C.yellow }}>{getTopWeakness(evals)}</div>
            </div>
          )}

          {latest?.answers?._notes && (
            <div style={{ marginBottom:18 }}>
              <div style={s.tag()}>Last Session Note</div>
              <div style={{ fontSize:13, color:C.wh2, lineHeight:1.7, fontStyle:"italic" }}>"{latest.answers._notes}"</div>
            </div>
          )}

          {/* Eval history */}
          {evals.length>0 && (
            <div style={{ marginBottom:18 }}>
              <div style={s.tag()}>Eval History</div>
              {[...evals].reverse().map((e,ri) => {
                const realIdx = evals.length-1-ri;
                return (
                  <div key={ri} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"9px 0", borderBottom:`1px solid ${C.bd}` }}>
                    <div>
                      <div style={{ fontSize:13, color:C.wh }}>L{e.level} · {e.answers?.eval_type||"In-person"}</div>
                      {e.answers?._notes && <div style={{ fontSize:11, color:C.wh3, marginTop:2 }}>"{e.answers._notes}"</div>}
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <div style={{ textAlign:"right" }}>
                        <div style={{ fontSize:11, color:C.wh3 }}>{fmtDate(e.answers?.eval_date||e.date)}</div>
                        <ZonePill zone={e.answers?.zone} />
                      </div>
                      <button onClick={()=>setConfirm(realIdx)} style={{ ...s.ghost, padding:"3px 7px", fontSize:10, color:C.wh3, borderColor:"transparent" }}>✕</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Dev plan */}
          <div style={{ marginBottom:18 }}>
            <div style={s.tag()}>Development Plan</div>
            <div style={{ background:C.bg2, border:`1px dashed ${C.bd}`, borderRadius:8, padding:"18px", textAlign:"center" }}>
              <div style={{ fontSize:16, marginBottom:5 }}>⚡</div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:14, letterSpacing:2, color:C.wh3, marginBottom:5 }}>AI PLAN COMING SOON</div>
              <div style={{ fontSize:11, color:C.wh3, lineHeight:1.6 }}>Complete evaluations to unlock a personalized plan generated from this player's ASF data.</div>
            </div>
          </div>

          {/* Levels */}
          <div style={{ marginBottom:18 }}>
            <div style={s.tag()}>Evaluation Levels</div>
            {[1,2,3].map(l => {
              const done = completedLevels.includes(l);
              const locked = !done && completedLevels.some(cl=>cl>l);
              const draftExists = hasDraft(p.id, l);
              return (
                <div key={l} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 0", borderBottom:`1px solid ${C.bd}` }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:24,height:24,borderRadius:"50%",background:done?C.goldD:C.bg3,border:`1px solid ${done?C.gold:C.bd}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:done?C.gold:C.wh3 }}>
                      {done?"✓":l}
                    </div>
                    <div>
                      <div style={{ fontSize:12,color:locked?C.wh3:C.wh }}>Level {l} — {["Starter","Intermediate","Advanced"][l-1]}</div>
                      {draftExists && !done && <div style={{ fontSize:10, color:C.gold, marginTop:1 }}>● Draft in progress</div>}
                      {locked && <div style={{ fontSize:10,color:C.wh3,marginTop:1 }}>Locked — higher level completed</div>}
                    </div>
                  </div>
                  {!locked && (
                    <button
                      style={{ ...s.ghost, fontSize:10, padding:"5px 12px", borderColor:done?C.gold:draftExists?C.gold:C.bd, color:done?C.gold:draftExists?C.gold:C.wh3 }}
                      onClick={()=>onStartEval(p,l,done)}
                    >
                      {done?"EDIT":draftExists?"RESUME":"START"}
                    </button>
                  )}
                  {locked && <div style={{ fontSize:10,color:C.wh3 }}>🔒</div>}
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div style={{ display:"flex", gap:8 }}>
            <button style={{ ...s.ghost, flex:1, fontSize:10 }} onClick={copyLink}>{copied?"✓ COPIED":"🔗 COPY LINK"}</button>
            <button style={{ ...s.ghost, flex:1, fontSize:10 }} onClick={()=>window.print()}>🖨 PRINT / PDF</button>
          </div>
        </>}

        {/* ── SCORES ── */}
        {tab==="scores" && <>
          <div style={s.tag()}>Full Score Breakdown</div>
          {!latest ? (
            <div style={{ color:C.wh3, fontSize:13 }}>No evaluations yet.</div>
          ) : (
            <>
              <div style={{ fontSize:11,color:C.wh3,marginBottom:14 }}>Showing most recent: L{latest.level} · {fmtDate(latest.answers?.eval_date||latest.date)}</div>
              <ScoreBreakdown ev={latest} />
            </>
          )}
        </>}

        {/* ── COMPARE ── */}
        {tab==="compare" && <>
          <div style={s.tag()}>Compare Evaluations</div>
          <CompareView />
        </>}

        {/* ── NOTES ── */}
        {tab==="notes" && <>
          <div style={s.tag()}>Coach Notes</div>
          <div style={{ fontSize:11,color:C.wh3,marginBottom:10,lineHeight:1.6 }}>Ongoing notes about this player — separate from session eval notes.</div>
          <textarea
            value={notes}
            onChange={e=>saveNotes(e.target.value)}
            placeholder="Development focus, observations, context..."
            style={{ ...s.inp, minHeight:260, resize:"vertical", lineHeight:1.7, fontSize:12 }}
          />
        </>}
      </div>

      {confirm!==null && (
        <Confirm
          msg="Permanently delete this evaluation? This cannot be undone."
          onConfirm={()=>deleteEval(confirm)}
          onCancel={()=>setConfirm(null)}
        />
      )}
      {toast && <Toast msg={toast} onDone={()=>setToast(null)} />}
    </div>
  );
}

// ── Add Player ────────────────────────────────────────────────
function AddPlayerView({ onBack, onSave }) {
  const [name, setName] = useState("");
  return (
    <div style={s.pg}>
      <div style={s.card}>
        <div style={s.tag()}>New Player</div>
        <div style={s.bigT}>ADD PLAYER</div>
        <div style={{ fontSize:12,color:C.wh3,marginBottom:22,lineHeight:1.6 }}>Enter the player's name to begin their ASF evaluation profile.</div>
        <label style={s.lbl}>Full Name</label>
        <input style={s.inp} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Marcus Johnson" onKeyDown={e=>e.key==="Enter"&&name&&onSave({id:uid(),name,evals:[],notes:""})} autoFocus />
        <div style={s.nav}>
          <button style={s.ghost} onClick={onBack}>BACK</button>
          <button style={{ ...s.btn, flex:1, opacity:name?1:0.4 }} disabled={!name} onClick={()=>onSave({id:uid(),name,evals:[],notes:""})}>CONTINUE →</button>
        </div>
      </div>
    </div>
  );
}

// ── Level Select ──────────────────────────────────────────────
function LevelSelectView({ player, onBack, onSelect }) {
  const evals = player.evals||[];
  const completedLevels = [...new Set(evals.map(e=>e.level))];
  const levels = [
    {n:1,title:"Starter",     desc:"3 core scores. Best for initial evaluation.",                  qs:10},
    {n:2,title:"Intermediate",desc:"8 scores — Fluidity, Mentality, Adaptability, Cognitive.",     qs:15},
    {n:3,title:"Advanced",    desc:"Full 20-metric deep dive. For advanced shooters only.",          qs:23},
  ];
  return (
    <div style={s.pg}>
      <div style={s.card}>
        <div style={{ background:C.bg2, border:`1px solid ${C.bd}`, borderRadius:8, padding:"9px 14px", marginBottom:20, display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:18, color:C.gold, letterSpacing:2 }}>{player.name}</div>
        </div>
        <div style={s.tag()}>Evaluation Setup</div>
        <div style={s.bigT}>SELECT LEVEL</div>
        <div style={{ fontSize:12,color:C.wh3,marginBottom:20,lineHeight:1.6 }}>Any level can be started fresh. If a higher level is completed, lower levels are locked to edit-only.</div>
        {levels.map(l => {
          const done = completedLevels.includes(l.n);
          const locked = !done && completedLevels.some(cl=>cl>l.n);
          const draftExists = hasDraft(player.id, l.n);
          return (
            <div
              key={l.n}
              onClick={()=>!locked&&onSelect(l.n,done)}
              style={{ background:done?C.goldD:C.bg2, border:`1px solid ${done?C.gold:locked?C.bd:C.bd}`, borderRadius:10, padding:"15px 18px", marginBottom:8, cursor:locked?"not-allowed":"pointer", opacity:locked?0.4:1, transition:"all 0.12s" }}
              onMouseEnter={e=>{ if(!locked) e.currentTarget.style.borderColor=done?C.goldB:C.bd2; }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor=done?C.gold:C.bd; }}
            >
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:22, color:done?C.gold:C.wh3, width:30 }}>{done?"✓":`L${l.n}`}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13,color:C.wh,marginBottom:2 }}>{l.title} · {l.qs} questions</div>
                  <div style={{ fontSize:11,color:C.wh3,lineHeight:1.5 }}>{l.desc}</div>
                  {draftExists&&!done && <div style={{ fontSize:10,color:C.gold,marginTop:3 }}>● Resume draft</div>}
                  {locked && <div style={{ fontSize:10,color:C.wh3,marginTop:3 }}>🔒 Higher level completed — edit only</div>}
                </div>
                <div style={{ fontSize:11,color:done?C.gold:draftExists?C.gold:C.wh3 }}>
                  {locked?"":done?"EDIT ›":draftExists?"RESUME ›":"START ›"}
                </div>
              </div>
            </div>
          );
        })}
        <div style={s.nav}><button style={s.ghost} onClick={onBack}>BACK</button></div>
      </div>
    </div>
  );
}

// ── Eval Confirmation ─────────────────────────────────────────
function EvalConfirmView({ player, level, answers, onEdit, onSave }) {
  const qs = QUESTIONS[level].filter(q=>q.type==="score");
  const sections = [...new Set(qs.map(q=>q.section))];
  const zone = answers.zone;

  return (
    <div style={s.pg}>
      <div style={{ ...s.card, maxWidth:640 }}>
        <div style={{ background:C.bg2, border:`1px solid ${C.bd}`, borderRadius:8, padding:"9px 14px", marginBottom:20, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:18, color:C.gold, letterSpacing:2 }}>{player.name}</div>
          <div style={{ fontSize:11, color:C.wh3 }}>Level {level} Review</div>
        </div>

        <div style={s.tag()}>Review Before Saving</div>
        <div style={s.bigT}>CONFIRM EVAL</div>
        <div style={{ fontSize:12,color:C.wh3,marginBottom:22,lineHeight:1.6 }}>Review your scores before finalizing. Go back to make any changes.</div>

        {/* Zone */}
        {zone && (
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:18, padding:"11px 14px", background:ZONE_BG[zone], border:`1px solid ${ZONE_BORDER[zone]}`, borderRadius:8 }}>
            <div style={{ width:9,height:9,borderRadius:"50%",background:ZONE_COLOR[zone] }} />
            <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:16, color:ZONE_COLOR[zone], letterSpacing:2 }}>{zone.toUpperCase()} ZONE</span>
            {answers.eval_type && <span style={{ marginLeft:"auto", fontSize:11, color:C.wh3 }}>{answers.eval_type}</span>}
            {answers.eval_date && <span style={{ fontSize:11, color:C.wh3 }}>{fmtDate(answers.eval_date)}</span>}
          </div>
        )}

        {/* Flags */}
        {(answers.recoord_hand||answers.recoord_fluidity||answers.recoord_base) && (
          <div style={{ ...s.warn, marginBottom:18 }}>
            ⚠ Re-coord flags: {[answers.recoord_hand&&"Hand Placement",answers.recoord_fluidity&&"Red Fluidity",answers.recoord_base&&"Base Alignment"].filter(Boolean).join(", ")}
          </div>
        )}

        {/* Scores */}
        {sections.map(sec => (
          <div key={sec} style={{ marginBottom:14 }}>
            <div style={{ fontSize:10,letterSpacing:2,textTransform:"uppercase",color:C.wh3,marginBottom:8 }}>{sec}</div>
            {qs.filter(q=>q.section===sec).map(q => {
              const opt = getOpt(q.scores, answers[q.id]);
              return (
                <div key={q.id} style={{ display:"flex", justifyContent:"space-between", padding:"7px 0", borderBottom:`1px solid ${C.bd}` }}>
                  <span style={{ fontSize:12,color:C.wh2 }}>{q.label}</span>
                  {opt ? (
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <div style={{ width:6,height:6,borderRadius:"50%",background:opt.color }} />
                      <span style={{ fontSize:12,color:opt.color }}>{opt.v} — {opt.label}</span>
                    </div>
                  ) : <span style={{ fontSize:12,color:C.wh3 }}>—</span>}
                </div>
              );
            })}
          </div>
        ))}

        {answers._notes && (
          <div style={{ marginBottom:18, padding:"10px 12px", background:C.bg2, borderRadius:8, fontSize:12, color:C.wh2, fontStyle:"italic", lineHeight:1.6 }}>
            "{answers._notes}"
          </div>
        )}

        <div style={s.nav}>
          <button style={s.ghost} onClick={onEdit}>← EDIT ANSWERS</button>
          <button style={{ ...s.btn, flex:1 }} onClick={onSave}>SAVE EVAL ✓</button>
        </div>
      </div>
    </div>
  );
}

// ── Wizard ────────────────────────────────────────────────────
function WizardView({ player, level, isEdit, onBack, onComplete }) {
  const questions = QUESTIONS[level];
  const existingEval = player.evals?.find(e=>e.level===level);

  const [answers, setAnswers] = useState(()=>{
    const draft = localStorage.getItem(`asf_draft_${player.id}_${level}`);
    if (draft) return JSON.parse(draft);
    if (isEdit&&existingEval) return { ...existingEval.answers };
    return {};
  });
  const [step, setStep] = useState(0);
  const [confirming, setConfirming] = useState(false);

  const q = questions[step];
  const pct = (step/questions.length)*100;
  const isLast = step===questions.length-1;
  const prevSection = step>0?questions[step-1].section:null;
  const sectionChanged = q.section!==prevSection;
  const recoordFlagged = step>=4&&(answers.recoord_hand||answers.recoord_fluidity||answers.recoord_base);
  const hasAutoFill = q?.autoFillFrom&&answers[q.autoFillFrom]==="Red"&&answers[q.id]===1;

  useEffect(()=>{
    localStorage.setItem(`asf_draft_${player.id}_${level}`, JSON.stringify(answers));
  },[answers,player.id,level]);

  const setAnswer = useCallback((id,val)=>{
    setAnswers(prev=>{
      const next={...prev,[id]:val};
      if (id==="zone"&&val==="Red") {
        const af=questions.find(q=>q.autoFillFrom==="zone");
        if (af) next[af.id]=1;
      }
      return next;
    });
  },[questions]);

  const canAdvance = () => {
    if (q.type==="flag"||q.type==="notes") return true;
    if (q.type==="date") return true;
    if (q.type==="eval_type") return true;
    return answers[q.id]!==undefined;
  };

  const handleNext = () => {
    if (isLast) setConfirming(true);
    else setStep(s=>s+1);
  };

  const handleSave = () => {
    localStorage.removeItem(`asf_draft_${player.id}_${level}`);
    onComplete({ level, answers, date: new Date().toISOString() });
  };

  if (confirming) return (
    <EvalConfirmView
      player={player}
      level={level}
      answers={answers}
      onEdit={()=>setConfirming(false)}
      onSave={handleSave}
    />
  );

  return (
    <div style={s.pg}>
      <div style={s.card}>
        {/* Player chip */}
        <div style={{ background:C.bg2, border:`1px solid ${C.bd}`, borderRadius:8, padding:"9px 14px", marginBottom:20, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <div style={{ fontSize:13,color:C.wh }}>{player.name}</div>
            <div style={{ fontSize:10,color:C.wh3,letterSpacing:1,textTransform:"uppercase" }}>Level {level} {isEdit?"Edit":"Evaluation"}</div>
          </div>
          <div style={{ fontSize:11,color:C.wh3 }}>{step+1}/{questions.length}</div>
        </div>

        {/* Progress */}
        <div style={{ height:2, background:C.bd, borderRadius:2, overflow:"hidden", marginBottom:24 }}>
          <div style={{ height:"100%", background:C.gold, width:`${pct}%`, transition:"width 0.3s ease", borderRadius:2 }} />
        </div>

        {recoordFlagged&&step===4 && <div style={s.warn}>⚠ Technical flags detected. Address re-coordination before full system entry. You may still continue.</div>}
        {sectionChanged && <div style={s.tag()}>{q.section}</div>}
        {hasAutoFill && <div style={{ background:C.goldD, border:`1px solid ${C.gold}44`, borderRadius:6, padding:"7px 11px", marginBottom:12, fontSize:11, color:C.gold }}>⚡ Auto-filled from Red Zone selection</div>}

        <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:C.wh, letterSpacing:2, marginBottom:4 }}>{q.label.toUpperCase()}</div>
        {q.desc && <div style={{ fontSize:12,color:C.wh3,lineHeight:1.6,marginBottom:20 }}>{q.desc}</div>}

        {/* Zone */}
        {q.type==="zone" && (
          <div style={{ display:"flex", gap:10 }}>
            {["Red","Yellow","Green"].map(z=>(
              <button key={z} onClick={()=>setAnswer(q.id,z)} style={{ flex:1, padding:"14px 0", borderRadius:8, border:`1px solid ${answers[q.id]===z?ZONE_COLOR[z]:C.bd}`, background:answers[q.id]===z?ZONE_BG[z]:C.bg2, cursor:"pointer", fontFamily:"'Bebas Neue',sans-serif", fontSize:17, letterSpacing:2, color:answers[q.id]===z?ZONE_COLOR[z]:C.wh3, transition:"all 0.1s" }}>
                {z.toUpperCase()}
              </button>
            ))}
          </div>
        )}

        {/* Flag */}
        {q.type==="flag" && (
          <div style={{ background:C.bg2, border:`1px solid ${answers[q.id]?C.red:C.bd}`, borderRadius:8, padding:"13px 15px", display:"flex", alignItems:"center", justifyContent:"space-between", transition:"border-color 0.15s" }}>
            <div>
              <div style={{ fontSize:13,color:C.wh,marginBottom:2 }}>{q.label}</div>
              <div style={{ fontSize:11,color:C.wh3 }}>Toggle ON if in the red zone</div>
            </div>
            <div onClick={()=>setAnswer(q.id,!answers[q.id])} style={{ width:40,height:22,borderRadius:11,background:answers[q.id]?C.red:C.bg3,border:`1px solid ${answers[q.id]?C.red:C.bd}`,cursor:"pointer",position:"relative",transition:"all 0.2s",flexShrink:0 }}>
              <div style={{ position:"absolute",top:2,left:answers[q.id]?19:2,width:16,height:16,borderRadius:"50%",background:answers[q.id]?"#fff":C.wh3,transition:"left 0.2s" }} />
            </div>
          </div>
        )}

        {/* Score */}
        {q.type==="score" && (
          <div style={{ display:"grid", gap:6 }}>
            {SCORES[q.scores].map(opt=>{
              const sel=answers[q.id]===opt.v;
              return (
                <div key={opt.v} onClick={()=>!hasAutoFill&&setAnswer(q.id,opt.v)} style={{ display:"flex", alignItems:"center", gap:12, background:sel?`${opt.color}14`:C.bg2, border:`1px solid ${sel?opt.color:C.bd}`, borderRadius:8, padding:"11px 13px", cursor:hasAutoFill?"not-allowed":"pointer", transition:"all 0.1s", opacity:hasAutoFill&&!sel?0.3:1 }}>
                  <div style={{ width:7,height:7,borderRadius:"50%",background:opt.color,flexShrink:0 }} />
                  <div style={{ fontSize:12,color:sel?opt.color:C.wh,flex:1 }}>{opt.label}</div>
                  <div style={{ fontSize:12,color:sel?opt.color:C.wh3,fontFamily:"'Bebas Neue',sans-serif" }}>{opt.v}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Eval type */}
        {q.type==="eval_type" && (
          <div style={{ display:"flex", gap:10 }}>
            {["In-person","Film review"].map(t=>(
              <button key={t} onClick={()=>setAnswer(q.id,t)} style={{ flex:1, padding:"12px 0", borderRadius:8, border:`1px solid ${answers[q.id]===t?C.gold:C.bd}`, background:answers[q.id]===t?C.goldD:C.bg2, cursor:"pointer", fontSize:13, color:answers[q.id]===t?C.gold:C.wh3, fontFamily:"'DM Mono',monospace", transition:"all 0.1s" }}>
                {t}
              </button>
            ))}
          </div>
        )}

        {/* Date */}
        {q.type==="date" && (
          <input
            type="date"
            style={{ ...s.inp, colorScheme:"dark" }}
            value={answers[q.id] || new Date().toISOString().slice(0,10)}
            onChange={e=>setAnswer(q.id,e.target.value)}
          />
        )}

        {/* Notes */}
        {q.type==="notes" && (
          <textarea
            value={answers[q.id]||""}
            onChange={e=>setAnswer(q.id,e.target.value)}
            placeholder="e.g. Post-game, first eval of season, coming off injury..."
            style={{ ...s.inp, minHeight:110, resize:"vertical", lineHeight:1.7, fontSize:12 }}
          />
        )}

        <div style={s.nav}>
          <button style={s.ghost} onClick={()=>step===0?onBack():setStep(ss=>ss-1)}>← BACK</button>
          <button style={{ ...s.btn, flex:1, opacity:canAdvance()?1:0.4 }} disabled={!canAdvance()} onClick={handleNext}>
            {isLast?"REVIEW & SAVE →":"NEXT →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────
export default function ASFEval() {
  const [players, setPlayers] = useState(()=>{
    const s = localStorage.getItem("asf_v4");
    return s ? JSON.parse(s) : [];
  });
  const [view, setView]               = useState("dashboard");
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [profileId, setProfileId]     = useState(null);
  const [evalLevel, setEvalLevel]     = useState(null);
  const [isEdit, setIsEdit]           = useState(false);
  const [toast, setToast]             = useState(null);

  useEffect(()=>{ localStorage.setItem("asf_v4",JSON.stringify(players)); },[players]);

  const handleSavePlayer = p => {
    setPlayers(prev=>[...prev,p]);
    setSelectedPlayer(p);
    setView("levelSelect");
  };

  const handleStartEval = (p, level, edit) => {
    setSelectedPlayer(p);
    setEvalLevel(level);
    setIsEdit(edit);
    setProfileId(null);
    setView("wizard");
  };

  const handleEvalComplete = evalData => {
    setPlayers(prev=>prev.map(p=>{
      if (p.id!==selectedPlayer.id) return p;
      const arr=p.evals||[];
      const idx=arr.findIndex(e=>e.level===evalData.level);
      const updated=idx>=0?arr.map((e,i)=>i===idx?evalData:e):[...arr,evalData];
      return {...p,evals:updated};
    }));
    setToast("Evaluation saved.");
    setView("dashboard");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:wght@300;400;500&display=swap');
        *{margin:0;padding:0;box-sizing:border-box}
        body{background:#080808}
        input::placeholder,textarea::placeholder{color:#444}
        input:focus,textarea:focus{border-color:#C9B97A!important;outline:none}
        textarea{font-family:'DM Mono',monospace;color:#eeece4}
        select{color:#888;font-family:'DM Mono',monospace}
        button:active{transform:scale(0.97)}
        input[type=date]{color:#eeece4}
        ::-webkit-scrollbar{width:3px}
        ::-webkit-scrollbar-track{background:#0f0f0f}
        ::-webkit-scrollbar-thumb{background:#252525}
        @media print{.no-print{display:none!important}body{background:#fff;color:#000}}
      `}</style>
      <div style={s.app}>
        <div style={s.hdr} className="no-print">
          <div style={{ display:"flex", alignItems:"center", gap:16 }}>
            <div style={s.logo}>BAM · ASF</div>
            <div style={{ width:1, height:16, background:C.bd }} />
            <div style={{ fontSize:10,color:C.wh3,letterSpacing:2,textTransform:"uppercase" }}>Adaptive Shooting Framework</div>
          </div>
          {view!=="dashboard" && <button style={s.ghost} onClick={()=>setView("dashboard")}>← Roster</button>}
        </div>

        <div style={{ flex:1, display:"flex", position:"relative" }}>
          {view==="dashboard" && <Dashboard players={players} setPlayers={setPlayers} onAdd={()=>setView("addPlayer")} onSelectPlayer={p=>setProfileId(p.id)} />}
          {view==="addPlayer" && <AddPlayerView onBack={()=>setView("dashboard")} onSave={handleSavePlayer} />}
          {view==="levelSelect" && selectedPlayer && (
            <LevelSelectView
              player={players.find(p=>p.id===selectedPlayer.id)||selectedPlayer}
              onBack={()=>setView("dashboard")}
              onSelect={(l,edit)=>handleStartEval(selectedPlayer,l,edit)}
            />
          )}
          {view==="wizard" && selectedPlayer && evalLevel && (
            <WizardView
              player={players.find(p=>p.id===selectedPlayer.id)||selectedPlayer}
              level={evalLevel}
              isEdit={isEdit}
              onBack={()=>setView("levelSelect")}
              onComplete={handleEvalComplete}
            />
          )}

          {profileId && (
            <>
              <div className="no-print" onClick={()=>setProfileId(null)} style={{ position:"fixed",inset:0,background:"#00000070",zIndex:99 }} />
              <PlayerProfile
                playerId={profileId}
                allPlayers={players}
                setPlayers={setPlayers}
                onClose={()=>setProfileId(null)}
                onStartEval={handleStartEval}
              />
            </>
          )}
        </div>
      </div>
      {toast && <Toast msg={toast} onDone={()=>setToast(null)} />}
    </>
  );
}
