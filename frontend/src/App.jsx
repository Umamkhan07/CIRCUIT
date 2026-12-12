import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowUpRight, Award, CheckCircle2, Circle, Code2, FolderKanban, Plus, Search, Trophy, Users, X } from "lucide-react";
import api from "./api";

const palette = ["#dff5e8", "#e8e8ff", "#fff0dc", "#fce4ec", "#e0f2fe"];
const initials = (s = "") => s.split(" ").map(x => x[0]).join("").slice(0, 2).toUpperCase();

function AuthGate({onSuccess}) {
  const [mode,setMode]=useState("login"),[role,setRole]=useState("student"),[form,setForm]=useState({name:"",email:"",password:""}),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  async function submit(e){e.preventDefault();setError("");setBusy(true);try{const {data}=await api.post(`/auth/${mode}`,{...form,role});localStorage.setItem("circuit_token",data.token);onSuccess(data.user);}catch(err){setError(err.response?.data?.message||"Could not connect to CIRCUIT. Check that the API is running.");}finally{setBusy(false);}}
  return <div className="auth-screen"><div className="auth-visual"><div className="brand"><div className="brand-mark"><Activity size={20}/></div><span>CIRCUIT</span></div><div><div className="workspace-label">BUILD TOGETHER</div><h1>Turn what you know into what you can show.</h1><p>Find collaborators, join ambitious projects and build experience that moves you forward.</p></div><small>STUDENT PROJECT COLLABORATION</small></div><div className="auth-side"><form className="auth-card" onSubmit={submit}><div className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</div><h2>{mode==="login"?"Welcome back":"Create your account"}</h2><p>{mode==="login"?"Sign in to your CIRCUIT workspace.":"Join a community that builds by doing."}</p>{mode==="register"&&<><label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>I’m joining as<select value={role} onChange={e=>setRole(e.target.value)}><option value="student">Student</option><option value="creator">Project creator</option></select></label></>}<label>Email<input type="email" required autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" required minLength="8" autoComplete={mode==="login"?"current-password":"new-password"} value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>{error&&<div className="error-banner">{error}</div>}<button className="primary-btn auth-submit" disabled={busy}>{busy?"Please wait…":mode==="login"?"Sign in":"Create account"}</button><p className="auth-switch">{mode==="login"?"New to CIRCUIT?":"Already have an account?"} <button type="button" onClick={()=>{setMode(mode==="login"?"register":"login");setError("")}}>{mode==="login"?"Create an account":"Sign in"}</button></p></form></div></div>;
}

