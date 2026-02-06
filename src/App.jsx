import { useState, useEffect } from "react";

// ============================================================
// ⚙️ CONFIGURATION — REMPLACEZ CES 2 VALEURS (voir README)
// ============================================================
const SUPABASE_URL = 'https://whwwgjougsvarfhqoxdf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indod3dnam91Z3N2YXJmaHFveGRmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAzNzc1NjIsImV4cCI6MjA4NTk1MzU2Mn0.jm-Ax-R8K-sXU3ojYZrUkUBy8LPhQGNaCIMzGy8eNzk';
// ============================================================

// --- Supabase via fetch (pas besoin de SDK) ---
const sbHeaders = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
};

const sb = {
  async getAll() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=*&order=created_at.desc`, { headers: sbHeaders });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  async insert(profile) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/profiles`, { method: "POST", headers: sbHeaders, body: JSON.stringify(profile) });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  async update(id, data) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${id}`, { method: "PATCH", headers: sbHeaders, body: JSON.stringify(data) });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  async remove(id) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${id}`, { method: "DELETE", headers: sbHeaders });
    if (!res.ok) throw new Error(await res.text());
  },
};

// --- Constants ---
const SECTORS = ["Tech / Digital","Consulting","Finance / Banque","Éducation privée","Restauration","Construction / BTP","Santé","Industrie","Commerce / Retail","Immobilier","Autre"];
const EXPERTISE_TAGS = ["DAF externalisé","Contrôle de gestion","FP&A","Restructuration","Business Intelligence","Comptabilité","Audit","Trésorerie","M&A","Fiscalité","Gestion de projet","Marketing digital","Développement commercial","RH / Paie","IT / DevOps","Data / Analytics","Juridique","Supply Chain","Autre"];
const XP_LEVELS = ["Junior (0-2 ans)","Confirmé (3-5 ans)","Senior (6-10 ans)","Expert (10+ ans)","Dirigeant (15+ ans)"];
const STATUSES = ["Disponible","En poste","En recherche","Freelance","Indisponible"];
const EMPTY_FORM = { first_name:"",last_name:"",email:"",phone:"",linkedin:"",sector:"",expertise:[],xp_level:"",status:"Disponible",location:"",job_title:"",company:"",salary:"",notes:"",cv_link:"",rating:3 };

// --- Small Components ---
function StarRating({ rating, onRate, size = 18 }) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[1,2,3,4,5].map(s => (
        <span key={s} onClick={() => onRate?.(s)} style={{ cursor: onRate ? "pointer" : "default", fontSize: size, color: s <= rating ? "#D4A853" : "#3a3a3a", transition: "color 0.2s", userSelect: "none" }}>★</span>
      ))}
    </div>
  );
}

function Badge({ children, color = "#D4A853", onRemove }) {
  return (
    <span style={{ display:"inline-flex",alignItems:"center",gap:6,padding:"4px 12px",borderRadius:20,fontSize:12,fontFamily:"'DM Sans',sans-serif",fontWeight:500,background:color+"18",color,border:`1px solid ${color}30` }}>
      {children}
      {onRemove && <span onClick={onRemove} style={{ cursor:"pointer",opacity:0.7,marginLeft:2 }}>×</span>}
    </span>
  );
}

function StatusDot({ status }) {
  const c = { Disponible:"#4ADE80","En poste":"#60A5FA","En recherche":"#FBBF24",Freelance:"#A78BFA",Indisponible:"#EF4444" };
  return <span style={{ width:8,height:8,borderRadius:"50%",background:c[status]||"#888",display:"inline-block",marginRight:6,boxShadow:`0 0 6px ${c[status]||"#888"}60` }} />;
}

