"use client";

import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Music2, Pause, Play, Heart, Share2, Printer, Languages, ChevronDown } from "lucide-react";
import { subscribeWedding } from "@/lib/data";
import { defaultWedding, Wedding } from "@/lib/types";

function useWedding() {
  const [wedding, setWedding] = useState<Wedding>(defaultWedding);
  useEffect(() => subscribeWedding(setWedding), []);
  return wedding;
}
function useCountdown(date: string) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const target = new Date(`${date || "2027-01-10"}T00:00:00`).getTime();
  const diff = Math.max(0, target - now);
  return [Math.floor(diff/86400000), Math.floor(diff/3600000)%24, Math.floor(diff/60000)%60, Math.floor(diff/1000)%60];
}
export default function Invitation() {
  const wedding = useWedding();
  const [mode, setMode] = useState<"fold"|"scroll">("fold");
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [lang, setLang] = useState<"en"|"ml">("en");
  const [rsvp, setRsvp] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState("2");
  const [guestReply, setGuestReply] = useState("yes");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const countdown = useCountdown(wedding.date);
  const ml = lang === "ml";
  const dateLabel = wedding.date ? new Date(`${wedding.date}T00:00:00`).toLocaleDateString(ml?"ml-IN":"en-GB",{day:"numeric",month:"long",year:"numeric"}) : "";
  const copy = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({title:"Wedding Invitation",text:`You are invited to ${wedding.bride} & ${wedding.groom}'s wedding`,url});
    else { await navigator.clipboard.writeText(url); alert("Invitation link copied!"); }
  };
  const submitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    const { db } = await import("@/lib/firebase");
    const { addDoc, collection, serverTimestamp } = await import("firebase/firestore");
    if (!db) { setSent(true); return; }
    try {
      await addDoc(collection(db,"weddings","main","rsvps"), { name:guestName, guests:Number(guestCount), reply:guestReply, message, createdAt:serverTimestamp() });
      setSent(true);
    } catch { alert("Could not send RSVP. Please try again."); }
  };
  return <main className="site-shell" style={{"--green":wedding.accent||"#174b35"} as React.CSSProperties}>
    <header className="topbar">
      <div className="brand">WARMLY INVITES</div>
      <div className="top-actions">
        <button className="pill" onClick={()=>setLang(ml?"en":"ml")}><Languages size={13}/> {ml?"English":"മലയാളം"}</button>
        <button className="pill" onClick={()=>setMode(mode==="fold"?"scroll":"fold")}>{mode==="fold"?"Scroll view":"3D Card"}</button>
        {wedding.musicUrl && <button className="pill" onClick={()=>{const a=document.getElementById("wedding-audio") as HTMLAudioElement; if(!a)return; if(playing){a.pause();setPlaying(false)}else{a.play().then(()=>setPlaying(true)).catch(()=>{});}}}>{playing?<Pause size={13}/>:<Music2 size={13}/>} Music</button>}
      </div>
    </header>
    {mode==="fold" ? <section className="fold-stage">
      <div className="fold-card">
        <div className="fold-left">
          <div className="eyebrow" style={{color:"#52734e"}}>Bismillah</div>
          <div className="fold-names">{wedding.bride}<br/><i>&</i><br/>{wedding.groom}</div>
          <div className="gold-line"/>
          <p className="fold-small">{wedding.familyText}</p>
        </div>
        <div className="fold-right">
          <div className="eyebrow" style={{color:"#66784b"}}>You are invited</div>
          <h2 style={{fontSize:27,fontWeight:400}}>Wedding Ceremony</h2>
          <div className="gold-line"/>
          <p style={{fontSize:20}}>{dateLabel}</p>
          <p className="fold-small">{wedding.nikahTime}</p>
          <p className="fold-small">{wedding.venue}</p>
          <button className="secondary" onClick={()=>document.getElementById("details")?.scrollIntoView({behavior:"smooth"})}>View Details</button>
        </div>
        <div className={`fold-cover ${opened?"open":""}`}>
          <div className="cover-front">
            <div className="eyebrow">With the blessings of Allah</div>
            <h1>Wedding<br/>Invitation</h1>
            <p>{wedding.bride} & {wedding.groom}</p>
            <div className="gold-line"/>
            <button className="primary" onClick={()=>setOpened(true)}>Open Invitation</button>
          </div>
          <div className="cover-back"><div className="eyebrow">A new beginning</div><h2 className="fold-names">Together Forever</h2></div>
        </div>
      </div>
      <p style={{color:"#f4e9c9",font:"11px Arial",marginTop:28,letterSpacing:".12em"}}>TAP “OPEN INVITATION” TO UNFOLD</p>
    </section> : <section className="hero">
      <div className="hero-inner">
        <div className="eyebrow">{ml?"അല്ലാഹുവിന്റെ നാമത്തിൽ":"Bismillahir Rahmanir Raheem"}</div>
        <h1>{wedding.bride}<br/><span className="with">{ml?"ഒപ്പം":"&"}</span><br/>{wedding.groom}</h1>
        <div className="gold-line"/>
        <div className="hero-date">{dateLabel.toUpperCase()}</div>
        <p className="hero-venue">{wedding.venue}</p>
        <p style={{maxWidth:570,margin:"24px auto",lineHeight:1.8}}>{wedding.intro}</p>
        <button className="primary" onClick={()=>document.getElementById("details")?.scrollIntoView({behavior:"smooth"})}>Explore Invitation</button>
      </div>
    </section>}
    <section className="section" id="details">
      <div className="section-inner">
        <h2 className="section-title">{ml?"ഞങ്ങളുടെ സന്തോഷത്തിൽ പങ്കുചേരൂ":"Save the Date"}</h2>
        <p className="section-sub">{wedding.intro}</p>
        <div className="countdown">{countdown.map((n,i)=><div className="count-box" key={i}><strong>{String(n).padStart(2,"0")}</strong><span>{["Days","Hours","Minutes","Seconds"][i]}</span></div>)}</div>
        <div className="info-grid">
          <div className="info-card"><div className="icon-circle"><CalendarDays size={19}/></div><h3>{ml?"നിക്കാഹ്":"Nikah"}</h3><p>{dateLabel}<br/>{wedding.nikahTime}</p></div>
          <div className="info-card"><div className="icon-circle"><MapPin size={19}/></div><h3>{ml?"വേദി":"Venue"}</h3><p>{wedding.venue}<br/>{wedding.address}</p><a className="secondary" style={{display:"inline-block",textDecoration:"none",marginTop:8}} href={wedding.mapUrl||"#"} target="_blank" rel="noreferrer">Get Directions</a></div>
        </div>
      </div>
    </section>
    {wedding.coverImage && <section className="section" style={{paddingTop:0}}><div className="section-inner"><img src={wedding.coverImage} alt="Wedding couple" style={{width:"100%",maxHeight:520,objectFit:"cover",borderRadius:20}}/></div></section>}
    {wedding.gallery?.length>0 && <section className="section" style={{background:"#eeecdf"}}><div className="section-inner"><h2 className="section-title">Our Moments</h2><div className="gallery">{wedding.gallery.map((src,i)=><img key={i} src={src} alt={`Wedding gallery ${i+1}`}/>)}</div></div></section>}
    <section className="section">
      <div className="section-inner" style={{textAlign:"center"}}>
        <Heart size={25} color="#b29b5d" style={{margin:"auto"}}/>
        <h2 className="section-title">{ml?"നിങ്ങളുടെ സാന്നിധ്യം അറിയിക്കുക":"Kindly Respond"}</h2>
        <p className="section-sub">Your presence will make our celebration even more special.</p>
        {!rsvp ? <button className="primary" onClick={()=>setRsvp(true)}>RSVP Now</button> : sent ? <p className="notice">Thank you! Your response has been received.</p> : <form onSubmit={submitRsvp} style={{maxWidth:500,margin:"auto",textAlign:"left"}}>
          <div className="field"><label>Your name</label><input required value={guestName} onChange={e=>setGuestName(e.target.value)} placeholder="Enter your name"/></div>
          <div className="form-grid"><div className="field"><label>Number of guests</label><select value={guestCount} onChange={e=>setGuestCount(e.target.value)}><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></div><div className="field"><label>Will you attend?</label><select value={guestReply} onChange={e=>setGuestReply(e.target.value)}><option value="yes">Joyfully accept</option><option value="no">Regretfully decline</option></select></div></div>
          <div className="field"><label>Message (optional)</label><textarea value={message} onChange={e=>setMessage(e.target.value)} placeholder="Send your wishes..."/></div>
          <button className="admin-btn" type="submit">Send RSVP</button>
        </form>}
      </div>
    </section>
    <footer className="footer"><div className="eyebrow">With love & blessings</div><h2>{wedding.bride} & {wedding.groom}</h2><p style={{font:"12px Arial",opacity:.8}}>{dateLabel}</p><div style={{display:"flex",justifyContent:"center",gap:10,marginTop:24,flexWrap:"wrap"}}><button className="pill" onClick={copy}><Share2 size={13}/> Share Invitation</button><button className="pill" onClick={()=>window.print()}><Printer size={13}/> Print / Save PDF</button></div><p style={{font:"10px Arial",opacity:.55,marginTop:35}}>Made with Warmly Invites</p></footer>
    {wedding.musicUrl && <audio id="wedding-audio" src={wedding.musicUrl} loop/>}
  </main>;
}