export default function App() {
  const [user,setUser] = useState(null);
  const [authReady,setAuthReady] = useState(false);
  const [view,setView] = useState("overview");
  const [applications,setApplications] = useState([]);
  const [showApply,setShowApply] = useState(false);
  const [applyForm,setApplyForm] = useState({skills:"",message:"",roleApplied:"",weeklyAvailability:""});
  const [projects, setProjects] = useState([]);
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");
  const [statusFilter,setStatusFilter]=useState("all");
  const [savedIds,setSavedIds]=useState([]);
  const [showProfile,setShowProfile]=useState(false);
  const [profileForm,setProfileForm]=useState({headline:"",bio:"",skills:"",interests:"",portfolio:""});
  const [showProject, setShowProject] = useState(false);
  const [showTask, setShowTask] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [projectForm, setProjectForm] = useState({title:"",description:"",techStack:"",duration:"",whoCanApply:"",openRoles:"",learningOutcomes:"",deliverables:"",certificateAvailable:false,certificateDetails:"",gradingDetails:""});
  const [taskForm, setTaskForm] = useState({ title: "", assignee: "" });

  async function loadProjects() {
    try {
      setError("");
      const { data } = await api.get("/projects");
      setProjects(data);
      if (selected) {
        const refreshed = data.find(p => p._id === selected._id);
        if (refreshed) setSelected(refreshed);
      }
    } catch (e) { setError(e.response?.data?.message || "Could not connect to backend. Check that the server and MongoDB are running."); }
    finally { setLoading(false); }
  }
  useEffect(() => { (async()=>{const token=localStorage.getItem("circuit_token");if(token){try{const {data}=await api.get("/auth/me");setUser(data.user);}catch{localStorage.removeItem("circuit_token");}}setAuthReady(true);})(); }, []);
  useEffect(() => { if(user) loadProjects(); }, [user]);
  useEffect(() => { if(user?._id) { setSavedIds(JSON.parse(localStorage.getItem("circuit_saved_"+user._id)||"[]")); setProfileForm({headline:user.headline||"",bio:user.bio||"",skills:(user.skills||[]).join(", "),interests:(user.interests||[]).join(", "),portfolio:user.portfolio||""}); } }, [user]);
  useEffect(() => { if(user?.role==="student"&&(view==="applications"||view==="achievements"))api.get("/applications/mine").then(({data})=>setApplications(data)).catch(e=>setError(e.response?.data?.message||"Could not load applications")); }, [user,view]);

  async function openProject(project) {
    try { const { data } = await api.get(`/projects/${project._id}`); setSelected({...data.project,tasks:data.tasks}); }
    catch (e) { setError(e.response?.data?.message || "Could not load project"); }
  }
  async function createProject(e) {
    e.preventDefault();
    try {
      const openRoles = projectForm.openRoles.split("\n").map(line => { const [role,openings,hours]=line.split("|").map(x=>x.trim()); return {role,openings:Number(openings)||1,weeklyHours:Number(hours)||5}; }).filter(item=>item.role);
      const { data } = await api.post("/projects", {
        ...projectForm,
        techStack: projectForm.techStack.split(",").map(x => x.trim()).filter(Boolean),
        learningOutcomes: projectForm.learningOutcomes.split(",").map(x=>x.trim()).filter(Boolean),
        deliverables: projectForm.deliverables.split(",").map(x=>x.trim()).filter(Boolean),
        openRoles,
        weeklyHours: Math.max(5,...openRoles.map(item=>item.weeklyHours))
      });
      setProjectForm({title:"",description:"",techStack:"",duration:"",whoCanApply:"",openRoles:"",learningOutcomes:"",deliverables:"",certificateAvailable:false,certificateDetails:"",gradingDetails:""});
      setShowProject(false); await loadProjects(); openProject(data);
    } catch (e) { setError(e.response?.data?.message || "Could not create project"); }
  }
  async function createTask(e) {
    e.preventDefault();
    try {
      await api.post("/tasks", { projectId: selected._id, ...taskForm });
      setTaskForm({ title: "", assignee: "" }); setShowTask(false); await openProject(selected); await loadProjects();
    } catch (e) { setError(e.response?.data?.message || "Could not create task"); }
  }
  async function updateTask(task, status) {
    try { await api.patch(`/tasks/${task._id}`, { status }); await openProject(selected); await loadProjects(); }
    catch (e) { setError(e.response?.data?.message || "Could not update task"); }
  }

  async function submitApplication(e){e.preventDefault();try{await api.post("/applications",{projectId:selected._id,skills:applyForm.skills.split(",").map(x=>x.trim()).filter(Boolean),message:applyForm.message,roleApplied:applyForm.roleApplied,weeklyAvailability:Number(applyForm.weeklyAvailability)});setShowApply(false);setApplyForm({skills:"",message:"",roleApplied:"",weeklyAvailability:""});setError("Application submitted successfully.");setView("applications");}catch(e){setError(e.response?.data?.message||"Could not submit application");}}
  async function reviewApplications(project){try{const {data}=await api.get(`/applications/project/${project._id}`);setApplications(data);setView("projectApplications");}catch(e){setError(e.response?.data?.message||"Could not load applications");}}
  async function decideApplication(application,status){try{const {data}=await api.patch(`/applications/${application._id}`,{status});setApplications(applications.map(item=>item._id===application._id?data:item));}catch(e){setError(e.response?.data?.message||"Could not update application");}}
  function signOut(){localStorage.removeItem("circuit_token");setUser(null);setSelected(null);setView("overview");}
  function toggleSaved(id){setSavedIds(current=>{const next=current.includes(id)?current.filter(x=>x!==id):[...current,id];localStorage.setItem("circuit_saved_"+user._id,JSON.stringify(next));return next;});}
  async function saveProfile(e){e.preventDefault();try{const payload={...profileForm,skills:profileForm.skills.split(",").map(x=>x.trim()).filter(Boolean),interests:profileForm.interests.split(",").map(x=>x.trim()).filter(Boolean)};const {data}=await api.patch("/auth/me",payload);setUser(data.user);setShowProfile(false);setError("");}catch(e){setError(e.response?.data?.message||"Could not save profile.");}}
  const filtered = useMemo(() => projects.filter(p => {const text=[p.title,p.description,...(p.techStack||[])].join(" ").toLowerCase();return text.includes(query.toLowerCase())&&(statusFilter==="all"||p.status===statusFilter)&&(view!=="saved"||savedIds.includes(p._id));}), [projects,query,statusFilter,view,savedIds]);
  const totalTasks = projects.reduce((n, p) => n + (p.taskCount || 0), 0);
  const doneTasks = projects.reduce((n, p) => n + (p.completedTasks || 0), 0);

  if(!authReady)return <div className="auth-loading">CIRCUIT</div>;
  if(!user)return <AuthGate onSuccess={setUser}/>;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Activity size={20}/></div><span>CIRCUIT</span></div>
      <div className="workspace-label">WORKSPACE</div>
      <button className={`nav-item ${view==="overview"?"active":""}`} onClick={() => {setSelected(null);setView("overview")}}><FolderKanban size={18}/> Projects</button>
      {user.role==="student"&&<><button className={`nav-item ${view==="achievements"?"active":""}`} onClick={()=>{setSelected(null);setView("achievements")}}><Trophy size={18}/> Achievements</button><button className={`nav-item ${view==="saved"?"active":""}`} onClick={()=>{setSelected(null);setView("saved")}}><CheckCircle2 size={18}/> Saved projects</button><button className={`nav-item ${view==="applications"?"active":""}`} onClick={()=>{setSelected(null);setView("applications")}}><Activity size={18}/> My applications</button></>}
      <button className="nav-item profile-nav" onClick={()=>setShowProfile(true)}><Users size={18}/> My profile</button>
      <div className="sidebar-bottom"><div className="avatar">{initials(user.name)}</div><div><b>{user.name}</b><small>{user.role}</small><button className="signout" onClick={signOut}>Sign out</button></div></div>
    </aside>

    <main className="main">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> Projects</div><div className="top-right"><span className="status-dot"></span> {user.role==="creator"?"Creator workspace":"Student workspace"} <div className="avatar small">{initials(user.name)}</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">ENGINEERING WORKSPACE</div><h1>{selected ? selected.title : view==="saved"?"Saved projects":user.role==="student"?"Discover projects":"Project workspace"}</h1><p>{selected ? selected.description || "Manage tasks and track project progress." : user.role==="student"?"Find a team, learn by building, and grow your portfolio.":"Plan, build and track your team's engineering projects."}</p></div>
          {selected ? (user.role==="creator"&&String(selected.creator?._id||selected.creator)===String(user._id)?<button className="primary-btn" onClick={() => setShowTask(true)}><Plus size={17}/> Add task</button>:user.role==="student"?<button className="primary-btn" onClick={()=>setShowApply(true)}>Apply to project</button>:null) : user.role==="creator"?<button className="primary-btn" onClick={() => setShowProject(true)}><Plus size={17}/> New project</button>:null}
        </div>

        {error && <div className="error-banner">{error}<button onClick={() => setError("")}><X size={16}/></button></div>}
        {view==="achievements" ? <AchievementPanel applications={applications}/> : view==="applications" ? <div className="applications-panel"><div className="section-head"><div><h2>My applications</h2><p>Follow the status of your project applications</p></div></div>{applications.length?applications.map(a=><article className="application-card" key={a._id}><div><b>{a.project?.title||"Project"}</b><p>{a.roleApplied&&<><b>Role:</b> {a.roleApplied} · </>}{a.weeklyAvailability&&<><b>Available:</b> {a.weeklyAvailability} hrs/week · </>}{a.message||"Application submitted"}</p></div><span className={`pill ${a.status==="Accepted"?"green":""}`}>{a.status}</span></article>):<div className="empty-state"><h3>No applications yet</h3><p>Explore projects and apply to join a team.</p></div>}</div> : view==="projectApplications" ? <div className="applications-panel"><button className="back-btn" onClick={()=>{setView("overview");setSelected(null)}}>← Back to projects</button><div className="section-head"><div><h2>Project applications</h2><p>Review students interested in joining your project</p></div></div>{applications.length?applications.map(a=><article className="application-card" key={a._id}><div><b>{a.studentName}</b><p>{a.studentEmail} · {(a.skills||[]).join(", ")}</p><p><b>Role:</b> {a.roleApplied||"Not specified"} · <b>Availability:</b> {a.weeklyAvailability||"—"} hrs/week</p><p>{a.message}</p></div><div className="application-actions"><span className="pill">{a.status}</span>{a.status==="Pending"&&<><button className="secondary-btn" onClick={()=>decideApplication(a,"Rejected")}>Decline</button><button className="primary-btn" onClick={()=>decideApplication(a,"Accepted")}>Accept</button></>}</div></article>):<div className="empty-state"><h3>No applications yet</h3></div>}</div> : selected ? <ProjectDetail project={selected} user={user} onReview={reviewApplications} onBack={() => setSelected(null)} onUpdate={updateTask}/> : <>
          <div className="stats-grid">
            <Stat icon={<FolderKanban/>} label="Total projects" value={projects.length} note="In your workspace"/>
            <Stat icon={<CheckCircle2/>} label="Tasks completed" value={doneTasks} note={`Out of ${totalTasks} total tasks`}/>
            <Stat icon={<Activity/>} label="Overall progress" value={`${totalTasks ? Math.round(doneTasks/totalTasks*100) : 0}%`} note="Across all projects"/>
            <Stat icon={<Users/>} label={user.role==="student"?"Saved projects":"Open projects"} value={user.role==="student"?savedIds.length:projects.filter(p=>p.status==="Planning"||p.status==="In Progress").length} note={user.role==="student"?"Your personal shortlist":"Planning or in progress"}/>
          </div>
          <div className="section-head"><div><h2>{view==="saved"?"Your shortlist":user.role==="student"?"Find your next project":"Your projects"}</h2><p>Search project names, descriptions, or technologies.</p></div><div className="discovery-controls"><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search projects"/></div><select aria-label="Filter by status" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="all">All statuses</option><option>Planning</option><option>In Progress</option><option>Completed</option></select></div></div>
          {loading ? <div className="empty">Loading projects...</div> : filtered.length ? <div className="project-grid">{filtered.map((p,i)=><article className="project-card" key={p._id}>
            <div className="card-top"><div className="project-icon" style={{background:palette[i%palette.length]}}><Code2 size={20}/></div><div className="card-actions"><span className={`pill ${p.status==="In Progress"?"green":""}`}>{p.status}</span>{user.role==="student"&&<button className={`save-btn ${savedIds.includes(p._id)?"saved":""}`} onClick={e=>{e.stopPropagation();toggleSaved(p._id)}} aria-label="Save project">{savedIds.includes(p._id)?"★":"☆"}</button>}</div></div>
            <button className="project-card-open" onClick={()=>openProject(p)}><h3>{p.title}</h3><p className="project-description">{p.description || "No description added yet."}</p>
            <div className="tags">{(p.techStack||[]).slice(0,4).map(t=><span key={t}>{t}</span>)}</div>
            <div className="progress-label"><span>Progress</span><b>{p.progress || 0}%</b></div><div className="progress-track"><div style={{width:`${p.progress||0}%`}}/></div>
            <div className="card-footer"><span>{p.completedTasks||0}/{p.taskCount||0} tasks complete</span><span>View details <ArrowUpRight size={15}/></span></div></button></article>)}</div> : <div className="empty-state"><div className="empty-icon"><FolderKanban/></div><h3>{view==="saved"?"Nothing saved yet":"No matching projects"}</h3><p>{view==="saved"?"Save interesting projects with the star to find them here.":"Try another search or status filter."}</p>{user.role==="creator"&&<button className="primary-btn" onClick={()=>setShowProject(true)}><Plus size={16}/> Create project</button>}</div>}
        </> }
      </div>
    </main>

    {showProfile&&<Modal title="Your profile" close={()=>setShowProfile(false)}><form onSubmit={saveProfile} className="form"><label>Headline<input maxLength="120" placeholder="Computer science student | Frontend developer" value={profileForm.headline} onChange={e=>setProfileForm({...profileForm,headline:e.target.value})}/></label><label>About you<textarea maxLength="1000" placeholder="What are you learning or hoping to build?" value={profileForm.bio} onChange={e=>setProfileForm({...profileForm,bio:e.target.value})}/></label><label>Skills <small>Separate with commas</small><input placeholder="React, UI design, Python" value={profileForm.skills} onChange={e=>setProfileForm({...profileForm,skills:e.target.value})}/></label><label>Interests <small>Separate with commas</small><input placeholder="Climate tech, accessibility" value={profileForm.interests} onChange={e=>setProfileForm({...profileForm,interests:e.target.value})}/></label><label>Portfolio link<input type="url" placeholder="https://…" value={profileForm.portfolio} onChange={e=>setProfileForm({...profileForm,portfolio:e.target.value})}/></label><div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setShowProfile(false)}>Cancel</button><button className="primary-btn">Save profile</button></div></form></Modal>}
    {showApply&&selected&&<Modal title={`Apply to ${selected.title}`} close={()=>setShowApply(false)}><form onSubmit={submitApplication} className="form"><div className="application-project-brief"><b>Project commitment</b><span>{selected.duration||"Duration not specified"} · {selected.whoCanApply||"Open to interested students"}</span></div>{(selected.openRoles||[]).length>0&&<label>Role you’re applying for<select required value={applyForm.roleApplied} onChange={e=>setApplyForm({...applyForm,roleApplied:e.target.value})}><option value="">Choose a role</option>{selected.openRoles.map((r,i)=><option key={i} value={r.role}>{r.role} · {r.openings} opening(s) · {r.weeklyHours||selected.weeklyHours||5} hrs/week</option>)}</select></label>}<label>Your weekly availability (hours)<input type="number" min="1" max="80" required value={applyForm.weeklyAvailability} onChange={e=>setApplyForm({...applyForm,weeklyAvailability:e.target.value})}/></label><label>Skills <small>Separate skills with commas</small><input placeholder="React, design, research" value={applyForm.skills} onChange={e=>setApplyForm({...applyForm,skills:e.target.value})}/></label><label>Message<textarea required placeholder="Tell the project lead why you’d like to join" value={applyForm.message} onChange={e=>setApplyForm({...applyForm,message:e.target.value})}/></label><div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setShowApply(false)}>Cancel</button><button className="primary-btn">Send application</button></div></form></Modal>}
    {showProject && user.role==="creator" && <Modal title="Create a project" close={()=>setShowProject(false)}><form onSubmit={createProject} className="form">
      <label>Project name<input required autoFocus placeholder="e.g. Smart Irrigation System" value={projectForm.title} onChange={e=>setProjectForm({...projectForm,title:e.target.value})}/></label>
      <label>Description<textarea placeholder="What are you building?" value={projectForm.description} onChange={e=>setProjectForm({...projectForm,description:e.target.value})}/></label>
      <label>Tech stack <small>Separate technologies with commas</small><input placeholder="React, Node.js, MongoDB" value={projectForm.techStack} onChange={e=>setProjectForm({...projectForm,techStack:e.target.value})}/></label>
      <label>Project duration<input required placeholder="e.g. 8 weeks" value={projectForm.duration} onChange={e=>setProjectForm({...projectForm,duration:e.target.value})}/></label>
      <label>Who can apply?<textarea placeholder="e.g. Undergraduate students with basic JavaScript knowledge" value={projectForm.whoCanApply} onChange={e=>setProjectForm({...projectForm,whoCanApply:e.target.value})}/></label>
      <label>Roles, openings, hours/week <small>One role per line: role | openings | hours</small><textarea placeholder={"Frontend developer | 2 | 6\nUI designer | 1 | 4"} value={projectForm.openRoles} onChange={e=>setProjectForm({...projectForm,openRoles:e.target.value})}/></label>
      <label>What will students achieve? <small>Separate outcomes with commas</small><textarea placeholder="Build a production API, collaborate with Git" value={projectForm.learningOutcomes} onChange={e=>setProjectForm({...projectForm,learningOutcomes:e.target.value})}/></label>
      <label>Project deliverables <small>Separate with commas</small><input placeholder="Working prototype, project presentation" value={projectForm.deliverables} onChange={e=>setProjectForm({...projectForm,deliverables:e.target.value})}/></label>
      <label className="checkbox-row"><input type="checkbox" checked={projectForm.certificateAvailable} onChange={e=>setProjectForm({...projectForm,certificateAvailable:e.target.checked})}/> Certificate offered upon completion</label>
      {projectForm.certificateAvailable&&<label>Certificate details<input placeholder="Issuer and completion criteria" value={projectForm.certificateDetails} onChange={e=>setProjectForm({...projectForm,certificateDetails:e.target.value})}/></label>}
      <label>Grades or assessment<textarea placeholder="Optional: rubric, grading scale, or feedback students receive" value={projectForm.gradingDetails} onChange={e=>setProjectForm({...projectForm,gradingDetails:e.target.value})}/></label>
      <div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setShowProject(false)}>Cancel</button><button className="primary-btn">Create project</button></div>
    </form></Modal>}
    {showTask && user.role==="creator" && <Modal title="Add a task" close={()=>setShowTask(false)}><form onSubmit={createTask} className="form">
      <label>Task title<input required autoFocus placeholder="e.g. Design database schema" value={taskForm.title} onChange={e=>setTaskForm({...taskForm,title:e.target.value})}/></label>
      <label>Assignee<input placeholder="Team member name" value={taskForm.assignee} onChange={e=>setTaskForm({...taskForm,assignee:e.target.value})}/></label>
      <div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setShowTask(false)}>Cancel</button><button className="primary-btn">Add task</button></div>
    </form></Modal>}
  </div>;
}

