"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Check, LogOut, Plus, Save, ShieldCheck, Trash2 } from "lucide-react";
import Link from "next/link";
import type { PortfolioContent, Project, SkillGroup } from "@/lib/portfolio-content";

type Notice = { tone: "error" | "success"; text: string } | null;
const blankProject = (): Project => ({ id:"", name:"", kind:"Backend", status:"IN PROGRESS", image:"", description:"", descriptionAr:"", tags:[], href:"", github:"", demo:"" });
const blankSkill = (): SkillGroup => ({ id:"", title:"", titleAr:"", skills:[] });

export default function AdminPanel() {
  const [content, setContent] = useState<PortfolioContent | null>(null);
  const [ready, setReady] = useState(false);
  const [username, setUsername] = useState(""); const [password, setPassword] = useState("");
  const [notice, setNotice] = useState<Notice>(null); const [busy, setBusy] = useState(false);
  const [section, setSection] = useState<"projects"|"skills">("projects");

  async function load() {
    try {
      const response = await fetch("/api/admin", { cache:"no-store" });
      if (response.ok) { setContent(await response.json()); setReady(true); }
      else if (response.status === 401) setReady(true);
      else { const result = await response.json(); setNotice({ tone:"error", text:result.error || "Admin setup is incomplete." }); setReady(true); }
    } catch { setNotice({ tone:"error", text:"Could not reach the server." }); setReady(true); }
  }
  useEffect(() => {
    let active = true;
    fetch("/api/admin", { cache:"no-store" }).then(async (response) => {
      if (!active) return;
      if (response.ok) { setContent(await response.json()); setReady(true); }
      else if (response.status === 401) setReady(true);
      else { const result = await response.json(); setNotice({ tone:"error", text:result.error || "Admin setup is incomplete." }); setReady(true); }
    }).catch(() => { if (active) { setNotice({ tone:"error", text:"Could not reach the server." }); setReady(true); } });
    return () => { active = false; };
  }, []);

  async function send(payload: unknown) {
    setBusy(true); setNotice(null);
    try {
      const response = await fetch("/api/admin", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Request failed.");
      return result;
    } catch (error) { setNotice({ tone:"error", text:error instanceof Error ? error.message : "Request failed." }); return null; }
    finally { setBusy(false); }
  }
  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await send({ action:"login", username, password });
    if (result) { setPassword(""); await load(); }
  }
  async function save() {
    if (!content) return;
    const result = await send({ action:"save", content });
    if (result) { setContent(result as PortfolioContent); setNotice({ tone:"success", text:"Saved. The portfolio now serves your updated content." }); }
  }
  async function logout() { await send({ action:"logout" }); setContent(null); setNotice(null); }

  if (!ready) return <main className="admin-screen"><div className="admin-loading">Loading secure workspace…</div></main>;
  if (!content) return <main className="admin-screen"><div className="admin-login"><Link href="/" className="admin-back"><ArrowLeft size={16}/> Portfolio</Link><div className="admin-mark"><ShieldCheck size={21}/><span>PRIVATE WORKSPACE</span></div><h1>Content administration</h1><p>Sign in to manage portfolio projects and skills.</p><form onSubmit={login} className="admin-form"><label>Username<input value={username} onChange={(event)=>setUsername(event.target.value)} autoComplete="username" required/></label><label>Password<input type="password" value={password} onChange={(event)=>setPassword(event.target.value)} autoComplete="current-password" required/></label><button className="admin-primary" disabled={busy}>Sign in</button></form>{notice&&<p className={`admin-notice ${notice.tone}`}>{notice.text}</p>}</div></main>;

  const updateProject = (index: number, patch: Partial<Project>) => setContent((current) => current ? ({...current,projects:current.projects.map((item,i)=>i===index?{...item,...patch}:item)}) : current);
  const updateSkill = (index: number, patch: Partial<SkillGroup>) => setContent((current) => current ? ({...current,skills:current.skills.map((item,i)=>i===index?{...item,...patch}:item)}) : current);
  const addProject = () => { const item=blankProject(); item.id=`project-${Date.now()}`; setContent({...content,projects:[...content.projects,item]}); setSection("projects"); };
  const addSkill = () => { const item=blankSkill(); item.id=`skill-${Date.now()}`; setContent({...content,skills:[...content.skills,item]}); setSection("skills"); };

  return <main className="admin-screen"><div className="admin-workspace"><header className="admin-header"><Link href="/" className="admin-back"><ArrowLeft size={16}/> View portfolio</Link><button className="admin-logout" onClick={logout}><LogOut size={15}/> Sign out</button></header><div className="admin-heading"><div><div className="admin-mark"><ShieldCheck size={19}/><span>PRIVATE WORKSPACE</span></div><h1>Portfolio content</h1><p>Changes are published as soon as you save.</p></div><button className="admin-primary save-button" onClick={save} disabled={busy}><Save size={16}/>{busy?"Saving…":"Save & publish"}</button></div>
    <div className="admin-tabs"><button className={section==="projects"?"active":""} onClick={()=>setSection("projects")}>Projects <span>{content.projects.length}</span></button><button className={section==="skills"?"active":""} onClick={()=>setSection("skills")}>Skills <span>{content.skills.length}</span></button></div>
    {section==="projects"?<section className="admin-list"><div className="admin-list-heading"><div><h2>Projects</h2><p>These appear in the Projects section on your homepage.</p></div><button className="admin-secondary" onClick={addProject}><Plus size={16}/> Add project</button></div>{content.projects.map((project,index)=><article className="admin-card" key={project.id}><div className="admin-card-heading"><div><span className="admin-kicker">PROJECT {String(index+1).padStart(2,"0")}</span><h3>{project.name||"New project"}</h3></div><button className="admin-delete" aria-label={`Delete ${project.name||"project"}`} onClick={()=>setContent({...content,projects:content.projects.filter((_,i)=>i!==index)})}><Trash2 size={16}/></button></div><div className="admin-fields"><label>Project name<input value={project.name} onChange={e=>updateProject(index,{name:e.target.value})} placeholder="Project name"/></label><label>Category<select value={project.kind} onChange={e=>updateProject(index,{kind:e.target.value as Project["kind"]})}><option>Backend</option><option>Enterprise</option><option>SaaS</option><option>DevOps</option></select></label><label>Status<input value={project.status} onChange={e=>updateProject(index,{status:e.target.value})} placeholder="IN PROGRESS"/></label><label>Preview image path<input value={project.image} onChange={e=>updateProject(index,{image:e.target.value})} placeholder="/media/project/preview.png"/></label><label className="wide">Description (English)<textarea value={project.description} onChange={e=>updateProject(index,{description:e.target.value})}/></label><label className="wide">Description (Arabic, optional)<textarea dir="auto" value={project.descriptionAr} onChange={e=>updateProject(index,{descriptionAr:e.target.value})}/></label><label>Technologies <span className="field-hint">comma separated</span><input value={project.tags.join(", ")} onChange={e=>updateProject(index,{tags:e.target.value.split(",").map(x=>x.trim()).filter(Boolean)})} placeholder="ASP.NET Core, SQL Server"/></label><label>Case study path<input value={project.href} onChange={e=>updateProject(index,{href:e.target.value})} placeholder="/projects/project-name"/></label><label>GitHub URL<input value={project.github} onChange={e=>updateProject(index,{github:e.target.value})} placeholder="https://github.com/…"/></label><label>Demo URL or video path<input value={project.demo} onChange={e=>updateProject(index,{demo:e.target.value})} placeholder="/media/project/demo.mp4"/></label></div></article>)}</section>
      :<section className="admin-list"><div className="admin-list-heading"><div><h2>Skills</h2><p>Group related skills into clear categories.</p></div><button className="admin-secondary" onClick={addSkill}><Plus size={16}/> Add skill group</button></div>{content.skills.map((group,index)=><article className="admin-card" key={group.id}><div className="admin-card-heading"><div><span className="admin-kicker">GROUP {String(index+1).padStart(2,"0")}</span><h3>{group.title||"New skill group"}</h3></div><button className="admin-delete" aria-label={`Delete ${group.title||"skill group"}`} onClick={()=>setContent({...content,skills:content.skills.filter((_,i)=>i!==index)})}><Trash2 size={16}/></button></div><div className="admin-fields"><label>Group name (English)<input value={group.title} onChange={e=>updateSkill(index,{title:e.target.value})} placeholder="Backend engineering"/></label><label>Group name (Arabic, optional)<input dir="auto" value={group.titleAr} onChange={e=>updateSkill(index,{titleAr:e.target.value})} placeholder="هندسة الأنظمة الخلفية"/></label><label className="wide">Technologies <span className="field-hint">comma separated</span><textarea value={group.skills.join(", ")} onChange={e=>updateSkill(index,{skills:e.target.value.split(",").map(x=>x.trim()).filter(Boolean)})} placeholder="C#, ASP.NET Core, SQL Server"/></label></div></article>)}</section>}
    <footer className="admin-footer"><span><Check size={14}/> Server-side validation enabled</span><span>Content is stored on this server</span></footer>{notice&&<p className={`admin-notice ${notice.tone}`}>{notice.text}</p>}</div></main>;
}
