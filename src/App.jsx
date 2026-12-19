import React, { useEffect, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
const STAFF = [
  { name: "Ravi", skill: "Barista", hours: 18 },
  { name: "Sneha", skill: "Barista", hours: 16 },
  { name: "Arjun", skill: "Cashier", hours: 22 },
  { name: "Priya", skill: "Kitchen", hours: 12 },
];
export default function App() {
  const [swaps, setSwaps] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; } });
  const [from, setFrom] = useState("Ravi");
  const [to, setTo] = useState("Sneha");
  const [shift, setShift] = useState("Mon 09:00-13:00");
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(swaps)); } catch {} }, [swaps]);
  const request = (e) => {
    e.preventDefault();
    const a = STAFF.find((x) => x.name === from), b = STAFF.find((x) => x.name === to);
    const skillOk = a.skill === b.skill;
    const capOk = b.hours + 4 <= 24;
    const valid = from !== to && skillOk && capOk;
    setSwaps([{ id: Date.now(), from, to, shift, status: valid ? "approved" : "blocked", reason: !skillOk ? "Skill mismatch" : !capOk ? "Exceeds 24h cap" : from === to ? "Same person" : "All checks passed" }, ...swaps]);
  };
  return (<div className="wrap">
    <header className="between"><div className="row"><div className="logo">SS</div><div><h1 style={{margin:0}}>ShiftSwap Safe</h1><div className="muted">Skill-Aware Shift Exchange</div></div></div>
      <div className="row"><button className="btn" onClick={()=>setSwaps([])}>Clear</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ?</a></div></header>
    <form className="card row" onSubmit={request}>
      <select className="input" value={from} onChange={(e)=>setFrom(e.target.value)}>{STAFF.map((s)=><option key={s.name}>{s.name}</option>)}</select>
      <select className="input" value={to} onChange={(e)=>setTo(e.target.value)}>{STAFF.map((s)=><option key={s.name}>{s.name}</option>)}</select>
      <input className="input" value={shift} onChange={(e)=>setShift(e.target.value)} />
      <button className="btn primary" type="submit">Validate &amp; Swap</button>
    </form>
    <section>{swaps.map((w)=>(<div key={w.id} className="card between"><div><strong>{w.from} ? {w.to}</strong> ({w.shift})<div className="muted">{w.reason}</div></div><span className="pill">{w.status.toUpperCase()}</span></div>))}</section>
    <footer className="footer between"><span>ShiftSwap Safe ? SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}