function Stat({icon,label,value,note}) { return <div className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>; }
function Modal({title,close,children}) { return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&close()}><div className="modal"><div className="modal-head"><h2>{title}</h2><button onClick={close}><X/></button></div>{children}</div></div>; }
function AchievementPanel({applications}) {
  const completed=applications.filter(item=>item.status==="Accepted"&&item.project?.status==="Completed");
  const active=applications.filter(item=>item.status==="Accepted"&&item.project?.status!=="Completed");
  return <section className="achievement-panel"><div className="section-head"><div><h2>Your achievements</h2><p>Completed projects, outcomes, and credentials shared by project leads.</p></div><div className="achievement-count"><Trophy size={18}/><b>{completed.length}</b><span>completed</span></div></div>
    {completed.length?<div className="achievement-grid">{completed.map(item=>{const p=item.project||{};return <article className="achievement-card" key={item._id}><div className="achievement-card-top"><span className="achievement-icon"><Award size={20}/></span><span className="pill green">Completed</span></div><h3>{p.title}</h3><p className="achievement-meta">{item.roleApplied||"Project contributor"} · Led by {p.creator?.name||"Project lead"}</p><p className="achievement-meta">Duration: {p.duration||"Not specified"}</p>{(p.learningOutcomes||[]).length>0&&<div><b>Achieved</b><ul>{p.learningOutcomes.map((outcome,i)=><li key={i}>{outcome}</li>)}</ul></div>}{p.certificateAvailable&&<div className="credential-box"><b>Certificate offered</b><p>{p.certificateDetails||"The project lead has marked a certificate as available."}</p></div>}{p.gradingDetails&&<div className="credential-box"><b>Assessment</b><p>{p.gradingDetails}</p></div>}</article>})}</div>:<div className="empty-state"><div className="empty-icon"><Trophy/></div><h3>Your project achievements will show up here</h3><p>When a project you were accepted into is marked completed, its outcomes and any listed credentials will appear here.</p></div>}
    {active.length>0&&<div className="active-achievements"><h3>Accepted projects in progress</h3>{active.map(item=><div className="application-card" key={item._id}><div><b>{item.project?.title}</b><p>{item.roleApplied||"Project contributor"} · {item.project?.duration||"Duration not specified"}</p></div><span className="pill">In progress</span></div>)}</div>}
  </section>;
}

