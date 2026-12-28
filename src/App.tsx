import { useMemo, useRef, useState } from "react";
import {
  Bird, BriefcaseBusiness, Check, ChevronDown, ChevronRight, CircleHelp, Code2,
  Coins, Crown, Download, FileText, Folder, FolderOpen, Home, Library, Maximize2,
  Menu, MessageSquare, Mic, MoreHorizontal, Paperclip, PanelRightClose, Plus,
  Puzzle, RefreshCw, Send, Settings, ShieldCheck, Smartphone, Sparkles, Terminal,
  Upload, Users, WandSparkles, X, Monitor, ClipboardList, BarChart3
} from "lucide-react";

type Role = "pia" | "user";
type Message = { id: number; role: Role; text: string; time: string };
type WorkTab = "Sohbet" | "Görevler" | "Dosyalar" | "Rapor";
type OutputTab = "Önizleme" | "Kod" | "Dosyalar" | "Terminal";

const starterHtml = '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;padding:28px;background:#f6f8fc;color:#17233d;font:14px Inter,Arial,sans-serif}.app{max-width:760px;margin:auto}.side{position:absolute;left:0;top:0;bottom:0;width:130px;background:#071b43;color:white;padding:24px 14px}.main{margin-left:150px}h1{font-size:26px;margin:8px 0}p{color:#69758d}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:24px 0}.card{background:white;border:1px solid #e7ebf3;border-radius:12px;padding:16px}.num{font-size:23px;font-weight:800;margin-top:10px}.chart{height:150px;display:flex;align-items:end;gap:12px;padding:20px}.bar{flex:1;background:#2d6de8;border-radius:5px 5px 0 0}.bar:nth-child(1){height:30%}.bar:nth-child(2){height:52%}.bar:nth-child(3){height:43%}.bar:nth-child(4){height:72%}.bar:nth-child(5){height:65%}.bar:nth-child(6){height:92%}@media(max-width:560px){.side{display:none}.main{margin:0}.stats{grid-template-columns:repeat(2,1fr)}}</style></head><body><div class="app"><div class="main"><small>GENEL BAKIŞ</small><h1>Hoş geldiniz! 👋</h1><p>Projelerinizi, görevlerinizi ve ekibinizi tek yerden yönetin.</p><div class="stats"><div class="card">Projeler<div class="num">12</div></div><div class="card">Görevler<div class="num">86</div></div><div class="card">Ekip<div class="num">8</div></div><div class="card">İlerleme<div class="num">%74</div></div></div><div class="card"><b>Proje ilerlemesi</b><div class="chart"><i class="bar"></i><i class="bar"></i><i class="bar"></i><i class="bar"></i><i class="bar"></i><i class="bar"></i></div></div></div></div></body></html>';

