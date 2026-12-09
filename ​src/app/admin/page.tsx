"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { auth, db, firebaseReady, googleProvider, storage } from "@/lib/firebase";
import { loadWedding, saveWedding } from "@/lib/data";
import { defaultWedding, Wedding } from "@/lib/types";

export default function AdminPage() {
  const [user,setUser] = useState<User|null>(null);
  const [w,setW] = useState<Wedding>(defaultWedding);
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [notice,setNotice] = useState("");
  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.toLowerCase();
  useEffect(()=>{
    if(!auth){setLoading(false);return;}
    return onAuthStateChanged(auth, async u=>{setUser(u); if(u){try{setW(await loadWedding())}catch(e){setNotice((e as Error).message)}} setLoading(false);});
  },[]);
  const allowed = Boolean(user && adminEmail && user.email?.toLowerCase()===adminEmail);
  const update = (key:keyof Wedding,value:Wedding[keyof Wedding])=>setW(prev=>({...prev,[key]:value}));
  const upload = async (file:File|null,field:"coverImage"|"musicUrl")=>{
    if(!file||!storage)return;
    try{setNotice("Uploading...");const path=`weddings/main/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;const taskRef=ref(storage,path);await uploadBytes(taskRef,file);const url=await getDownloadURL(taskRef);update(field,url);setNotice("Upload complete. Save changes to publish.");}
    catch(e){setNotice((e as Error).message);}
  };
  const save = async()=>{
    setSaving(true);setNotice("");
    try{await saveWedding(w);setNotice("Invitation saved successfully.");}
    catch(e){setNotice((e as Error).message);}
    finally{setSaving(false);}
  };
  if(loading)return <div className="admin-wrap">Loading admin...</div>;
  if(!firebaseReady)return <div className="admin-wrap"><div className="admin-card"><h1>Warmly Invites Admin</h1><p>Firebase is not configured yet. Add your Firebase values to <code>.env.local</code> and restart the server.</p></div></div>;
  if(!user)return <div className="admin-wrap"><div className="admin-card"><h1>Warmly Invites</h1><p>Sign in with the Google account authorised to manage this invitation.</p><button className="admin-btn" onClick={()=>auth&&signInWithPopup(auth,googleProvider)}>Continue with Google</button></div></div>;
  if(!allowed)return <div className="admin-wrap"><div className="admin-card"><h1>Access restricted</h1><p>This Google account is not the configured admin account.</p><p>{user.email}</p><button className="admin-btn" onClick={()=>auth&&signOut(auth)}>Sign out</button></div></div>;
  return <main className="admin-wrap"><div className="admin-card">
    <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}><div><p style={{color:"#62816a",fontSize:11,letterSpacing:2}}>WARMLY INVITES</p><h1 style={{fontSize:30,fontWeight:500,margin:"4px 0"}}>Wedding Admin</h1><p style={{fontSize:12,color:"#6b776e"}}>Signed in as {user.email}</p></div><button className="secondary" onClick={()=>auth&&signOut(auth)}>Sign out</button></div>
    {notice&&<p className="notice" style={{marginTop:18}}>{notice}</p>}
    <h2 style={{fontSize:18,marginTop:28}}>Couple details</h2>
    <div className="form-grid">
      <div className="field"><label>Bride name</label><input value={w.bride} onChange={e=>update("bride",e.target.value)}/></div>
      <div className="field"><label>Groom name</label><input value={w.groom} onChange={e=>update("groom",e.target.value)}/></div>
      <div className="field"><label>Wedding date</label><input type="date" value={w.date} onChange={e=>update("date",e.target.value)}/></div>
      <div className="field"><label>Nikah time</label><input value={w.nikahTime} onChange={e=>update("nikahTime",e.target.value)}/></div>
      <div className="field"><label>Venue</label><input value={w.venue} onChange={e=>update("venue",e.target.value)}/></div>
      <div className="field"><label>Address</label><input value={w.address} onChange={e=>update("address",e.target.value)}/></div>
    </div>
    <div className="field"><label>Google Maps URL</label><input value={w.mapUrl} onChange={e=>update("mapUrl",e.target.value)}/></div>
    <div className="field"><label>Invitation message</label><textarea value={w.intro} onChange={e=>update("intro",e.target.value)}/></div>
    <div className="field"><label>Family message</label><textarea value={w.familyText} onChange={e=>update("familyText",e.target.value)}/></div>
    <h2 style={{fontSize:18,marginTop:28}}>Media</h2>
    <div className="field"><label>Cover / couple photo</label><input type="file" accept="image/*" onChange={e=>upload(e.target.files?.[0]||null,"coverImage")}/>{w.coverImage&&<img src={w.coverImage} alt="Cover preview" style={{width:130,borderRadius:10}}/>}</div>
    <div className="field"><label>Background music (MP3)</label><input type="file" accept="audio/*" onChange={e=>upload(e.target.files?.[0]||null,"musicUrl")}/>{w.musicUrl&&<span style={{fontSize:12}}>Music uploaded ✓</span>}</div>
    <div className="field"><label>Theme colour</label><input type="color" value={w.accent} onChange={e=>update("accent",e.target.value)} style={{height:44}}/></div>
    <div className="field"><label>Invitation language</label><select value={w.language} onChange={e=>update("language",e.target.value as "en"|"ml")}><option value="en">English</option><option value="ml">Malayalam</option></select></div>
    <label style={{display:"flex",gap:9,alignItems:"center",fontSize:13,margin:"18px 0"}}><input type="checkbox" checked={w.published} onChange={e=>update("published",e.target.checked)}/> Invitation published</label>
    <button className="admin-btn" disabled={saving} onClick={save}>{saving?"Saving...":"Save Invitation"}</button>
    <a href="/" style={{marginLeft:16,color:"#286c4c",fontSize:13}}>View invitation ↗</a>
  </div>
  <p style={{textAlign:"center",fontSize:11,color:"#819086"}}>Warmly Invites · Single Wedding Edition</p></main>;
}