function ProjectDetail({project,user,onReview,onBack,onUpdate}) {
  const tasks = project.tasks || [];
  const creatorId=project.creator?._id||project.creator;
  const leader=project.creator&&typeof project.creator==="object"?project.creator:null;
  return <div className="detail-wrap"><button className="back-btn" onClick={onBack}>← Back to projects</button>
    <div className="detail-summary"><div><span className="eyebrow">PROJECT DETAILS</span><h2>{project.title}</h2><p>{project.description||"Project details and participation requirements."}</p><div className="tags">{(project.techStack||[]).map(t=><span key={t}>{t}</span>)}</div><p className="project-leader"><b>Project lead:</b> {leader?.name||"Creator"}{leader?.headline?(" · "+leader.headline):""}</p></div><div className="detail-progress"><strong>{tasks.length ? Math.round(tasks.filter(t=>t.status==="Done").length/tasks.length*100):0}%</strong><span>completed</span></div></div>
    <div className="opportunity-grid"><article className="opportunity-card"><span className="eyebrow">TIME COMMITMENT</span><h3>{project.duration||"Duration not specified"}</h3><p>Weekly hours vary by role; see openings below.</p></article><article className="opportunity-card"><span className="eyebrow">WHO CAN APPLY</span><p>{project.whoCanApply||"Open to interested students. Review each role before applying."}</p></article></div>
    <div className="section-head"><div><h2>Open roles</h2><p>Choose the role that best fits your skills and availability.</p></div></div>
    {(project.openRoles||[]).length?<div className="role-grid">{project.openRoles.map((role,i)=><article className="role-card" key={i}><h3>{role.role}</h3><p>{role.openings||1} opening(s) · {role.weeklyHours||project.weeklyHours||5} hours per week</p></article>)}</div>:<div className="opportunity-card"><p>No specific roles listed yet. Contact the project lead about contributing.</p></div>}
    <div className="opportunity-grid outcome-grid"><article className="opportunity-card"><span className="eyebrow">WHAT YOU’LL ACHIEVE</span>{(project.learningOutcomes||[]).length?<ul>{project.learningOutcomes.map((item,i)=><li key={i}>{item}</li>)}</ul>:<p>Project outcomes have not been listed yet.</p>}{(project.deliverables||[]).length>0&&<><b>Deliverables</b><ul>{project.deliverables.map((item,i)=><li key={i}>{item}</li>)}</ul></>}</article><article className="opportunity-card"><span className="eyebrow">RECOGNITION</span>{project.certificateAvailable?<><h3>Certificate offered</h3><p>{project.certificateDetails||"Details to be confirmed by the project lead."}</p></>:<p>No certificate has been listed for this project.</p>}{project.gradingDetails&&<div className="credential-box"><b>Grades and assessment</b><p>{project.gradingDetails}</p></div>}</article></div>
    <div className="section-head"><div><h2>Project tasks</h2><p>Track work across your project</p></div><div className="detail-actions">{user.role==="creator"&&String(creatorId)===String(user._id)&&<button className="secondary-btn" onClick={()=>onReview(project)}>Review applications</button>}<span className="task-count">{tasks.length} tasks</span></div></div>
    {tasks.length ? <div className="task-list">{tasks.map(task=><div className="task-row" key={task._id}><div className="task-title"><span className={"task-dot "+(task.status==="Done"?"done":task.status==="In Progress"?"doing":"")}></span><div><b>{task.title}</b><small>{task.assignee || "Unassigned"}</small></div></div><select value={task.status} disabled={user.role!=="creator"||String(creatorId)!==String(user._id)} onChange={e=>onUpdate(task,e.target.value)}><option>To Do</option><option>In Progress</option><option>Done</option></select></div>)}</div> : <div className="empty-state compact"><div className="empty-icon"><Circle/></div><h3>No tasks yet</h3><p>Add tasks to start tracking project progress.</p></div>}
  </div>;
}
