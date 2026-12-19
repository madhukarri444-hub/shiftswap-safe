import React, { useEffect, useMemo, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";

const SHIFTS = [
  { id: "S1", slot: "Morning (06-14)", requiredSkill: "ICU" },
  { id: "S2", slot: "Evening (14-22)", requiredSkill: "ICU" },
  { id: "S3", slot: "Night (22-06)", requiredSkill: "Triage" },
];
const MEMBERS = [
  { name: "Ananya", skill: "ICU", shiftId: "S1" },
  { name: "Rahul", skill: "ICU", shiftId: "S2" },
  { name: "Priya", skill: "Triage", shiftId: "S3" },
];
const SEED = [{ id: 1, requester: "Ananya", target: "Rahul", peerAccepted: true, verdict: "approved", reason: "Matching ICU skill & distinct slots" }];
export default function App() {
  const [swaps, setSwaps] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [reqBy, setReqBy] = useState("Ananya"); const [target, setTarget] = useState("Rahul"); const [reasonInput, setReasonInput] = useState({});
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(swaps)); } catch {} }, [swaps]);
  const requestSwap = (e) => { e.preventDefault(); if (reqBy===target) return;
    const a = MEMBERS.find((m)=>m.name===reqBy); const b = MEMBERS.find((m)=>m.name===target);
    const sa = SHIFTS.find((s)=>s.id===a.shiftId); const sb = SHIFTS.find((s)=>s.id===b.shiftId);
    const reasons = [];
    if (a.skill !== sb.requiredSkill || b.skill !== sa.requiredSkill) reasons.push("Skill gap for target shift");
    if (a.shiftId === b.shiftId) reasons.push("Overlapping shift");
    setSwaps([{ id: Date.now(), requester: reqBy, target, peerAccepted: false, verdict: "pending", reason: reasons.join(" · ") || "Ready for peer acceptance" }, ...swaps]);
  };
  const acceptPeer = (id) => setSwaps(swaps.map((s)=>s.id===id?{...s,peerAccepted:true}:s));
  const decide = (id, verdict) => {
    const r = (reasonInput[id]||"").trim() || (verdict==="approved"?"Approved":"Rejected");
    setSwaps(swaps.map((s)=>s.id===id?{...s,verdict,reason:r}:s));
  };
  const roster = useMemo(() => {
    const map = Object.fromEntries(MEMBERS.map((m)=>[m.name,m.shiftId]));
    for (const s of swaps) if (s.verdict==="approved" && s.peerAccepted) { const t = map[s.requester]; map[s.requester]=map[s.target]; map[s.target]=t; }
    return MEMBERS.map((m)=>({...m, activeShift: SHIFTS.find((x)=>x.id===map[m.name])}));
  }, [swaps]);
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">SS</div><div><h1>ShiftSwap Safe</h1><div className="muted">Shift Roster Skills, Peer Gate &amp; Manager Approval</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("shiftswap-safe.csv", swaps)}>Export CSV</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></header>
    <div className="card"><h3>Roster &amp; Required Shift Skills</h3><div className="grid">{roster.map((m)=><div key={m.name} className="item"><strong>{m.name}</strong> ({m.skill}) → <span className="pill ok">{m.activeShift?.slot}</span> · Req: <span className="pill">{m.activeShift?.requiredSkill}</span></div>)}</div></div>
    <form className="card" onSubmit={requestSwap}><h3>Request Swap</h3><div className="grid">
      <select className="input" value={reqBy} onChange={(e)=>setReqBy(e.target.value)}>{MEMBERS.map((m)=><option key={m.name} value={m.name}>{m.name} ({m.skill})</option>)}</select>
      <select className="input" value={target} onChange={(e)=>setTarget(e.target.value)}>{MEMBERS.map((m)=><option key={m.name} value={m.name}>{m.name} ({m.skill})</option>)}</select>
      <button className="btn primary" type="submit">Request Swap</button>
    </div></form>
    <div className="card"><h3>Swap History</h3>{swaps.map((s)=><div key={s.id} className="item">
      <div className="between"><div><strong>{s.requester}</strong> ↔ <strong>{s.target}</strong> · Peer: <span className={"pill " + (s.peerAccepted?"ok":"warn")}>{s.peerAccepted?"ACCEPTED":"PENDING"}</span> · <span className={"pill " + (s.verdict==="approved"?"ok":s.verdict==="rejected"?"bad":"warn")}>{s.verdict.toUpperCase()}</span></div>
        <div className="row">
          {!s.peerAccepted && <button className="btn" onClick={()=>acceptPeer(s.id)}>Peer Accept</button>}
          <button className="btn primary" disabled={!s.peerAccepted} onClick={()=>decide(s.id,"approved")}>Approve</button>
          <button className="btn danger" onClick={()=>decide(s.id,"rejected")}>Reject</button>
        </div></div>
      <div className="muted">Reason: {s.reason}</div>
      <input className="input" style={{marginTop:6,width:"100%"}} placeholder="Manager decision reason" value={reasonInput[s.id]||""} onChange={(e)=>setReasonInput({...reasonInput,[s.id]:e.target.value})} />
    </div>)}</div>
    <footer className="footer"><span>ShiftSwap Safe · SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}