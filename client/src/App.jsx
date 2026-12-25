import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowUpRight, Bell, CircleHelp, Clock3, Heart, MessageCircle, RefreshCw, Send, Sparkles, Trophy, Users, Zap } from "lucide-react";

const fmt = (v) => v ? new Date(v).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—";
const scoreText = (score) => {
  if (!Array.isArray(score) || !score.length) return "Score not supplied";
  return score.map(s => `${s.inning || s.team || "Innings"}: ${s.r}/${s.w} (${s.o} ov)`).join("  •  ");
};
const matchStatus = (m) => m.status || (m.matchStarted ? "Match in progress" : "Status unavailable");

export default function App() {
  const [matches, setMatches] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [scorecard, setScorecard] = useState(null);
  const [health, setHealth] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);
  const [chat, setChat] = useState([{name:"BoundaryBoss",text:"Welcome to the fan zone. Keep it respectful!",mine:false}]);
  const [chatText, setChatText] = useState("");
  const [tab, setTab] = useState("Live");

  const selected = useMemo(() => matches.find(m => String(m.id) === String(selectedId)) || matches[0] || null, [matches, selectedId]);

  async function loadMatches(silent = false) {
    silent ? setRefreshing(true) : setLoading(true);
    try {
      const [r] = await Promise.all([fetch("/api/matches", { cache: "no-store" })]);
      const body = await r.json();
      if (!r.ok) throw new Error(body.error || "Unable to load matches.");
      const list = Array.isArray(body.data) ? body.data : [];
      setMatches(list);
      setUpdatedAt(body.updatedAt || new Date().toISOString());
      setError("");
      setSelectedId(old => old && list.some(m => String(m.id) === String(old)) ? old : String(list[0]?.id || ""));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }

  useEffect(() => {
    fetch("/api/health").then(r => r.json()).then(setHealth).catch(() => setHealth(null));
    loadMatches();
    const timer = setInterval(() => loadMatches(true), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selected?.id) { setScorecard(null); return; }
    let cancelled = false;
    fetch(`/api/matches/${encodeURIComponent(selected.id)}/scorecard`, {cache:"no-store"})
      .then(async r => { const b = await r.json(); if (!r.ok) throw new Error(b.error || "Scorecard unavailable"); return b; })
      .then(b => { if (!cancelled) setScorecard(b.data); })
      .catch(() => { if (!cancelled) setScorecard(null); });
    return () => { cancelled = true; };
  }, [selected?.id]);

  async function askAI(e) {
    e.preventDefault();
    if (!question.trim() || asking) return;
    setAsking(true); setAnswer("");
    try {
      const r = await fetch("/api/ask", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,match:selected})});
      const b = await r.json();
      if (!r.ok) throw new Error(b.error || "AI request failed");
      setAnswer(b.answer);
    } catch (e) { setAnswer(e.message); }
    finally { setAsking(false); }
  }
  function sendChat(e) {
    e.preventDefault();
    if (!chatText.trim()) return;
    setChat([...chat,{name:"You",text:chatText.trim(),mine:true}]); setChatText("");
  }

  const teams = selected?.teams || [];
  const isLive = selected?.matchStarted && !selected?.matchEnded;
  const dataConfigured = health?.cricketConfigured;
  const aiConfigured = health?.aiConfigured;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">K</div><span>krik<span className="brand-light">buzz</span></span><i>LIVE</i></div>
      <div className="side-label">MATCH CENTRE</div>
      {["Live","Fixtures","Results","AI insights","Fan zone"].map((x,i)=><button key={x} onClick={()=>setTab(x)} className={`nav-item ${tab===x?"active":""}`}>{[<Activity/>,<Clock3/>,<Trophy/>,<Sparkles/>,<Users/>][i]}{x}{x==="Live"&&<b className="nav-live"/>}</button>)}
      <div className="sidebar-bottom"><div className="upgrade-card"><Zap size={17}/><strong>Every ball. More insight.</strong><p>Live cricket data with an AI match analyst.</p><button onClick={()=>setTab("AI insights")}>Explore AI <ArrowUpRight size={14}/></button></div><div className="profile"><div className="avatar">M</div><div><b>Maszood Alam</b><small>Cricket fan</small></div></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumb">KRIKBUZZ <span>/</span> MATCH CENTRE</div><div className="top-actions"><span className={`live-pill ${isLive?"":"quiet"}`}><span/> {isLive?"LIVE FEED":"CRICKET CENTRE"}</span><button className="icon-btn"><Bell size={18}/></button><div className="mini-avatar">M</div></div></header>
      <section className="welcome"><div><div className="eyebrow"><span className="eyebrow-line"/> THE GAME, DECODED</div><h1>Cricket hits <em>different</em><br/>when you're in the moment.</h1><p>Real match data. AI-powered analysis. One cricket home.</p></div><div className="welcome-orb"><div className="orb-ring ring-one"/><div className="orb-ring ring-two"/><div className="orb-ball">🏏</div><span className="orb-caption">POWERED BY<br/><b>KRIK AI</b></span></div></section>

      <section className="match-card">
        <div className="match-head"><div><span className="league-tag">MATCH CENTRE</span><span className="match-live"><span/> {isLive?"LIVE MATCH":"PROVIDER FEED"}</span></div><span className="venue">{selected?.venue || "Select a match from the feed"}</span></div>
        {loading ? <div className="empty-state">Connecting to the cricket data provider…</div> : selected ? <>
          <div className="teams-row">
            <div className="team"><div className="team-logo gt">{(teams[0]||"T1").slice(0,3).toUpperCase()}</div><div><h2>{teams[0]||"Team 1"}</h2><small>TEAM 1</small></div></div>
            <div className="score-block"><div className="score score-small">{scoreText(selected.score)}</div><div className="overs">{selected.matchType?.toUpperCase() || "CRICKET"} <span>•</span> {selected.name || "Selected match"}</div></div>
            <div className="team team-right"><div><h2>{teams[1]||"Team 2"}</h2><small>TEAM 2</small></div><div className="team-logo mi">{(teams[1]||"T2").slice(0,3).toUpperCase()}</div></div>
          </div>
          <div className="match-status"><div><span className="status-dot"/> {matchStatus(selected)}</div><div className="required">UPDATED <b>{fmt(updatedAt)}</b></div></div>
          <div className="match-footer"><div className="batting"><span className="bat-icon">🏏</span><span><b>{selected.series || selected.name || "Match"}</b><small>{selected.matchType || "Cricket"} <i>•</i> {selected.date || "Date unavailable"}</small></span></div><button className="follow-btn" onClick={()=>loadMatches(true)}><RefreshCw size={15}/>{refreshing?"Refreshing":"Refresh feed"}</button></div>
        </> : <div className="empty-state">{error || "No matches are currently returned by the provider. Check Fixtures or try refreshing."}</div>}
        {error && <div className="error-banner">{error}</div>}
      </section>

      <div className="content-grid">
        <div className="left-column">
          <div className="section-heading"><div><span className="section-kicker">LIVE DATA</span><h2>Match centre</h2></div><div className="tabs">{["Live","Fixtures","Results"].map(t=><button key={t} onClick={()=>setTab(t)} className={tab===t?"selected":""}>{t}</button>)}</div></div>
          <div className="panel matches-panel"><div className="panel-title"><div><span className="pulse-dot"/> PROVIDER MATCH FEED <b>{matches.length} matches</b></div><button onClick={()=>loadMatches(true)}><RefreshCw size={14}/> Refresh</button></div>
            {matches.length ? matches.map(m=><button className={`match-list-row ${String(selectedId)===String(m.id)?"chosen":""}`} key={m.id} onClick={()=>setSelectedId(String(m.id))}><div className="match-list-main"><b>{(m.teams||[]).join(" vs ") || m.name}</b><small>{m.series || m.matchType || "Cricket"} · {m.date || "Date not supplied"}</small><span>{matchStatus(m)}</span></div><div className="match-list-score">{scoreText(m.score)}</div></button>) : <div className="empty-state small">{loading?"Loading matches…":"No matches in currentMatches response."}</div>}
          </div>
          <div className="panel score-panel"><div className="panel-title">SCORECARD <b>{scorecard?"Provider response":"Select a match"}</b></div>{scorecard ? <pre className="score-json">{JSON.stringify(scorecard,null,2).slice(0,6500)}</pre> : <p className="muted-note">Detailed scorecard will appear when the provider returns it for the selected match.</p>}</div>
          <div className="panel ai-panel"><div className="ai-heading"><div className="ai-spark"><Sparkles size={19}/></div><div><span className="section-kicker">GEMINI-POWERED ANALYST</span><h2>Ask the Match <span>AI</span></h2></div><span className="beta">{aiConfigured?"CONNECTED":"SETUP NEEDED"}</span></div><p className="ai-desc">Ask about the selected match. Gemini receives the provider's match data and must not invent missing facts.</p><form className="ask-form" onSubmit={askAI}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Analyse this match / explain the current score…"/><button disabled={asking||!question.trim()}><Sparkles size={16}/>{asking?"Thinking…":"Ask AI"}</button></form>{answer&&<div className="ai-answer"><Sparkles size={16}/><p>{answer}</p></div>}<div className="suggestions"><button onClick={()=>setQuestion("Summarise the current match using only the available data.")}>Summarise match</button><button onClick={()=>setQuestion("What can you infer from the current score, and what data is missing?")}>Analyse score</button><button onClick={()=>setQuestion("Explain the match situation and possible next phases.")}>Match situation</button></div></div>
        </div>
        <aside className="right-column">
          <div className="panel momentum-panel"><div className="panel-title">DATA CONNECTION <Activity size={16}/></div><div className="connection-row"><span>Cricket data API</span><b className={dataConfigured?"good":"bad"}>{dataConfigured?"KEY SET":"KEY MISSING"}</b></div><div className="connection-row"><span>Gemini AI</span><b className={aiConfigured?"good":"bad"}>{aiConfigured?"KEY SET":"KEY MISSING"}</b></div><div className="connection-row"><span>Auto refresh</span><b>60 seconds</b></div><p className="muted-note">Feed timestamps reflect the server fetch time, not necessarily the provider's ball-level update time.</p></div>
          <div className="panel fan-panel"><div className="panel-title"><div><MessageCircle size={16}/> FAN ZONE</div><span className="online">LOCAL DEMO CHAT</span></div><div className="chat-messages">{chat.slice(-5).map((m,i)=><div className={`chat-line ${m.mine?"mine":""}`} key={i}><b>{m.name}</b><p>{m.text}</p></div>)}</div><form className="chat-form" onSubmit={sendChat}><input value={chatText} onChange={e=>setChatText(e.target.value)} placeholder="Say something…"/><button aria-label="Send message"><Send size={15}/></button></form><div className="chat-note"><CircleHelp size={12}/> Local-only prototype chat; not shared between visitors.</div></div>
          <div className="panel leaderboard-panel"><div className="panel-title"><div><Trophy size={16}/> FAN LEADERBOARD</div><span className="week-tag">DEMO</span></div><p className="muted-note">Leaderboard is a visual prototype. Add authentication and a database to persist real fan points.</p><div className="leader-row"><span className="rank rank-1">1</span><div className="leader-avatar">M</div><div className="leader-name"><b>Maszood_XI</b><small>Cricket fan</small></div><strong>1,480 <small>pts</small></strong></div></div>
        </aside>
      </div>
      <footer><span>© 2026 KRIKBUZZ LIVE</span><span>BUILT FOR THE LOVE OF CRICKET <span className="footer-heart">♥</span></span><span><CircleHelp size={13}/> LIVE PROVIDER + AI</span></footer>
    </main>
  </div>;
}