// --- Main App ---
export default function App() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [view, setView] = useState("list");
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({ sector:"",xpLevel:"",status:"",expertise:[],location:"",rating:0 });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState("recent");
  const [toast, setToast] = useState(null);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [dbStatus, setDbStatus] = useState("loading");

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3500); };
  const resetForm = () => setFormData({ ...EMPTY_FORM });

  const isConfigured = SUPABASE_URL !== 'VOTRE_URL_SUPABASE';

  // --- Load profiles + auto-refresh every 8s ---
  const loadProfiles = async () => {
    try {
      const data = await sb.getAll();
      setProfiles(data || []);
      setDbStatus("connected");
    } catch (e) {
      console.error("Load error:", e);
      setDbStatus("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isConfigured) { setLoading(false); setDbStatus("error"); return; }
    loadProfiles();
    const interval = setInterval(loadProfiles, 8000);
    return () => clearInterval(interval);
  }, []);

  // --- ADD ---
  const handleAdd = async () => {
    if (!formData.first_name || !formData.last_name) { showToast("⚠️ Nom et prénom obligatoires"); return; }
    setSaving(true);
    try {
      await sb.insert({
        first_name: formData.first_name, last_name: formData.last_name,
        email: formData.email||null, phone: formData.phone||null, linkedin: formData.linkedin||null,
        sector: formData.sector||null, expertise: formData.expertise, xp_level: formData.xp_level||null,
        status: formData.status, location: formData.location||null, job_title: formData.job_title||null,
        company: formData.company||null, salary: formData.salary||null, notes: formData.notes||null,
        cv_link: formData.cv_link||null, rating: formData.rating,
      });
      await loadProfiles();
      resetForm(); setView("list");
      showToast("✓ Profil ajouté — visible par tous");
    } catch (e) { console.error(e); showToast("❌ Erreur lors de l'ajout"); }
    finally { setSaving(false); }
  };

  // --- UPDATE ---
  const handleUpdate = async () => {
    setSaving(true);
    try {
      const result = await sb.update(selectedProfile.id, {
        first_name: formData.first_name, last_name: formData.last_name,
        email: formData.email||null, phone: formData.phone||null, linkedin: formData.linkedin||null,
        sector: formData.sector||null, expertise: formData.expertise, xp_level: formData.xp_level||null,
        status: formData.status, location: formData.location||null, job_title: formData.job_title||null,
        company: formData.company||null, salary: formData.salary||null, notes: formData.notes||null,
        cv_link: formData.cv_link||null, rating: formData.rating,
      });
      if (result?.[0]) setSelectedProfile(result[0]);
      await loadProfiles();
      setView("detail");
      showToast("✓ Profil mis à jour");
    } catch (e) { console.error(e); showToast("❌ Erreur lors de la mise à jour"); }
    finally { setSaving(false); }
  };

  // --- DELETE ---
  const handleDelete = async (id) => {
    try {
      await sb.remove(id);
      await loadProfiles();
      setView("list");
      showToast("✓ Profil supprimé");
    } catch (e) { console.error(e); showToast("❌ Erreur lors de la suppression"); }
  };

  // --- EXPORT CSV ---
  const handleExport = () => {
    const h = ["Prénom","Nom","Email","Téléphone","LinkedIn","Secteur","Expérience","Statut","Localisation","Poste","Entreprise","Rémunération","Note","CV","Date"];
    const rows = profiles.map(p => [p.first_name,p.last_name,p.email,p.phone,p.linkedin,p.sector,p.xp_level,p.status,p.location,p.job_title,p.company,p.salary,p.rating,p.cv_link,p.created_at?.split("T")[0]||""]);
    const csv = [h,...rows].map(r => r.map(c => `"${(c||"").toString().replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF"+csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `talentbase_export_${new Date().toISOString().split("T")[0]}.csv`; a.click();
    showToast("✓ Export CSV téléchargé");
  };

  // --- FILTERS ---
  const filteredProfiles = profiles.filter(p => {
    const q = searchQuery.toLowerCase();
    return (!q || `${p.first_name} ${p.last_name}`.toLowerCase().includes(q) || p.email?.toLowerCase().includes(q) || p.company?.toLowerCase().includes(q) || p.job_title?.toLowerCase().includes(q) || p.sector?.toLowerCase().includes(q) || p.expertise?.some(e => e.toLowerCase().includes(q)))
      && (!filters.sector || p.sector === filters.sector)
      && (!filters.xpLevel || p.xp_level === filters.xpLevel)
      && (!filters.status || p.status === filters.status)
      && (!filters.location || p.location?.toLowerCase().includes(filters.location.toLowerCase()))
      && (filters.expertise.length === 0 || filters.expertise.some(e => p.expertise?.includes(e)))
      && (!filters.rating || (p.rating||0) >= filters.rating);
  }).sort((a,b) => {
    if (sortBy === "recent") return new Date(b.created_at||0) - new Date(a.created_at||0);
    if (sortBy === "name") return (a.last_name||"").localeCompare(b.last_name||"");
    if (sortBy === "rating") return (b.rating||0) - (a.rating||0);
    return 0;
  });

  const activeFilterCount = [filters.sector,filters.xpLevel,filters.status,filters.location,filters.expertise.length>0,filters.rating>0].filter(Boolean).length;

  // --- STYLES ---
  const inputStyle = { width:"100%",padding:"10px 14px",background:"#1a1a1a",border:"1px solid #2a2a2a",borderRadius:8,color:"#e0e0e0",fontSize:14,fontFamily:"'DM Sans',sans-serif",outline:"none",transition:"border-color 0.2s",boxSizing:"border-box" };
  const labelStyle = { fontSize:12,fontWeight:600,color:"#888",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:6,display:"block",fontFamily:"'DM Sans',sans-serif" };
  const btnP = { padding:"10px 24px",background:"linear-gradient(135deg,#D4A853,#B8860B)",color:"#0d0d0d",border:"none",borderRadius:8,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"'DM Sans',sans-serif" };
  const btnS = { padding:"10px 24px",background:"transparent",color:"#999",border:"1px solid #2a2a2a",borderRadius:8,fontSize:14,fontWeight:500,cursor:"pointer",fontFamily:"'DM Sans',sans-serif" };

  // ============== SETUP SCREEN ==============
  if (!isConfigured) {
    return (
      <div style={{ minHeight:"100vh",background:"#0a0a0a",color:"#e0e0e0",fontFamily:"'DM Sans',sans-serif",display:"flex",alignItems:"center",justifyContent:"center" }}>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
        <div style={{ maxWidth:650,padding:40 }}>
          <div style={{ display:"flex",alignItems:"center",gap:16,marginBottom:40 }}>
            <div style={{ width:48,height:48,borderRadius:10,background:"linear-gradient(135deg,#D4A853,#8B6914)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,fontWeight:700,color:"#0d0d0d" }}>T</div>
            <div>
              <h1 style={{ margin:0,fontSize:28,fontFamily:"'Playfair Display',serif",color:"#f5f5f5" }}>TalentBase</h1>
              <p style={{ margin:0,fontSize:12,color:"#555",textTransform:"uppercase",letterSpacing:"0.1em" }}>Configuration requise</p>
            </div>
          </div>
          <div style={{ background:"#111",borderRadius:16,padding:32,border:"1px solid #D4A85330" }}>
            <h2 style={{ margin:"0 0 16px",fontSize:20,color:"#D4A853" }}>⚙️ Connectez Supabase</h2>
            <p style={{ color:"#999",lineHeight:1.7,fontSize:14 }}>
              Ouvrez le fichier <code style={{ color:"#D4A853",background:"#1a1a1a",padding:"2px 8px",borderRadius:4 }}>src/App.jsx</code> sur GitHub et remplacez les lignes 6-7 :
            </p>
            <pre style={{ background:"#0a0a0a",borderRadius:10,padding:16,fontSize:13,color:"#4ADE80",border:"1px solid #1e1e1e",fontFamily:"'JetBrains Mono',monospace",lineHeight:1.6,overflow:"auto" }}>{`const SUPABASE_URL = 'https://votre-projet.supabase.co';
const SUPABASE_ANON_KEY = 'eyJ...votre-clé-ici';`}</pre>
            <p style={{ color:"#666",fontSize:13,marginTop:12 }}>Puis redéployez sur Vercel (automatique si connecté à GitHub).</p>
          </div>
        </div>
      </div>
    );
  }

  // ============== FORM ==============
  const renderForm = (isEdit) => (
    <div style={{ maxWidth:800,margin:"0 auto" }}>
      <div style={{ display:"flex",alignItems:"center",gap:16,marginBottom:32 }}>
        <button onClick={() => setView(isEdit?"detail":"list")} style={{ ...btnS,padding:"8px 16px" }}>← Retour</button>
        <h2 style={{ margin:0,fontFamily:"'Playfair Display',serif",fontSize:28,color:"#f0f0f0" }}>{isEdit?"Modifier le profil":"Nouveau profil"}</h2>
      </div>

      {/* Identity */}
      <div style={{ background:"#111",borderRadius:12,padding:24,marginBottom:20,border:"1px solid #1e1e1e" }}>
        <h3 style={{ margin:"0 0 20px",fontSize:16,color:"#D4A853",fontWeight:600,fontFamily:"'DM Sans',sans-serif" }}>Identité</h3>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
          <div><label style={labelStyle}>Prénom *</label><input style={inputStyle} value={formData.first_name} onChange={e=>setFormData({...formData,first_name:e.target.value})} placeholder="Jean" /></div>
          <div><label style={labelStyle}>Nom *</label><input style={inputStyle} value={formData.last_name} onChange={e=>setFormData({...formData,last_name:e.target.value})} placeholder="Dupont" /></div>
          <div><label style={labelStyle}>Poste actuel</label><input style={inputStyle} value={formData.job_title} onChange={e=>setFormData({...formData,job_title:e.target.value})} placeholder="Directeur Financier" /></div>
          <div><label style={labelStyle}>Entreprise</label><input style={inputStyle} value={formData.company} onChange={e=>setFormData({...formData,company:e.target.value})} placeholder="Acme Corp" /></div>
        </div>
      </div>

      {/* Contact */}
      <div style={{ background:"#111",borderRadius:12,padding:24,marginBottom:20,border:"1px solid #1e1e1e" }}>
        <h3 style={{ margin:"0 0 20px",fontSize:16,color:"#D4A853",fontWeight:600,fontFamily:"'DM Sans',sans-serif" }}>Contact</h3>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
          <div><label style={labelStyle}>Email</label><input style={inputStyle} type="email" value={formData.email} onChange={e=>setFormData({...formData,email:e.target.value})} placeholder="jean@email.com" /></div>
          <div><label style={labelStyle}>Téléphone</label><input style={inputStyle} value={formData.phone} onChange={e=>setFormData({...formData,phone:e.target.value})} placeholder="+33 6 00 00 00 00" /></div>
          <div><label style={labelStyle}>LinkedIn</label><input style={inputStyle} value={formData.linkedin} onChange={e=>setFormData({...formData,linkedin:e.target.value})} placeholder="linkedin.com/in/jean-dupont" /></div>
          <div><label style={labelStyle}>Localisation</label><input style={inputStyle} value={formData.location} onChange={e=>setFormData({...formData,location:e.target.value})} placeholder="Paris, Lyon..." /></div>
        </div>
      </div>

      {/* Professional */}
      <div style={{ background:"#111",borderRadius:12,padding:24,marginBottom:20,border:"1px solid #1e1e1e" }}>
        <h3 style={{ margin:"0 0 20px",fontSize:16,color:"#D4A853",fontWeight:600,fontFamily:"'DM Sans',sans-serif" }}>Profil professionnel</h3>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20 }}>
          <div><label style={labelStyle}>Secteur</label>
            <select style={{...inputStyle,cursor:"pointer"}} value={formData.sector} onChange={e=>setFormData({...formData,sector:e.target.value})}>
              <option value="">— Sélectionner —</option>
              {SECTORS.map(s=><option key={s} value={s}>{s}</option>)}
            </select></div>
          <div><label style={labelStyle}>Expérience</label>
            <select style={{...inputStyle,cursor:"pointer"}} value={formData.xp_level} onChange={e=>setFormData({...formData,xp_level:e.target.value})}>
              <option value="">— Sélectionner —</option>
              {XP_LEVELS.map(x=><option key={x} value={x}>{x}</option>)}
            </select></div>
          <div><label style={labelStyle}>Statut</label>
            <select style={{...inputStyle,cursor:"pointer"}} value={formData.status} onChange={e=>setFormData({...formData,status:e.target.value})}>
              {STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
            </select></div>
          <div><label style={labelStyle}>Rémunération</label><input style={inputStyle} value={formData.salary} onChange={e=>setFormData({...formData,salary:e.target.value})} placeholder="65k€" /></div>
        </div>
        <div>
          <label style={labelStyle}>Expertises</label>
          <div style={{ display:"flex",flexWrap:"wrap",gap:8,marginBottom:12 }}>
            {formData.expertise.map(e=>(<Badge key={e} onRemove={()=>setFormData({...formData,expertise:formData.expertise.filter(x=>x!==e)})}>{e}</Badge>))}
          </div>
          <select style={{...inputStyle,cursor:"pointer"}} value="" onChange={e=>{if(e.target.value&&!formData.expertise.includes(e.target.value))setFormData({...formData,expertise:[...formData.expertise,e.target.value]})}}>
            <option value="">+ Ajouter une expertise</option>
            {EXPERTISE_TAGS.filter(t=>!formData.expertise.includes(t)).map(t=><option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* CV & Notes */}
      <div style={{ background:"#111",borderRadius:12,padding:24,marginBottom:20,border:"1px solid #1e1e1e" }}>
        <h3 style={{ margin:"0 0 20px",fontSize:16,color:"#D4A853",fontWeight:600,fontFamily:"'DM Sans',sans-serif" }}>CV & Notes</h3>
        <div style={{ marginBottom:16 }}>
          <label style={labelStyle}>Lien vers le CV (PDF)</label>
          <div style={{ display:"flex",gap:8,alignItems:"center" }}>
            <span style={{ fontSize:20 }}>📄</span>
            <input style={inputStyle} value={formData.cv_link} onChange={e=>setFormData({...formData,cv_link:e.target.value})} placeholder="https://drive.google.com/... ou lien direct PDF" />
          </div>
          <p style={{ margin:"6px 0 0",fontSize:12,color:"#555",fontFamily:"'DM Sans',sans-serif" }}>Lien Google Drive, Dropbox ou URL directe vers le CV PDF</p>
        </div>
        <div style={{ marginBottom:16 }}>
          <label style={labelStyle}>Notes</label>
          <textarea style={{...inputStyle,minHeight:100,resize:"vertical"}} value={formData.notes} onChange={e=>setFormData({...formData,notes:e.target.value})} placeholder="Informations complémentaires sur le candidat..." />
        </div>
        <div>
          <label style={labelStyle}>Évaluation</label>
          <StarRating rating={formData.rating} onRate={r=>setFormData({...formData,rating:r})} size={24} />
        </div>
      </div>

      <div style={{ display:"flex",gap:12,justifyContent:"flex-end" }}>
        <button style={btnS} onClick={()=>setView(isEdit?"detail":"list")}>Annuler</button>
        <button style={{...btnP,opacity:saving?0.6:1}} disabled={saving} onClick={isEdit?handleUpdate:handleAdd}>
          {saving?"⏳ Enregistrement...":isEdit?"Sauvegarder":"Ajouter le profil"}
        </button>
      </div>
    </div>
  );

  // ============== DETAIL ==============
  const renderDetail = () => {
    if (!selectedProfile) return null;
    const p = selectedProfile;
    return (
      <div style={{ maxWidth:800,margin:"0 auto" }}>
        <div style={{ display:"flex",alignItems:"center",gap:16,marginBottom:32,flexWrap:"wrap" }}>
          <button onClick={()=>setView("list")} style={{...btnS,padding:"8px 16px"}}>← Retour</button>
          <div style={{ flex:1 }} />
          <button style={{...btnS,padding:"8px 16px"}} onClick={()=>{setFormData({...p});setView("edit")}}>✏️ Modifier</button>
          <button style={{...btnS,padding:"8px 16px",borderColor:"#ff4444",color:"#ff4444"}} onClick={()=>{if(confirm("Supprimer ce profil ?"))handleDelete(p.id)}}>🗑 Supprimer</button>
        </div>
        <div style={{ background:"#111",borderRadius:16,padding:32,border:"1px solid #1e1e1e",marginBottom:20 }}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24,flexWrap:"wrap",gap:16 }}>
            <div style={{ display:"flex",alignItems:"center",gap:12 }}>
              <div style={{ width:56,height:56,borderRadius:"50%",background:"linear-gradient(135deg,#D4A853,#8B6914)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:700,color:"#0d0d0d",fontFamily:"'DM Sans',sans-serif",flexShrink:0 }}>{p.first_name?.[0]}{p.last_name?.[0]}</div>
              <div>
                <h2 style={{ margin:0,fontFamily:"'Playfair Display',serif",fontSize:28,color:"#f0f0f0" }}>{p.first_name} {p.last_name}</h2>
                <p style={{ margin:"4px 0 0",fontSize:15,color:"#999",fontFamily:"'DM Sans',sans-serif" }}>{p.job_title}{p.company?` · ${p.company}`:""}</p>
              </div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ display:"flex",alignItems:"center",gap:6,marginBottom:4 }}><StatusDot status={p.status}/><span style={{ fontSize:13,color:"#bbb",fontFamily:"'DM Sans',sans-serif" }}>{p.status}</span></div>
              <StarRating rating={p.rating||0} size={16} />
            </div>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:16,marginBottom:24 }}>
            {[{l:"Email",v:p.email,i:"📧"},{l:"Téléphone",v:p.phone,i:"📞"},{l:"LinkedIn",v:p.linkedin,i:"🔗"},{l:"Localisation",v:p.location,i:"📍"},{l:"Expérience",v:p.xp_level,i:"📊"},{l:"Rémunération",v:p.salary,i:"💰"}].map(item=>(
              <div key={item.l} style={{ padding:14,background:"#0d0d0d",borderRadius:10,border:"1px solid #1a1a1a" }}>
                <div style={{ fontSize:11,color:"#666",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:6,fontFamily:"'DM Sans',sans-serif" }}>{item.i} {item.l}</div>
                <div style={{ fontSize:14,color:item.v?"#ddd":"#444",fontFamily:"'DM Sans',sans-serif",wordBreak:"break-all" }}>{item.v||"—"}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom:20 }}>
            <div style={{ fontSize:11,color:"#666",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:10,fontFamily:"'DM Sans',sans-serif" }}>Secteur</div>
            {p.sector?<Badge color="#60A5FA">{p.sector}</Badge>:<span style={{ color:"#444",fontSize:14 }}>—</span>}
          </div>
          <div style={{ marginBottom:20 }}>
            <div style={{ fontSize:11,color:"#666",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:10,fontFamily:"'DM Sans',sans-serif" }}>Expertises</div>
            <div style={{ display:"flex",flexWrap:"wrap",gap:8 }}>{p.expertise?.length>0?p.expertise.map(e=><Badge key={e}>{e}</Badge>):<span style={{ color:"#444",fontSize:14 }}>—</span>}</div>
          </div>
          {p.cv_link&&(<div style={{ marginBottom:20 }}>
            <div style={{ fontSize:11,color:"#666",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:10,fontFamily:"'DM Sans',sans-serif" }}>CV</div>
            <a href={p.cv_link} target="_blank" rel="noreferrer" style={{ display:"inline-flex",alignItems:"center",gap:8,padding:"10px 20px",background:"#1a1a1a",borderRadius:8,color:"#D4A853",textDecoration:"none",fontSize:14,border:"1px solid #2a2a2a",fontFamily:"'DM Sans',sans-serif" }}>📄 Ouvrir le CV (PDF)</a>
          </div>)}
          {p.notes&&(<div>
            <div style={{ fontSize:11,color:"#666",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:10,fontFamily:"'DM Sans',sans-serif" }}>Notes</div>
            <p style={{ margin:0,fontSize:14,color:"#bbb",lineHeight:1.7,fontFamily:"'DM Sans',sans-serif" }}>{p.notes}</p>
          </div>)}
        </div>
        <div style={{ fontSize:12,color:"#444",textAlign:"right",fontFamily:"'DM Sans',sans-serif" }}>Ajouté le {p.created_at?new Date(p.created_at).toLocaleDateString("fr-FR"):"—"}</div>
      </div>
    );
  };

  // ============== MAIN RENDER ==============
  return (
    <div style={{ minHeight:"100vh",background:"#0a0a0a",color:"#e0e0e0",fontFamily:"'DM Sans',sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      {toast&&<div style={{ position:"fixed",top:24,right:24,zIndex:1000,padding:"12px 24px",background:"#1a1a1a",borderRadius:10,border:"1px solid #2a2a2a",color:"#e0e0e0",fontSize:14,boxShadow:"0 8px 32px rgba(0,0,0,0.5)",animation:"fadeIn 0.3s ease",fontFamily:"'DM Sans',sans-serif" }}>{toast}</div>}
      <style>{`
        @keyframes fadeIn{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        input:focus,select:focus,textarea:focus{border-color:#D4A853!important}
        button:hover{opacity:0.85}
        ::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:#0a0a0a}::-webkit-scrollbar-thumb{background:#2a2a2a;border-radius:3px}
        ::selection{background:#D4A853;color:#0a0a0a}
      `}</style>

      {/* Header */}
      <header style={{ borderBottom:"1px solid #1a1a1a",padding:"16px 32px",display:"flex",alignItems:"center",justifyContent:"space-between",background:"#0d0d0d",position:"sticky",top:0,zIndex:100,flexWrap:"wrap",gap:12 }}>
        <div style={{ display:"flex",alignItems:"center",gap:14 }}>
          <div style={{ width:36,height:36,borderRadius:8,background:"linear-gradient(135deg,#D4A853,#8B6914)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:700,color:"#0d0d0d" }}>T</div>
          <div>
            <h1 style={{ margin:0,fontSize:20,fontFamily:"'Playfair Display',serif",color:"#f5f5f5",fontWeight:600 }}>TalentBase</h1>
            <div style={{ display:"flex",alignItems:"center",gap:6,fontSize:11 }}>
              <span style={{ width:6,height:6,borderRadius:"50%",background:dbStatus==="connected"?"#4ADE80":dbStatus==="loading"?"#FBBF24":"#EF4444",display:"inline-block",boxShadow:dbStatus==="connected"?"0 0 6px #4ADE8060":"none" }}/>
              <span style={{ color:"#666" }}>{dbStatus==="connected"?"Connecté — sync auto":dbStatus==="loading"?"Connexion...":"Erreur de connexion"}</span>
            </div>
          </div>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:12,flexWrap:"wrap" }}>
          <span style={{ fontSize:13,color:"#666" }}>{profiles.length} profil{profiles.length!==1?"s":""}</span>
          {view==="list"&&profiles.length>0&&<button style={{...btnS,padding:"8px 14px",fontSize:12}} onClick={handleExport}>📥 Export CSV</button>}
          {(view==="list"||view==="detail")&&<button style={btnP} onClick={()=>{resetForm();setView("add")}}>+ Nouveau profil</button>}
        </div>
      </header>

      <main style={{ padding:"28px 32px",maxWidth:1200,margin:"0 auto" }}>
        {loading&&<div style={{ display:"flex",justifyContent:"center",alignItems:"center",padding:80,flexDirection:"column",gap:16 }}><div style={{ width:40,height:40,border:"3px solid #1e1e1e",borderTopColor:"#D4A853",borderRadius:"50%",animation:"spin 0.8s linear infinite" }}/><span style={{ color:"#666",fontSize:14 }}>Chargement...</span></div>}
        {!loading&&view==="add"&&renderForm(false)}
        {!loading&&view==="edit"&&renderForm(true)}
        {!loading&&view==="detail"&&renderDetail()}
        {!loading&&view==="list"&&(
          <>
            <div style={{ marginBottom:24 }}>
              <div style={{ display:"flex",gap:12,alignItems:"center",marginBottom:16,flexWrap:"wrap" }}>
                <div style={{ flex:1,position:"relative",minWidth:200 }}>
                  <span style={{ position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:16,color:"#555" }}>🔍</span>
                  <input style={{...inputStyle,paddingLeft:40,background:"#111",borderColor:"#1e1e1e"}} placeholder="Rechercher par nom, poste, entreprise, expertise..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} />
                </div>
                <button style={{...btnS,borderColor:showFilters?"#D4A853":"#2a2a2a",color:showFilters?"#D4A853":"#999",position:"relative"}} onClick={()=>setShowFilters(!showFilters)}>
                  ☰ Filtres
                  {activeFilterCount>0&&<span style={{ position:"absolute",top:-6,right:-6,width:20,height:20,borderRadius:"50%",background:"#D4A853",color:"#0a0a0a",fontSize:11,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center" }}>{activeFilterCount}</span>}
                </button>
                <select style={{...inputStyle,width:"auto",background:"#111",borderColor:"#1e1e1e",cursor:"pointer"}} value={sortBy} onChange={e=>setSortBy(e.target.value)}>
                  <option value="recent">Plus récents</option><option value="name">Nom A-Z</option><option value="rating">Meilleure note</option>
                </select>
              </div>

              {showFilters&&(
                <div style={{ background:"#111",borderRadius:12,padding:24,border:"1px solid #1e1e1e",animation:"fadeIn 0.2s ease" }}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
                    <h3 style={{ margin:0,fontSize:15,color:"#ddd",fontWeight:600 }}>Filtres avancés</h3>
                    <button style={{...btnS,padding:"6px 14px",fontSize:12}} onClick={()=>setFilters({sector:"",xpLevel:"",status:"",expertise:[],location:"",rating:0})}>Réinitialiser</button>
                  </div>
                  <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:16,marginBottom:16 }}>
                    <div><label style={labelStyle}>Secteur</label><select style={{...inputStyle,cursor:"pointer"}} value={filters.sector} onChange={e=>setFilters({...filters,sector:e.target.value})}><option value="">Tous</option>{SECTORS.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
                    <div><label style={labelStyle}>Expérience</label><select style={{...inputStyle,cursor:"pointer"}} value={filters.xpLevel} onChange={e=>setFilters({...filters,xpLevel:e.target.value})}><option value="">Tous</option>{XP_LEVELS.map(x=><option key={x} value={x}>{x}</option>)}</select></div>
                    <div><label style={labelStyle}>Statut</label><select style={{...inputStyle,cursor:"pointer"}} value={filters.status} onChange={e=>setFilters({...filters,status:e.target.value})}><option value="">Tous</option>{STATUSES.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
                    <div><label style={labelStyle}>Localisation</label><input style={inputStyle} placeholder="Paris, Lyon..." value={filters.location} onChange={e=>setFilters({...filters,location:e.target.value})} /></div>
                    <div><label style={labelStyle}>Note minimum</label><div style={{ display:"flex",gap:4,paddingTop:6 }}>
                      {[0,1,2,3,4,5].map(r=>(<button key={r} onClick={()=>setFilters({...filters,rating:r})} style={{ padding:"6px 10px",borderRadius:6,border:`1px solid ${filters.rating===r?"#D4A853":"#2a2a2a"}`,background:filters.rating===r?"#D4A85320":"transparent",color:filters.rating===r?"#D4A853":"#666",cursor:"pointer",fontSize:12,fontFamily:"'DM Sans',sans-serif" }}>{r===0?"Tous":`${r}★+`}</button>))}
                    </div></div>
                  </div>
                  <div><label style={labelStyle}>Expertises</label><div style={{ display:"flex",flexWrap:"wrap",gap:8 }}>
                    {EXPERTISE_TAGS.map(tag=>(<button key={tag} onClick={()=>setFilters({...filters,expertise:filters.expertise.includes(tag)?filters.expertise.filter(t=>t!==tag):[...filters.expertise,tag]})} style={{ padding:"5px 14px",borderRadius:20,border:`1px solid ${filters.expertise.includes(tag)?"#D4A853":"#2a2a2a"}`,background:filters.expertise.includes(tag)?"#D4A85318":"transparent",color:filters.expertise.includes(tag)?"#D4A853":"#777",cursor:"pointer",fontSize:12,fontFamily:"'DM Sans',sans-serif" }}>{tag}</button>))}
                  </div></div>
                </div>
              )}
            </div>

            <div style={{ marginBottom:16,fontSize:13,color:"#555" }}>{filteredProfiles.length} résultat{filteredProfiles.length!==1?"s":""}{activeFilterCount>0&&" (filtré)"}</div>

            {filteredProfiles.length===0&&profiles.length===0?(
              <div style={{ textAlign:"center",padding:"80px 40px",background:"#111",borderRadius:16,border:"1px solid #1e1e1e" }}>
                <div style={{ fontSize:56,marginBottom:20 }}>👥</div>
                <h3 style={{ fontSize:20,color:"#ddd",fontWeight:600,margin:"0 0 10px",fontFamily:"'Playfair Display',serif" }}>Bienvenue sur TalentBase</h3>
                <p style={{ fontSize:14,color:"#666",marginBottom:24,lineHeight:1.7,maxWidth:400,margin:"0 auto 24px" }}>Base de talents partagée. Ajoutez votre premier profil.</p>
                <button style={btnP} onClick={()=>{resetForm();setView("add")}}>+ Ajouter un profil</button>
              </div>
            ):filteredProfiles.length===0?(
              <div style={{ textAlign:"center",padding:"80px 40px",background:"#111",borderRadius:16,border:"1px solid #1e1e1e" }}>
                <div style={{ fontSize:48,marginBottom:16 }}>🔍</div>
                <h3 style={{ fontSize:18,color:"#888",fontWeight:500,margin:"0 0 8px" }}>Aucun profil trouvé</h3>
                <p style={{ fontSize:14,color:"#555" }}>Modifiez vos filtres ou critères de recherche</p>
              </div>
            ):(
              <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
                {filteredProfiles.map(p=>(
                  <div key={p.id} onClick={()=>{setSelectedProfile(p);setView("detail")}} style={{ background:"#111",borderRadius:12,padding:"20px 24px",border:"1px solid #1e1e1e",cursor:"pointer",transition:"all 0.2s",display:"flex",alignItems:"center",gap:20 }}
                    onMouseOver={e=>{e.currentTarget.style.borderColor="#2a2a2a";e.currentTarget.style.background="#141414"}}
                    onMouseOut={e=>{e.currentTarget.style.borderColor="#1e1e1e";e.currentTarget.style.background="#111"}}>
                    <div style={{ width:48,height:48,borderRadius:"50%",flexShrink:0,background:"linear-gradient(135deg,#D4A853,#8B6914)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,fontWeight:700,color:"#0d0d0d",fontFamily:"'DM Sans',sans-serif" }}>{p.first_name?.[0]}{p.last_name?.[0]}</div>
                    <div style={{ flex:1,minWidth:0 }}>
                      <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:4,flexWrap:"wrap" }}>
                        <span style={{ fontSize:16,fontWeight:600,color:"#f0f0f0" }}>{p.first_name} {p.last_name}</span>
                        <StatusDot status={p.status}/><span style={{ fontSize:12,color:"#666" }}>{p.status}</span>
                      </div>
                      <div style={{ fontSize:13,color:"#888",marginBottom:8 }}>{p.job_title}{p.company?` · ${p.company}`:""}{p.location?` · ${p.location}`:""}</div>
                      <div style={{ display:"flex",flexWrap:"wrap",gap:6 }}>
                        {p.sector&&<Badge color="#60A5FA">{p.sector}</Badge>}
                        {p.xp_level&&<Badge color="#A78BFA">{p.xp_level}</Badge>}
                        {p.expertise?.slice(0,3).map(e=><Badge key={e}>{e}</Badge>)}
                        {p.expertise?.length>3&&<span style={{ fontSize:12,color:"#555",alignSelf:"center" }}>+{p.expertise.length-3}</span>}
                      </div>
                    </div>
                    <div style={{ flexShrink:0,textAlign:"right" }}>
                      <StarRating rating={p.rating||0} size={14}/>
                      {p.cv_link&&<div style={{ marginTop:8,fontSize:12,color:"#D4A853" }}>📄 CV</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
