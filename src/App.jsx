import React, { useEffect, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";
const STAFF = [
  { name: "Ravi", skill: "Barista", hours: 16 },
  { name: "Sneha", skill: "Barista", hours: 18 },
  { name: "Arjun", skill: "Cashier", hours: 22 },
  { name: "Priya", skill: "Kitchen", hours: 12 },
];
export default function App() {
  const [swaps, setSwaps] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; } });
  const [from, setFrom] = useState("Ravi");
  const [to, setTo] = useState("Sneha");
  const [shift, setShift] = useState("Mon 09:00-13:00");
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(swaps)); } catch {} }, [swaps]);
  const submit = (e) => {
    e.preventDefault();
    const a = STAFF.find((x) => x.name === from), b = STAFF.find((x) => x.name === to);
    const same = from === to, skillOk = a.skill === b.skill, capOk = b.hours + 4 <= 24;
    const valid = !same && skillOk && capOk;
    setSwaps([{ id: Date.now(), from, to, skill: a.skill, shift, status: valid ? "approved" : "blocked", reason: same ? "Cannot swap with self" : !skillOk ? `Skill mismatch (${a.skill} vs ${b.skill})` : !capOk ? "Exceeds 24h weekly cap" : "Passed skill & hour checks" }, ...swaps]);
  };
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">SS</div><div><h1>ShiftSwap Safe</h1><div className="muted">Skill-Aware Roster Validation &amp; Swap Approval Log</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("shiftswap.csv", swaps)}>Export CSV</button><button className="btn" onClick={()=>setSwaps([])}>Clear</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ?</a></div></header>
    <div className="card"><h3>Active Roster</h3><table className="table"><thead><tr><th>Staff</th><th>Role / Skill</th><th>Scheduled Hrs</th><th>Cap</th></tr></thead><tbody>{STAFF.map((s)=><tr key={s.name}><td><strong>{s.name}</strong></td><td><span className="pill">{s.skill}</span></td><td>{s.hours}h</td><td>{s.hours}/24h</td></tr>)}</tbody></table></div>
    <form className="card" onSubmit={submit}><h3>Validate Shift Swap</h3><div className="grid">
      <select className="input" value={from} onChange={(e)=>setFrom(e.target.value)}>{STAFF.map((s)=><option key={s.name}>{s.name}</option>)}</select>
      <select className="input" value={to} onChange={(e)=>setTo(e.target.value)}>{STAFF.map((s)=><option key={s.name}>{s.name}</option>)}</select>
      <input className="input" value={shift} onChange={(e)=>setShift(e.target.value)} />
      <button className="btn primary" type="submit">Validate &amp; Log</button>
    </div></form>
    {swaps.map((w)=>(<div key={w.id} className="card between"><div><strong>{w.from} ? {w.to}</strong> ? {w.shift}<div className="muted">{w.reason}</div></div><span className={`pill ${w.status==="approved"?"ok":"bad"}`}>{w.status.toUpperCase()}</span></div>))}
    <footer className="footer"><span>ShiftSwap Safe ? SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}