import { useEffect, useRef, useState } from "react";
import {
  Bell, Bird, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Code2, Download,
  FileImage, FileText, FolderKanban, Globe2, LayoutDashboard, Library,
  Maximize2, Menu, MessageSquare, MoreHorizontal, PanelRightClose, Paperclip,
  Plus, Puzzle, RefreshCw, Search, Send, Settings2, Sparkles, Trash2,
  UploadCloud, WandSparkles, X, ZoomIn, ZoomOut
} from "lucide-react";

type Role = "pia" | "user";
type Message = { id: string; role: Role; text: string; time: string; status: "sent" };
type Project = { id: string; name: string; color: string };
type OutputFile = { id: string; name: string; type: string; size: string; content: string };

const initialProjects: Project[] = [
  { id: "saas", name: "Yeni SaaS Dashboard", color: "blue" },
  { id: "shop", name: "E-ticaret Platformu", color: "purple" },
  { id: "mobile", name: "Mobil Uygulama", color: "orange" }
];
const initialMessages: Message[] = [
  { id: "m1", role: "pia", text: "Merhaba! Ben CHAYTON. Projeni birlikte geliştirmeye hazırım. Ne oluşturmak istiyorsun?", time: "12:04", status: "sent" },
  { id: "m2", role: "user", text: "Yeni SaaS projem için modern bir dashboard tasarlayalım.", time: "12:05", status: "sent" },
  { id: "m3", role: "pia", text: "Harika. Önce çalışma alanını hazırlayalım. Sol tarafta proje ve araçların, burada sohbetimiz, sağ tarafta ise ürettiğimiz çıktılar yer alacak. İstediğin zaman bir dosya ekleyebilir veya görevini tarif edebilirsin.", time: "12:05", status: "sent" }
];
const demoHtml = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{font:14px Inter,system-ui;margin:0;background:#f5f7fb;color:#17233d;padding:22px}header{display:flex;justify-content:space-between;align-items:center;margin-bottom:22px}small{color:#8390a5}.pill{background:#eaf2ff;color:#286bd0;padding:6px 10px;border-radius:20px;font-size:11px}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.card{background:white;border:1px solid #e6ebf3;padding:16px;border-radius:12px}.num{font-size:23px;font-weight:700;margin:8px 0}.chart{height:150px;margin-top:14px;background:linear-gradient(180deg,#e8f1ff,#fff);border-radius:9px;display:flex;align-items:end;gap:9px;padding:15px}.bar{flex:1;background:#6b9deb;border-radius:5px 5px 0 0}.bar:nth-child(1){height:35%}.bar:nth-child(2){height:55%}.bar:nth-child(3){height:45%}.bar:nth-child(4){height:78%}.bar:nth-child(5){height:65%}.bar:nth-child(6){height:92%}@media(max-width:480px){.stats{grid-template-columns:1fr}}</style></head><body><header><div><strong>Genel Bakış</strong><br><small>Proje performansı</small></div><span class="pill">Son 30 gün</span></header><div class="stats"><section class="card"><small>Toplam gelir</small><div class="num">₺84.250</div><small>↑ %12,8</small></section><section class="card"><small>Aktif kullanıcı</small><div class="num">2.408</div><small>↑ %8,4</small></section><section class="card"><small>Dönüşüm</small><div class="num">%4,82</div><small>↑ %1,2</small></section></div><section class="card" style="margin-top:14px"><strong>Haftalık büyüme</strong><div class="chart"><i class="bar"></i><i class="bar"></i><i class="bar"></i><i class="bar"></i><i class="bar"></i><i class="bar"></i></div></section></body></html>`;

const timeNow = () => new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
const formatSize = (bytes: number) => bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

function App() {
  const [activeNav, setActiveNav] = useState("Çalışma Alanı");
  const [projects, setProjects] = useState(initialProjects);
  const [activeProject, setActiveProject] = useState("saas");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState(initialMessages);
  const [sending, setSending] = useState(false);
  const [showProjects, setShowProjects] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(true);
  const [previewTab, setPreviewTab] = useState<"Önizleme" | "Dosyalar" | "Kod">("Önizleme");
  const [previewWidth, setPreviewWidth] = useState(39);
  const [showWidthControl, setShowWidthControl] = useState(false);
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [zoom, setZoom] = useState(100);
  const [files, setFiles] = useState<OutputFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [expandedPreview, setExpandedPreview] = useState(false);
  const [mobileView, setMobileView] = useState<"chat" | "preview">("chat");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageEndRef = useRef<HTMLDivElement>(null);

  const currentProject = projects.find((p) => p.id === activeProject) ?? projects[0];
  const selectedOutput = files.find((file) => file.id === selectedFile) ?? files[0] ?? null;

  useEffect(() => { messageEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, sending]);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(""), 3200); return () => window.clearTimeout(timer); }, [notice]);

  const addProject = () => {
    const name = projectName.trim();
    if (!name) return;
    const id = `project-${Date.now()}`;
    setProjects((items) => [...items, { id, name, color: "blue" }]);
    setActiveProject(id); setProjectName(""); setShowProjectForm(false);
    setNotice("Proje yerel çalışma alanına eklendi.");
  };

  const sendMessage = () => {
    const text = draft.trim();
    if (!text || sending) return;
    setMessages((items) => [...items, { id: `user-${Date.now()}`, role: "user", text, time: timeNow(), status: "sent" }]);
    setDraft(""); setSending(true);
    // Explicit UI-only adapter: this version has no connected AI endpoint.
    window.setTimeout(() => {
      setMessages((items) => [...items, {
        id: `pia-${Date.now()}`, role: "pia",
        text: "Mesajın çalışma alanına eklendi. Bu sürümde AI servisi bağlı değil; sohbet akışı frontend mock adapter ile çalışıyor. Gerçek PIA yanıtları backend entegrasyonu sonrasında etkinleştirilecek.",
        time: timeNow(), status: "sent"
      }]);
      setSending(false);
    }, 650);
  };

  const attachFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const added = Array.from(list).map((file) => ({
      id: `file-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name: file.name, type: file.type || "application/octet-stream", size: formatSize(file.size), content: ""
    }));
    setFiles((items) => [...items, ...added]);
    setNotice(`${added.length} dosya arayüze eklendi. Dosyalar sunucuya yüklenmedi.`);
  };

  const createDemoOutput = () => {
    const output: OutputFile = { id: `output-${Date.now()}`, name: "dashboard-preview.html", type: "HTML", size: "2.4 KB", content: demoHtml };
    setFiles((items) => [...items.filter((file) => file.name !== output.name), output]);
    setSelectedFile(output.id); setPreviewTab("Önizleme"); setNotice("Örnek HTML çıktısı oluşturuldu.");
  };

  const copyText = async (text: string, id: string) => {
    try { await navigator.clipboard.writeText(text); setCopiedId(id); window.setTimeout(() => setCopiedId(null), 1600); }
    catch { setNotice("Panoya kopyalama tarayıcı tarafından engellendi."); }
  };

  const downloadFile = (file: OutputFile) => {
    const blob = new Blob([file.content || `CHAYTON local file reference: ${file.name}\nThis item was selected locally and was not uploaded.\n`], { type: file.type === "HTML" ? "text/html" : "text/plain" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
    anchor.href = url; anchor.download = file.name; anchor.click(); URL.revokeObjectURL(url);
  };

  const panelStyle = previewOpen && window.innerWidth > 850 ? { gridTemplateColumns: `258px minmax(390px,1fr) minmax(320px,${previewWidth}%)` } : undefined;

  return (
    <main className={`app-shell ${previewOpen ? "" : "preview-hidden"} ${expandedPreview ? "preview-expanded" : ""}`} style={panelStyle}>
      <header className="global-header">
        <div className="global-brand"><span className="global-brand-mark"><Bird size={34} strokeWidth={2.1} /></span><strong>CHAYTON</strong><i /><span>AI Web &amp; App Builder</span></div>
        <div className="global-header-actions">
          <button className="global-header-icon" aria-label="Yardım"><CircleHelp size={21} /></button>
          <button className="global-header-icon notification-button" aria-label="Bildirimler"><Bell size={21} /><span /></button>
          <button className="global-user" aria-label="Kullanıcı menüsü"><span>MB</span><ChevronDown size={15} /></button>
        </div>
      </header>
      <aside className={sidebarOpen ? "sidebar mobile-open" : "sidebar"} aria-label="Ana navigasyon">
        <div className="brand"><div className="brand-mark"><Bird size={22} strokeWidth={2.2} /></div><div className="brand-copy"><strong>CHAYTON</strong><span>SEE FURTHER. BUILD FASTER.</span></div><button className="icon-button mobile-only" onClick={() => setSidebarOpen(false)} aria-label="Menüyü kapat"><X size={17} /></button></div>
        <button className="workspace-switch" aria-label="Workspace seçimi"><div className="workspace-avatar">C</div><div className="workspace-name"><strong>My Workspace</strong><span>Personal workspace</span></div><ChevronDown size={15} /></button>
        <label className="side-search"><Search size={15} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Ara..." aria-label="Navigasyonda ara" /><kbd>⌘ K</kbd></label>
        <nav className="nav-list">
          {[{ label: "Çalışma Alanı", icon: LayoutDashboard }, { label: "Sohbetler", icon: MessageSquare }].map(({ label, icon: Icon }) =>
            <button key={label} className={activeNav === label ? "nav-item active" : "nav-item"} onClick={() => { setActiveNav(label); setSidebarOpen(false); }}><Icon size={17} />{label}</button>)}
          <div className="nav-section">
            <button className="section-trigger" onClick={() => setShowProjects(!showProjects)} aria-expanded={showProjects}><span>PROJELER</span>{showProjects ? <ChevronDown size={14} /> : <ChevronRight size={14} />}<span className="tiny-add" role="presentation" onClick={(e) => { e.stopPropagation(); setShowProjectForm(true); }}><Plus size={14} /></span></button>
            {showProjects && <div className="project-list">
              {projects.filter((p) => p.name.toLocaleLowerCase("tr").includes(search.toLocaleLowerCase("tr"))).map((project) =>
                <div className={activeProject === project.id ? "project-item selected" : "project-item"} key={project.id}>
                  <button onClick={() => { setActiveProject(project.id); setSidebarOpen(false); }}><span className={`project-dot ${project.color}`} />{project.name}</button><span className="project-state" title={activeProject === project.id ? "Aktif proje" : "Proje"} />
                </div>)}
              <button className="project-add" onClick={() => setShowProjectForm(true)}><Plus size={13} /> Yeni proje</button>
            </div>}
          </div>
          <div className="nav-divider" />
          {[{ label: "Kütüphane", icon: Library }, { label: "Yetenekler", icon: WandSparkles }, { label: "Eklentiler", icon: Puzzle }].map(({ label, icon: Icon }) =>
            <button key={label} className={activeNav === label ? "nav-item active" : "nav-item"} onClick={() => { setActiveNav(label); setSidebarOpen(false); }}><Icon size={17} />{label}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <button className={activeNav === "Yardım Merkezi" ? "nav-item active" : "nav-item"} onClick={() => setActiveNav("Yardım Merkezi")}><CircleHelp size={17} />Yardım Merkezi</button>
          <button className={activeNav === "Ayarlar" ? "nav-item active" : "nav-item"} onClick={() => setActiveNav("Ayarlar")}><Settings2 size={17} />Ayarlar</button>
          <div className="profile"><div className="profile-avatar">C</div><div className="profile-copy"><strong>Hesabım</strong><span>Local demo · giriş yok</span></div><MoreHorizontal size={18} /></div>
        </div>
      </aside>
      {sidebarOpen && <button className="mobile-scrim" onClick={() => setSidebarOpen(false)} aria-label="Menüyü kapat" />}

      <section className={mobileView === "preview" ? "chat-panel mobile-view-hidden" : "chat-panel"} aria-label="Sohbet alanı">
        <header className="chat-header"><div className="chat-title-wrap"><button className="icon-button mobile-only menu-trigger" onClick={() => setSidebarOpen(true)} aria-label="Navigasyonu aç"><Menu size={19} /></button><div><div className="eyebrow">PROJE / ÇALIŞMA ALANI</div><h1>{currentProject?.name ?? "Workspace"}</h1></div></div>
          <div className="header-actions"><div className="project-status"><span className="status-dot" /> Yerel çalışma alanı</div><button className="icon-button mobile-only" onClick={() => { setPreviewOpen(true); setMobileView("preview"); }} aria-label="Çıktıları aç"><PanelRightClose size={18} /></button></div></header>
        {activeNav !== "Çalışma Alanı" && activeNav !== "Sohbetler" && <div className="nav-context"><strong>{activeNav}</strong><span>Bu bölümün bağlantıları sonraki ürün aşamasında etkinleştirilecek.</span></div>}
        <div className="conversation" aria-live="polite"><div className="conversation-date"><span />BUGÜN<span /></div>
          {messages.map((message) => <div className={message.role === "user" ? "message-row user-row" : "message-row pia-row"} key={message.id}>
            {message.role === "pia" && <div className="message-avatar"><Sparkles size={15} /></div>}
            <div className={message.role === "user" ? "message-content user-content" : "message-content"}>
              <div className="message-meta">{message.role === "pia" ? "CHAYTON" : "SİZ"}<time>{message.time}</time></div>
              <div className={message.role === "user" ? "message-bubble user-bubble" : "message-bubble pia-bubble"}>{message.text}</div>
              <div className="message-actions"><button onClick={() => copyText(message.text, message.id)}>{copiedId === message.id ? "Kopyalandı" : "Kopyala"}</button></div>
            </div>
            {message.role === "user" && <div className="user-message-avatar">C</div>}
          </div>)}
          {sending && <div className="message-row pia-row"><div className="message-avatar"><Sparkles size={15} /></div><div className="message-content"><div className="message-meta">CHAYTON <time>şimdi</time></div><div className="message-bubble pia-bubble typing"><i /><i /><i /></div></div></div>}
          <div ref={messageEndRef} />
        </div>
        <div className="composer-wrap"><div className="composer">
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); sendMessage(); } }} placeholder="CHAYTON'a ne yapmak istediğini anlat..." rows={2} aria-label="Mesajını yaz" />
          <div className="composer-footer"><div className="composer-tools"><button title="Dosya ekle" aria-label="Dosya ekle" onClick={() => fileInputRef.current?.click()}><Paperclip size={16} /></button><input ref={fileInputRef} type="file" multiple hidden onChange={(e) => { attachFiles(e.target.files); e.currentTarget.value = ""; }} /><span>Enter ile gönder · Shift + Enter yeni satır</span></div><button className="send-button" onClick={sendMessage} disabled={!draft.trim() || sending} aria-label="Mesajı gönder"><Send size={16} /></button></div>
        </div><p className="disclaimer">Bu sürüm yerel arayüz demosudur. AI yanıtları ve dosya yükleme servisi bağlı değildir.</p></div>
      </section>

      {previewOpen && <aside className={mobileView === "preview" ? "preview-panel mobile-preview-visible" : "preview-panel"} aria-label="Çıktı ve önizleme alanı">
        <header className="preview-header"><div><div className="eyebrow">ÇIKTI ALANI</div><h2>{selectedOutput?.name ?? "Çalışma Alanı"}</h2></div><div className="preview-head-actions">
          <div className="width-wrap"><button className="icon-button" aria-label="Panel genişliğini ayarla" onClick={() => setShowWidthControl(!showWidthControl)}><ChevronLeft size={16} /></button>{showWidthControl && <div className="width-popover"><label htmlFor="panel-width">Panel genişliği <strong>{previewWidth}%</strong></label><input id="panel-width" type="range" min="28" max="52" value={previewWidth} onChange={(e) => setPreviewWidth(Number(e.target.value))} /><span>Genişliği sürükleyerek ayarla</span></div>}</div>
          <button className="icon-button desktop-only" aria-label="Paneli genişlet" onClick={() => setExpandedPreview(!expandedPreview)}><Maximize2 size={15} /></button>
          <button className="icon-button" aria-label="Önizleme panelini kapat" onClick={() => { setPreviewOpen(false); setMobileView("chat"); }}><X size={16} /></button>
        </div></header>
        <div className="preview-tabs" role="tablist" aria-label="Çıktı sekmeleri">{(["Önizleme", "Dosyalar", "Kod"] as const).map((item) =>
          <button key={item} role="tab" aria-selected={previewTab === item} className={previewTab === item ? "preview-tab active" : "preview-tab"} onClick={() => setPreviewTab(item)}>{item === "Önizleme" ? <Globe2 size={14} /> : item === "Dosyalar" ? <FileText size={14} /> : <Code2 size={14} />}{item}</button>)}</div>
        {previewTab === "Önizleme" && <div className="preview-content">
          <div className="preview-toolbar"><div className="browser-dots"><i /><i /><i /></div><div className="address-bar"><Globe2 size={12} />{selectedOutput ? "sandbox://preview" : "Henüz önizleme yok"}</div><div className="toolbar-actions">
            <button title="Yakınlaştır" aria-label="Yakınlaştır" onClick={() => setZoom((z) => Math.min(150, z + 10))}><ZoomIn size={14} /></button><button title="Uzaklaştır" aria-label="Uzaklaştır" onClick={() => setZoom((z) => Math.max(70, z - 10))}><ZoomOut size={14} /></button><button title="Yenile" aria-label="Önizlemeyi yenile" onClick={() => setNotice("Önizleme durumu yenilendi.")}><RefreshCw size={13} /></button><button title="İndir" aria-label="Çıktıyı indir" disabled={!selectedOutput} onClick={() => selectedOutput && downloadFile(selectedOutput)}><Download size={14} /></button>
          </div></div>
          <div className="device-toolbar"><div className="device-switch" aria-label="Cihaz önizleme boyutu">{(["desktop", "tablet", "mobile"] as const).map((item) =>
            <button key={item} className={device === item ? "selected" : ""} onClick={() => setDevice(item)} aria-label={item === "desktop" ? "Masaüstü görünümü" : item === "tablet" ? "Tablet görünümü" : "Mobil görünümü"}>{item === "desktop" ? <span className="device-desktop" /> : item === "tablet" ? <span className="device-tablet" /> : <span className="device-mobile" />}</button>)}</div><span>{zoom}% · {device === "desktop" ? "Masaüstü" : device === "tablet" ? "Tablet" : "Mobil"}</span></div>
          <div className={`preview-canvas ${device}`}>
            {selectedOutput?.name.endsWith(".html") ? <iframe title="Üretilen HTML önizlemesi" sandbox="allow-forms" srcDoc={selectedOutput.content} style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top left" }} /> :
              selectedOutput ? <div className="unsupported-preview"><FileText size={26} /><strong>{selectedOutput.name}</strong><span>Bu dosya türü için görsel önizleme henüz desteklenmiyor.</span></div> :
                <div className="empty-preview"><div className="empty-illustration"><div className="illustration-window"><div /><div /><div /><span><Code2 size={27} /></span></div><div className="illustration-spark"><Sparkles size={17} /></div></div>
                  <h3>Üretimin burada hayat bulur.</h3><p>CHAYTON bir web sitesi, arayüz veya uygulama oluşturduğunda güvenli önizlemesi burada görüntülenecek.</p>
                  <div className="preview-capabilities"><span><Globe2 size={13} /> Canlı web önizleme</span><span><FileImage size={13} /> Görsel çıktılar</span></div>
                  <button className="demo-output-button" onClick={createDemoOutput}><Plus size={14} /> Örnek önizleme oluştur</button>
                </div>}
          </div>
        </div>}
        {previewTab === "Dosyalar" && <div className="file-list-panel"><div className="file-list-heading"><div><strong>Proje dosyaları</strong><span>{files.length} öğe · yerel oturum</span></div><button onClick={() => fileInputRef.current?.click()}><UploadCloud size={14} /> Ekle</button></div>
          {files.length ? files.map((file) => <div className={selectedFile === file.id ? "file-row selected" : "file-row"} key={file.id}>
            <button className="file-main" onClick={() => { setSelectedFile(file.id); setPreviewTab(file.name.endsWith(".html") ? "Önizleme" : "Kod"); }}><span className="file-icon"><FileText size={16} /></span><span><strong>{file.name}</strong><small>{file.type} · {file.size}</small></span></button>
            <button className="file-delete" aria-label={`${file.name} dosyasını kaldır`} onClick={() => { setFiles((items) => items.filter((f) => f.id !== file.id)); if (selectedFile === file.id) setSelectedFile(null); }}><Trash2 size={14} /></button>
          </div>) : <div className="file-empty"><FolderKanban size={28} /><strong>Henüz dosya yok</strong><span>Eklenen dosyalar bu oturumda listelenir.</span><button onClick={() => fileInputRef.current?.click()}><Plus size={14} /> Dosya ekle</button></div>}
        </div>}
        {previewTab === "Kod" && <div className="code-panel">{selectedOutput ? <><div className="code-heading"><span>{selectedOutput.name}</span><button onClick={() => copyText(selectedOutput.content, "code")}>{copiedId === "code" ? "Kopyalandı" : "Kodu kopyala"}</button></div><pre><code>{selectedOutput.content || "Bu dosyanın metin içeriği yerel tarayıcı oturumunda okunmuyor."}</code></pre></> :
          <div className="file-empty"><Code2 size={28} /><strong>Kod görüntüleyici</strong><span>Bir çıktı oluşturduğunda kaynak kod burada açılacak.</span><button onClick={createDemoOutput}><Plus size={14} /> Örnek kod oluştur</button></div>}</div>}
        <div className="preview-footer"><span><span className={`status-dot ${selectedOutput ? "" : "muted"}`} />{selectedOutput ? "Yerel çıktı hazır" : "Henüz çıktı oluşturulmadı"}</span><button aria-label="Çıktı seçenekleri" onClick={() => setNotice("Ek çıktı işlemleri sonraki sürümde etkinleştirilecek.")}><MoreHorizontal size={17} /></button></div>
      </aside>}
      {!previewOpen && <button className="open-preview-tab" onClick={() => setPreviewOpen(true)}><PanelRightClose size={16} /> Çıktıları aç</button>}
      {mobileView === "preview" && <div className="mobile-preview-back"><button onClick={() => setMobileView("chat")}><ChevronLeft size={16} /> Sohbete dön</button></div>}
      {showProjectForm && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowProjectForm(false); }}>
        <section className="modal" role="dialog" aria-modal="true" aria-labelledby="new-project-title"><button className="modal-close" onClick={() => setShowProjectForm(false)} aria-label="Kapat"><X size={17} /></button><div className="modal-icon"><FolderKanban size={19} /></div><h2 id="new-project-title">Yeni proje oluştur</h2><p>Proje bu tarayıcı oturumunda yerel olarak oluşturulur. Henüz kalıcı kayıt yapılmaz.</p><label htmlFor="project-name">Proje adı</label><input id="project-name" autoFocus value={projectName} onChange={(e) => setProjectName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addProject(); }} placeholder="Örn. Müşteri portalı" /><div className="modal-actions"><button className="secondary-button" onClick={() => setShowProjectForm(false)}>Vazgeç</button><button className="primary-button" onClick={addProject} disabled={!projectName.trim()}>Proje oluştur</button></div></section>
      </div>}
      {notice && <div className="toast" role="status"><span className="toast-dot" />{notice}<button onClick={() => setNotice("")} aria-label="Bildirimi kapat"><X size={14} /></button></div>}
    </main>
  );
}
export default App;