function App() {
  const [activeNav, setActiveNav] = useState("Çalışma Alanı");
  const [workTab, setWorkTab] = useState<WorkTab>("Sohbet");
  const [outputTab, setOutputTab] = useState<OutputTab>("Önizleme");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: "user", text: "Bana modern bir SaaS proje yönetim uygulaması oluştur. React, TypeScript ve Tailwind kullan.", time: "12:10" },
    { id: 2, role: "pia", text: "Anlaşıldı ortak. 🚀 Bu arayüz sürümünde çalışma akışını ve önizleme alanını hazırladım. Gerçek proje üretimi için PIA servis bağlantısı henüz etkin değil.", time: "12:10" }
  ]);
  const [projects, setProjects] = useState(["SaaS Yönetim Paneli", "E-ticaret Platformu", "Mobil Uygulama"]);
  const [activeProject, setActiveProject] = useState("SaaS Yönetim Paneli");
  const [projectInput, setProjectInput] = useState("");
  const [showProjectInput, setShowProjectInput] = useState(false);
  const [openProjectMenu, setOpenProjectMenu] = useState<string | null>(null);
  const [pinnedProjects, setPinnedProjects] = useState<string[]>([]);
  const [archivedProjects, setArchivedProjects] = useState<string[]>([]);
  const [libraryOpen, setLibraryOpen] = useState(true);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileOutputOpen, setMobileOutputOpen] = useState(false);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [notice, setNotice] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [html, setHtml] = useState<string | null>(starterHtml);
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalLines, setTerminalLines] = useState<string[]>(["CHAYTON Terminal", "Bu arayüz demosunda gerçek terminal bağlantısı etkin değil."]);
  const fileInput = useRef<HTMLInputElement>(null);

  const addNotice = (value: string) => { setNotice(value); window.setTimeout(() => setNotice(""), 2800); };
  const sendMessage = () => {
    const value = draft.trim();
    if (!value) return;
    const now = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    setMessages((old) => [...old, { id: Date.now(), role: "user", text: value, time: now }]);
    setDraft("");
    addNotice("Mesaj yerel demo sohbetine eklendi. PIA servisi bağlı değil.");
  };
  const projectLink = (name: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("project", name);
    return url.toString();
  };
  const copyProjectLink = async (name: string) => {
    try {
      await navigator.clipboard.writeText(projectLink(name));
      addNotice("Proje bağlantısı kopyalandı.");
    } catch {
      addNotice("Bağlantı kopyalanamadı. Tarayıcı pano iznini kontrol edin.");
    }
    setOpenProjectMenu(null);
  };
  const shareProject = async (name: string) => {
    const url = projectLink(name);
    try {
      if (navigator.share) await navigator.share({ title: name, text: "CHAYTON proje bağlantısı", url });
      else {
        await navigator.clipboard.writeText(url);
        addNotice("Paylaşım desteklenmiyor; proje bağlantısı kopyalandı.");
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") addNotice("Proje paylaşımı başlatılamadı.");
    }
    setOpenProjectMenu(null);
  };
  const togglePinProject = (name: string) => {
    const isPinned = pinnedProjects.includes(name);
    setPinnedProjects((items) => isPinned ? items.filter((item) => item !== name) : [...items, name]);
    setOpenProjectMenu(null);
    addNotice(isPinned ? "Proje sabitlemeden çıkarıldı." : "Proje sabitlendi.");
  };
  const archiveProject = (name: string) => {
    setArchivedProjects((items) => [...items, name]);
    if (activeProject === name) {
      const next = projects.find((item) => item !== name && !archivedProjects.includes(item));
      setActiveProject(next ?? "");
    }
    setOpenProjectMenu(null);
    addNotice("Proje arşive taşındı.");
  };
  const restoreProject = (name: string) => {
    setArchivedProjects((items) => items.filter((item) => item !== name));
    setOpenProjectMenu(null);
    addNotice("Proje arşivden çıkarıldı.");
  };
  const renameProject = (oldName: string) => {
    const nextName = window.prompt("Yeni proje adı", oldName)?.trim();
    if (!nextName || nextName === oldName) return;
    if (projects.some((item) => item.toLocaleLowerCase("tr-TR") === nextName.toLocaleLowerCase("tr-TR"))) {
      addNotice("Bu isimde bir proje zaten var.");
      return;
    }
    setProjects((items) => items.map((item) => item === oldName ? nextName : item));
    setPinnedProjects((items) => items.map((item) => item === oldName ? nextName : item));
    setArchivedProjects((items) => items.map((item) => item === oldName ? nextName : item));
    if (activeProject === oldName) setActiveProject(nextName);
    setOpenProjectMenu(null);
    addNotice("Proje adı güncellendi.");
  };
  const deleteProject = (name: string) => {
    if (!window.confirm(`“${name}” projesini silmek istiyor musunuz?`)) return;
    const remaining = projects.filter((item) => item !== name && !archivedProjects.includes(item));
    setProjects((items) => items.filter((item) => item !== name));
    setPinnedProjects((items) => items.filter((item) => item !== name));
    setArchivedProjects((items) => items.filter((item) => item !== name));
    if (activeProject === name) setActiveProject(remaining[0] ?? "");
    setOpenProjectMenu(null);
    addNotice("Proje listeden kaldırıldı.");
  };
  const addProject = () => {
    const value = projectInput.trim();
    if (!value) return;
    setProjects((old) => [...old, value]);
    setActiveProject(value);
    setProjectInput("");
    setShowProjectInput(false);
    addNotice("Proje bu oturum için eklendi.");
  };
  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    setFiles((old) => [...old, ...Array.from(list)]);
    addNotice("Dosyalar yalnızca bu tarayıcı oturumunda listeleniyor; sunucuya yüklenmedi.");
  };
  const fileRows = useMemo(() => files.map((file) => ({ name: file.name, size: Math.max(1, Math.round(file.size / 1024)) + " KB" })), [files]);
  const runTerminalLine = () => {
    if (!terminalInput.trim()) return;
    setTerminalLines((old) => [...old, "$ " + terminalInput, "Terminal servisi bağlı olmadığı için komut çalıştırılmadı."]);
    setTerminalInput("");
  };

  const workTabs: { label: WorkTab; icon: typeof MessageSquare }[] = [
    { label: "Sohbet", icon: MessageSquare }, { label: "Görevler", icon: ClipboardList },
    { label: "Dosyalar", icon: FileText }, { label: "Rapor", icon: BarChart3 }
  ];
  const outputTabs: { label: OutputTab; icon: typeof Monitor }[] = [
    { label: "Önizleme", icon: Monitor }, { label: "Kod", icon: Code2 },
    { label: "Dosyalar", icon: Folder }, { label: "Terminal", icon: Terminal }
  ];

  return (
    <main className={"workspace " + (!previewOpen ? "preview-collapsed " : "")}>
      <aside className={"sidebar " + (mobileNavOpen ? "sidebar-open" : "")}>
        <div className="brand">
          <div className="brand-symbol"><Bird size={34} strokeWidth={2.1} /></div>
          <div className="brand-name"><strong>CHAYTON</strong><span>See Further. Build Faster.</span></div>
          <button className="mobile-close icon-btn" onClick={() => setMobileNavOpen(false)} aria-label="Menüyü kapat"><X size={18}/></button>
        </div>
        <nav className="primary-nav">
          <button className={"nav-link " + (activeNav === "Çalışma Alanı" ? "active" : "")} onClick={() => setActiveNav("Çalışma Alanı")}><Home/>Çalışma Alanı</button>
          <button className={"nav-link " + (activeNav === "Projeler" ? "active" : "")} onClick={() => setActiveNav("Projeler")}><Folder/>Projeler</button>
          <button className="nav-link" onClick={() => setLibraryOpen(!libraryOpen)}><Library/><span>Kütüphane</span>{libraryOpen ? <ChevronDown className="nav-chevron"/> : <ChevronRight className="nav-chevron"/>}</button>
          {libraryOpen && <div className="sub-nav"><button onClick={() => setActiveNav("Dosyalar")}>Dosyalarım</button><button onClick={() => setActiveNav("Şablonlar")}>Şablonlar</button></div>}
          <button className={"nav-link " + (activeNav === "Eklentiler" ? "active" : "")} onClick={() => setActiveNav("Eklentiler")}><Puzzle/>Eklentiler</button>
          <button className={"nav-link " + (activeNav === "Beceriler" ? "active" : "")} onClick={() => setActiveNav("Beceriler")}><ShieldCheck/>Beceriler</button>
          <button className="nav-link" onClick={() => setToolsOpen(!toolsOpen)}><WandSparkles/>Araçlar{toolsOpen ? <ChevronDown className="nav-chevron"/> : <ChevronRight className="nav-chevron"/>}</button>
          {toolsOpen && <div className="sub-nav"><button onClick={() => setActiveNav("Görsel araçları")}>Görsel araçları</button><button onClick={() => setActiveNav("Geliştirici araçları")}>Geliştirici araçları</button></div>}
        </nav>
        <div className="project-section">
          <div className="project-section-heading"><span>PROJELERİM</span><button className="new-project-btn" onClick={() => { setProjectInput(""); setShowProjectInput(true); }} aria-label="Yeni proje"><Plus size={17}/></button></div>
          {showProjectInput && <div className="project-create-row"><input autoFocus value={projectInput} onChange={(e) => setProjectInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addProject(); if (e.key === "Escape") setShowProjectInput(false); }} placeholder="Proje adı..."/><button onClick={addProject} aria-label="Projeyi oluştur"><Check size={15}/></button></div>}
          <div className="project-list">{projects.filter((project) => !archivedProjects.includes(project)).sort((a, b) => Number(pinnedProjects.includes(b)) - Number(pinnedProjects.includes(a))).map((project) => <div key={project} className={"project-row " + (activeProject === project ? "selected" : "")}>
            <button className={"project-item " + (activeProject === project ? "selected" : "")} onClick={() => { setActiveProject(project); setActiveNav("Çalışma Alanı"); setOpenProjectMenu(null); }}><Folder size={16}/><span>{project}</span>{pinnedProjects.includes(project) && <span className="project-pin-mark" title="Sabitlendi">◆</span>}</button>
            <button className="project-more-btn" aria-label={project + " proje seçenekleri"} aria-expanded={openProjectMenu === project} onClick={(event) => { event.stopPropagation(); setOpenProjectMenu(openProjectMenu === project ? null : project); }}><MoreHorizontal size={18}/></button>
            {openProjectMenu === project && <div className="project-context-menu">
              <button onClick={() => togglePinProject(project)}>{pinnedProjects.includes(project) ? "Sabitlemeyi kaldır" : "Sabitle"}</button>
              <button onClick={() => copyProjectLink(project)}>Bağlantıyı kopyala</button>
              <button onClick={() => shareProject(project)}>Paylaş</button>
              <button onClick={() => { setOpenProjectMenu(null); archiveProject(project); }}>Arşive gönder</button>
              <button onClick={() => { setOpenProjectMenu(null); renameProject(project); }}>Yeniden adlandır</button>
              <button className="danger" onClick={() => deleteProject(project)}>Projeyi sil</button>
            </div>}
          </div>)}</div>
          {archivedProjects.length > 0 && <div className="archived-projects">
            <span>ARŞİVLENENLER</span>
            {archivedProjects.map((project) => <div key={project} className="project-row archived-row">
              <button className="project-item" onClick={() => { setActiveProject(project); setActiveNav("Çalışma Alanı"); setOpenProjectMenu(null); }}><Folder size={16}/><span>{project}</span></button>
              <button className="project-more-btn" aria-label={project + " arşiv seçenekleri"} aria-expanded={openProjectMenu === project} onClick={() => setOpenProjectMenu(openProjectMenu === project ? null : project)}><MoreHorizontal size={18}/></button>
              {openProjectMenu === project && <div className="project-context-menu">
                <button onClick={() => restoreProject(project)}>Arşivden çıkar</button>
                <button onClick={() => copyProjectLink(project)}>Bağlantıyı kopyala</button>
                <button onClick={() => shareProject(project)}>Paylaş</button>
                <button className="danger" onClick={() => deleteProject(project)}>Projeyi sil</button>
              </div>}
            </div>)}
          </div>}
        </div>
        <div className="sidebar-bottom">
          <button className="profile-card" onClick={() => setActiveNav("Kullanıcı profili")}>
            <span className="profile-avatar"><Users size={20}/></span>
            <span className="profile-meta"><strong>Kullanıcı</strong><small>Hesap ve tercihler</small></span>
            <ChevronDown size={16}/>
          </button>
          <button className={"settings-link " + (activeNav === "Ayarlar" ? "active" : "")} onClick={() => setActiveNav("Ayarlar")}><Settings/>Ayarlar</button>
        </div>
      </aside>

      {mobileNavOpen && <button className="mobile-scrim" onClick={() => setMobileNavOpen(false)} aria-label="Menüyü kapat"/>}

      <section className="conversation-panel">
        {activeNav === "Ayarlar" ? <div className="settings-view">
          <div className="settings-heading"><span className="settings-eyebrow">HESAP YÖNETİMİ</span><h1>Ayarlar</h1><p>Planınızı, kredi kullanımınızı ve hesap tercihlerinizi yönetin.</p></div>
          <section className="settings-section">
            <div className="settings-section-title"><div><h2>Planım</h2><p>Mevcut abonelik ve paket bilgileriniz.</p></div><span className="settings-status">Aktif</span></div>
            <div className="settings-plan-card"><div className="settings-plan-icon"><Crown size={24}/></div><div className="settings-plan-copy"><span>MEVCUT PLAN</span><strong>PRO Plan</strong><small>Ücretlendirme ve plan yükseltme seçenekleri</small></div><button className="outline-btn" onClick={() => addNotice("Plan yönetimi henüz faturalandırma servisine bağlı değil.")}>Planı yönet <ChevronRight size={15}/></button></div>
          </section>
          <section className="settings-section">
            <div className="settings-section-title"><div><h2>Kredi skoru ve bakiyesi</h2><p>Kullanılabilir krediniz ve dönem kullanımınız.</p></div></div>
            <div className="credit-settings-card"><div className="credit-score-top"><div><span>KULLANILABİLİR KREDİ</span><strong>24.680 <small>/ 50.000</small></strong></div><div className="credit-score-number"><Coins size={20}/><b>49,36%</b><small>Kredi seviyesi</small></div></div><div className="credit-settings-track"><span/></div><div className="credit-settings-foot"><span>24.680 kredi kullanılabilir</span><span>50.000 kredi toplam</span></div></div>
          </section>
          <section className="settings-section">
            <div className="settings-section-title"><div><h2>Hesap tercihleri</h2><p>Kişisel çalışma alanı ayarlarınız.</p></div></div>
            <div className="settings-preference-row"><span className="preference-icon"><Users size={18}/></span><span><strong>Kullanıcı profili</strong><small>Profil ve hesap bilgileri</small></span><button className="icon-btn" onClick={() => addNotice("Profil ayarları yakında etkinleştirilecek.")}><ChevronRight/></button></div>
            <div className="settings-preference-row"><span className="preference-icon"><ShieldCheck size={18}/></span><span><strong>Güvenlik ve izinler</strong><small>Oturum ve çalışma alanı güvenliği</small></span><button className="icon-btn" onClick={() => addNotice("Güvenlik ayarları yakında etkinleştirilecek.")}><ChevronRight/></button></div>
          </section>
        </div> : <>
        <header className="work-header">
          <button className="mobile-menu icon-btn" onClick={() => setMobileNavOpen(true)} aria-label="Menüyü aç"><Menu/></button>
          <div className="work-tabs" role="tablist" aria-label="Çalışma alanı sekmeleri">
            {workTabs.map(({label, icon: Icon}) => <button key={label} className={"work-tab " + (workTab === label ? "selected" : "")} onClick={() => setWorkTab(label)} role="tab" aria-selected={workTab === label}><Icon size={19}/>{label}</button>)}
          </div>
          <div className="work-project">
            <span className="online-dot"/>
            <span className="work-project-name"><Folder size={15}/>{activeProject || "Proje seçilmedi"}</span>
            <button className="work-project-more" aria-label="Açık proje seçenekleri" aria-expanded={openProjectMenu === "__active__"} onClick={() => setOpenProjectMenu(openProjectMenu === "__active__" ? null : "__active__")}><MoreHorizontal size={19}/></button>
            {openProjectMenu === "__active__" && activeProject && <div className="work-project-menu">
              <button onClick={() => togglePinProject(activeProject)}>{pinnedProjects.includes(activeProject) ? "Sabitlemeyi kaldır" : "Sabitle"}</button>
              <button onClick={() => copyProjectLink(activeProject)}>Bağlantıyı kopyala</button>
              <button onClick={() => shareProject(activeProject)}>Paylaş</button>
              <button onClick={() => { setOpenProjectMenu(null); archiveProject(activeProject); }}>Arşive gönder</button>
              <button onClick={() => { setOpenProjectMenu(null); renameProject(activeProject); }}>Yeniden adlandır</button>
              <button className="danger" onClick={() => deleteProject(activeProject)}>Projeyi sil</button>
            </div>}
          </div>
        </header>

        {workTab === "Sohbet" && <>
          <div className="chat-stream">
            <div className="date-label">BUGÜN, 12:10</div>
            {messages.map((message) => message.role === "user" ? (
              <div className="chat-message user-message" key={message.id}>
                <div className="message-time">{message.time}</div>
                <div className="user-bubble">{message.text}</div>
                <div className="user-avatar"><Users size={17}/></div>
              </div>
            ) : (
              <div className="chat-message pia-message" key={message.id}>
                <div className="pia-avatar"><Bird size={23}/></div>
                <div className="pia-message-body">
                  <div className="pia-heading"><strong>PIA</strong><span>Master Controller</span><time>{message.time}</time></div>
                  <div className="pia-bubble">
                    <p>{message.text}</p>
                    <div className="work-status-card">
                      <div className="status-row"><Check className="complete-icon"/>Arayüz bileşenleri yerleştirildi</div>
                      <div className="status-row"><Check className="complete-icon"/>Üç panelli yerleşim hazırlandı</div>
                      <div className="status-row"><span className="pending-ring"/>Gerçek PIA ve backend bağlantısı bekleniyor</div>
                    </div>
                  </div>
                  <div className="activity-card"><span className="activity-icon"><Code2/></span><span><strong>Workspace arayüzü hazır</strong><small>Gerçek PIA, görev ve proje servisleri henüz bağlanmadı.</small></span></div>
                </div>
              </div>
            ))}
          </div>
          <div className="composer-wrap">
            <div className="composer">
              <button className="attach-btn" onClick={() => fileInput.current?.click()} aria-label="Dosya ekle"><Plus size={22}/></button>
              <input ref={fileInput} type="file" multiple hidden onChange={(e) => {handleFiles(e.target.files); e.currentTarget.value="";}}/>
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={1} placeholder="PIA ile konuşun..." onKeyDown={(e) => {if(e.key==="Enter" && !e.shiftKey && !e.nativeEvent.isComposing){e.preventDefault();sendMessage();}}}/>
              <button className="voice-btn" onClick={() => addNotice("Sesli giriş servisi henüz bağlı değil.")} aria-label="Sesli giriş"><Mic size={20}/></button>
              <button className="send-btn" onClick={sendMessage} disabled={!draft.trim()} aria-label="Mesajı gönder"><Send size={20}/></button>
            </div>
            <div className="composer-hint">Enter ile gönder · Shift + Enter ile yeni satır</div>
          </div>
        </>}

        {workTab === "Görevler" && <div className="tab-content"><div className="section-title"><div><h2>Görevler</h2><p>Proje çalışma akışının görev görünümü.</p></div><span className="soft-chip">Demo görünümü</span></div><div className="task-list"><div className="task-item"><span className="task-check done"><Check/></span><span><strong>Workspace arayüzünü oluştur</strong><small>Tamamlandı · Arayüz</small></span><span className="task-state done-text">Tamamlandı</span></div><div className="task-item"><span className="task-check done"><Check/></span><span><strong>Üç panelli yerleşimi düzenle</strong><small>Tamamlandı · UI/UX</small></span><span className="task-state done-text">Tamamlandı</span></div><div className="task-item"><span className="task-check active-task"/><span><strong>PIA backend bağlantısı</strong><small>Servis entegrasyonu gerekli</small></span><span className="task-state">Bekliyor</span></div></div></div>}
        {workTab === "Dosyalar" && <div className="tab-content"><div className="section-title"><div><h2>Dosyalar</h2><p>Bu oturumda seçilen dosyalar.</p></div><button className="outline-btn" onClick={() => fileInput.current?.click()}><Upload size={15}/> Dosya ekle</button></div>{fileRows.length ? fileRows.map((file) => <div className="simple-file" key={file.name}><FileText/><strong>{file.name}</strong><small>{file.size}</small></div>) : <div className="empty-state"><FolderOpen size={30}/><strong>Henüz dosya eklenmedi</strong><p>Dosya seçtiğinizde burada listelenecek. Sunucuya yükleme henüz etkin değil.</p><button className="outline-btn" onClick={() => fileInput.current?.click()}><Plus size={15}/> Dosya seç</button></div>}</div>}
        {workTab === "Rapor" && <div className="tab-content"><div className="section-title"><div><h2>Çalışma raporu</h2><p>Mevcut arayüz sürümünün kapsamı.</p></div></div><div className="report-card"><BarChart3/><div><strong>Workspace UI V1</strong><p>Üç panelli arayüz, sohbet görünümü, proje seçimi ve responsive navigasyon.</p><small>Bu rapor gerçek görev telemetrisi veya backend çalışma kaydı değildir.</small></div></div></div>}
        </>}
      </section>

      {previewOpen && <aside className={"output-panel " + (mobileOutputOpen ? "mobile-output-open" : "")}>
        <header className="output-header">
          <div className="output-tabs" role="tablist" aria-label="Çıktı paneli sekmeleri">
            {outputTabs.map(({label, icon: Icon}) => <button key={label} className={"output-tab " + (outputTab === label ? "selected" : "")} onClick={() => setOutputTab(label)} role="tab" aria-selected={outputTab === label}><Icon size={18}/>{label}</button>)}
          </div>
          <button className="icon-btn expand-btn" onClick={() => { if (mobileOutputOpen) setMobileOutputOpen(false); else setPreviewOpen(false); }} aria-label="Önizleme panelini kapat"><X size={18}/></button>
        </header>
        {outputTab === "Önizleme" && <div className="preview-area">
          <div className="preview-address"><span className="online-dot"/><strong>Canlı Önizleme</strong><div className="url-field">http://localhost:5173</div><button className="icon-btn" onClick={() => addNotice("Bu örnek arayüzde gerçek geliştirme sunucusu bağlı değil.")} aria-label="Önizleme adresini aç"><Maximize2 size={17}/></button></div>
          <div className={"browser-frame " + device}>
            {html ? <iframe title="Proje önizlemesi" sandbox="allow-forms" srcDoc={html}/> : <div className="empty-state"><Monitor/><strong>Önizleme bekleniyor</strong><p>Henüz gösterilecek bir proje çıktısı yok.</p></div>}
          </div>
          <div className="preview-controls">
            <div className="device-switch"><button className={device==="desktop"?"chosen":""} onClick={() => setDevice("desktop")} aria-label="Masaüstü görünümü"><Monitor size={18}/></button><button className={device==="mobile"?"chosen":""} onClick={() => setDevice("mobile")} aria-label="Mobil görünüm"><Smartphone size={18}/></button></div>
            <div className="preview-control-actions"><button className="icon-btn" onClick={() => addNotice("Önizleme yenileme isteği alındı; gerçek dev server bağlı değil.")} aria-label="Yenile"><RefreshCw size={19}/></button><button className="icon-btn" onClick={() => addNotice("Tam ekran önizleme gerçek tarayıcı servisi bağlandığında etkinleşecek.")} aria-label="Tam ekran"><Maximize2 size={18}/></button></div>
          </div>
        </div>}
        {outputTab === "Kod" && <div className="output-content"><div className="output-content-title"><Code2/><strong>Kaynak kod</strong></div><pre className="code-preview">{html || "Henüz görüntülenecek kaynak kod yok."}</pre></div>}
        {outputTab === "Dosyalar" && <div className="output-content"><div className="output-content-title"><Folder/><strong>Proje dosyaları</strong><button className="outline-btn small" onClick={() => fileInput.current?.click()}><Plus size={14}/> Ekle</button></div>{fileRows.map((file) => <div className="simple-file" key={file.name}><FileText/><strong>{file.name}</strong><small>{file.size}</small></div>)}{!fileRows.length && <div className="empty-state"><FolderOpen/><strong>Dosya listesi boş</strong><p>Henüz dosya seçilmedi.</p></div>}</div>}
        {outputTab === "Terminal" && <div className="terminal-panel"><div className="terminal-notice"><ShieldCheck size={16}/> Güvenli bağlantı durumu: Terminal servisi bağlı değil</div><div className="terminal-output">{terminalLines.map((line, i) => <div key={i}>{line}</div>)}</div><div className="terminal-input"><span>$</span><input value={terminalInput} onChange={(e) => setTerminalInput(e.target.value)} onKeyDown={(e) => {if(e.key==="Enter")runTerminalLine();}} placeholder="Komut girişi devre dışı"/><button onClick={runTerminalLine} aria-label="Komutu gönder"><Send size={15}/></button></div></div>}
      </aside>}

      {!previewOpen && <button className="reopen-preview" onClick={() => setPreviewOpen(true)}><PanelRightClose size={17}/> Önizlemeyi aç</button>}
      {!previewOpen && null}
      <button className="mobile-output-trigger" onClick={() => {setPreviewOpen(true);setMobileOutputOpen(true);}}><Monitor size={17}/> Önizleme</button>
      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")}><X size={14}/></button></div>}
    </main>
  );
}
export default App;
