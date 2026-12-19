import React, { useEffect, useMemo, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";

const STAFF = [
  { name: "Ananya", skill: "ICU", hours: 16 },
  { name: "Rahul", skill: "ICU", hours: 20 },
  { name: "Priya", skill: "OPD", hours: 14 },
];
const SEED = [{ id: 1, from: "Ananya", to: "Rahul", hours: 6, note: "Verified skill match", override: false }];
export default function App() {
  const [swaps, setSwaps] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [from, setFrom] = useState("Ananya"); const [to, setTo] = useState("Rahul"); const [hours, setHours] = useState(6); const [note, setNote] = useState(""); const [override, setOverride] = useState(false); const [msg, setMsg] = useState("");
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(swaps)); } catch {} }, [swaps]);
  const submit = (e) => {
    e.preventDefault(); const h = Number(hours) || 6;
    const a = STAFF.find((s) => s.name === from); const b = STAFF.find((s) => s.name === to);
    const skillOk = a.skill === b.skill; const capOk = b.hours + h <= 24;
    if ((!skillOk || !capOk) && !override) {
      setMsg("Blocked: " + (!skillOk?"Skill mismatch ":"") + (!capOk?"Exceeds 24h cap":"") + ". Enable Manager Override to force."); return;
    }
    setSwaps([{ id: Date.now(), from, to, hours: h, note: note.trim() || (override?"Manager override":"Standard check"), override }, ...swaps]);
    setNote(""); setOverride(false); setMsg("Swap logged.");
  };
  const remove = (id) => setSwaps(swaps.filter((x) => x.id !== id));
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">SS</div><div><h1>ShiftSwap Safe</h1><div className="muted">Skill Roster Validation, Manager Override &amp; Swap Log</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("shiftswap-safe.csv", swaps)}>Export CSV</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></header>
    <form className="card" onSubmit={submit}><h3>Request Shift Swap</h3><div className="grid">
      <select className="input" value={from} onChange={(e)=>setFrom(e.target.value)}>{STAFF.map((s)=><option key={s.name} value={s.name}>{s.name} ({s.skill})</option>)}</select>
      <select className="input" value={to} onChange={(e)=>setTo(e.target.value)}>{STAFF.map((s)=><option key={s.name} value={s.name}>{s.name} ({s.skill})</option>)}</select>
      <input className="input" type="number" min="1" max="12" value={hours} onChange={(e)=>setHours(e.target.value)} />
      <input className="input" placeholder="Manager / reason note" value={note} onChange={(e)=>setNote(e.target.value)} />
      <label className="row"><input type="checkbox" checked={override} onChange={(e)=>setOverride(e.target.checked)} /> Manager Override</label>
      <button className="btn primary" type="submit">Validate &amp; Log</button>
    </div>{msg && <div className="muted" style={{marginTop:8}}>{msg}</div>}</form>
    <div className="card"><h3>Swap Audit Log</h3>{swaps.map((x)=><div key={x.id} className="item between"><div><strong>{x.from}</strong> → <strong>{x.to}</strong> · {x.hours}h · {x.note} {x.override && <span className="pill warn">OVERRIDE</span>}</div><button className="btn danger" onClick={()=>remove(x.id)}>Cancel</button></div>)}</div>
    <footer className="footer"><span>ShiftSwap Safe · SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}
