import React, { useEffect, useMemo, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";

const MEMBERS = [
  { name: "Ananya", skill: "ICU", shift: "Morning", hours: 18 },
  { name: "Rahul", skill: "ICU", shift: "Evening", hours: 16 },
  { name: "Priya", skill: "Triage", shift: "Morning", hours: 14 },
];
const SEED = [{ id: 1, requester: "Ananya", target: "Rahul", peerAccepted: true, verdict: "approved", reason: "Matching ICU skill & no overlap", hours: 6 }];
export default function App() {
  const [swaps, setSwaps] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [reqBy, setReqBy] = useState("Ananya"); const [target, setTarget] = useState("Rahul"); const [reasonInput, setReasonInput] = useState({});
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(swaps)); } catch {} }, [swaps]);
  const requestSwap = (e) => {
    e.preventDefault(); if (reqBy===target) return;
    const a = MEMBERS.find((m)=>m.name===reqBy); const b = MEMBERS.find((m)=>m.name===target);
    const skillOk = a.skill === b.skill; const overlap = a.shift === b.shift;
    const checkMsg = !skillOk ? "Skill gap detected" : overlap ? "Overlapping shift detected" : "Checks passed";
    setSwaps([{ id: Date.now(), requester: reqBy, target, peerAccepted: false, verdict: "pending", reason: checkMsg, hours: 6 }, ...swaps]);
  };
  const acceptPeer = (id) => setSwaps(swaps.map((s)=>s.id===id?{...s,peerAccepted:true}:s));
  const decide = (id, verdict) => { const r = (reasonInput[id]||"").trim() || (verdict==="approved"?"Approved by manager":"Rejected due to coverage rule"); setSwaps(swaps.map((s)=>s.id===id?{...s,verdict,reason:r}:s)); };
  const roster = useMemo(() => {
    const map = Object.fromEntries(MEMBERS.map((m)=>[m.name,m.shift]));
    for (const s of swaps) if (s.verdict==="approved") { const tmp = map[s.requester]; map[s.requester] = map[s.target]; map[s.target] = tmp; }
    return MEMBERS.map((m)=>({...m, activeShift: map[m.name]}));
  }, [swaps]);
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">SS</div><div><h1>ShiftSwap Safe</h1><div className="muted">Skill-Aware Shift Exchange · Roster, Peer Accept &amp; Manager Audit</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("shiftswap-safe.csv", swaps)}>Export CSV</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></header>
    <div className="card"><h3>Current Skill Roster</h3><div className="grid">{roster.map((m)=><div key={m.name} className="item"><strong>{m.name}</strong> · <span className="pill">{m.skill}</span> · Shift: <span className="pill ok">{m.activeShift}</span></div>)}</div></div>
    <form className="card" onSubmit={requestSwap}><h3>Request Shift Swap</h3><div className="grid">
      <select className="input" value={reqBy} onChange={(e)=>setReqBy(e.target.value)}>{MEMBERS.map((m)=><option key={m.name} value={m.name}>{m.name} ({m.skill}, {m.shift})</option>)}</select>
      <select className="input" value={target} onChange={(e)=>setTarget(e.target.value)}>{MEMBERS.map((m)=><option key={m.name} value={m.name}>{m.name} ({m.skill}, {m.shift})</option>)}</select>
      <button className="btn primary" type="submit">Request Swap</button>
    </div></form>
    <div className="card"><h3>Swap Requests &amp; History</h3>{swaps.map((s)=><div key={s.id} className="item">
      <div className="between"><div><strong>{s.requester}</strong> ↔ <strong>{s.target}</strong> · Peer: <span className={"pill " + (s.peerAccepted?"ok":"warn")}>{s.peerAccepted?"ACCEPTED":"PENDING"}</span> · Manager: <span className={"pill " + (s.verdict==="approved"?"ok":s.verdict==="rejected"?"bad":"warn")}>{s.verdict.toUpperCase()}</span></div>
        <div className="row">
          {!s.peerAccepted && <button className="btn" onClick={()=>acceptPeer(s.id)}>Peer Accept</button>}
          <button className="btn primary" onClick={()=>decide(s.id,"approved")}>Approve</button>
          <button className="btn danger" onClick={()=>decide(s.id,"rejected")}>Reject</button>
        </div></div>
      <div className="muted" style={{marginTop:4}}>Note: {s.reason}</div>
      <input className="input" style={{marginTop:6,width:"100%"}} placeholder="Manager approval/rejection reason" value={reasonInput[s.id]||""} onChange={(e)=>setReasonInput({...reasonInput,[s.id]:e.target.value})} />
    </div>)}</div>
    <footer className="footer"><span>ShiftSwap Safe · SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}