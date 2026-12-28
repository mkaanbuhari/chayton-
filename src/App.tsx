import { useState } from "react";
import {
  Bird, ChevronDown, ChevronRight, CircleHelp, Code2, FileImage, FileText,
  FolderKanban, Globe2, LayoutDashboard, Library, MessageSquare, MoreHorizontal,
  Plus, Puzzle, Search, Send, Settings2, Sparkles, WandSparkles, X, Zap
} from "lucide-react";

type Message = { role: "pia" | "user"; text: string; time: string };

const initialMessages: Message[] = [
  { role: "pia", text: "Merhaba! Ben CHAYTON. Projeni birlikte geliştirmeye hazırım. Ne oluşturmak istiyorsun?", time: "12:04" },
  { role: "user", text: "Yeni SaaS projem için modern bir dashboard tasarlayalım.", time: "12:05" },
  { role: "pia", text: "Harika. Önce temel çalışma alanını kuracağım. Sol tarafta proje ve araçların, burada sohbetimiz, sağ tarafta ise ürettiğimiz çıktılar olacak.", time: "12:05" }
];

function App() {
  const [activeNav, setActiveNav] = useState("Çalışma Alanı");
  const [activeProject, setActiveProject] = useState("Yeni SaaS Dashboard");
  const [tab, setTab] = useState("Önizleme");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState(initialMessages);
  const [showProjects, setShowProjects] = useState(true);

  const sendMessage = () => {
    const text = draft.trim();
    if (!text) return;
    const now = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    setMessages((current) => [...current, { role: "user", text, time: now }]);
    setDraft("");
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Bird size={23} strokeWidth={2.2} /></div>
          <div className="brand-copy"><strong>CHAYTON</strong><span>SEE FURTHER. BUILD FASTER.</span></div>
          <button className="icon-button sidebar-collapse" aria-label="Menüyü daralt"><ChevronDown size={16} /></button>
        </div>

        <button className="workspace-switch">
          <div className="workspace-avatar">C</div>
          <div className="workspace-name"><strong>My Workspace</strong><span>Personal workspace</span></div>
          <ChevronDown size={15} />
        </button>

        <div className="side-search"><Search size={15} /><span>Ara</span><kbd>⌘ K</kbd></div>

        <nav className="nav-list">
          <button className={activeNav === "Çalışma Alanı" ? "nav-item active" : "nav-item"} onClick={() => setActiveNav("Çalışma Alanı")}><LayoutDashboard size={17} />Çalışma Alanı</button>
          <button className={activeNav === "Sohbetler" ? "nav-item active" : "nav-item"} onClick={() => setActiveNav("Sohbetler")}><MessageSquare size={17} />Sohbetler</button>
          <div className="nav-section">
            <button className="section-trigger" onClick={() => setShowProjects(!showProjects)}><span>PROJELER</span>{showProjects ? <ChevronDown size={14} /> : <ChevronRight size={14} />}<button className="tiny-add" aria-label="Proje ekle"><Plus size={14} /></button></button>
            {showProjects && <div className="project-list">
              <button className={activeProject === "Yeni SaaS Dashboard" ? "project-item selected" : "project-item"} onClick={() => setActiveProject("Yeni SaaS Dashboard")}><span className="project-dot blue" />Yeni SaaS Dashboard</button>
              <button className={activeProject === "E-ticaret Platformu" ? "project-item selected" : "project-item"} onClick={() => setActiveProject("E-ticaret Platformu")}><span className="project-dot purple" />E-ticaret Platformu</button>
              <button className={activeProject === "Mobil Uygulama" ? "project-item selected" : "project-item"} onClick={() => setActiveProject("Mobil Uygulama")}><span className="project-dot orange" />Mobil Uygulama</button>
            </div>}
          </div>
          <div className="nav-divider" />
          <button className={activeNav === "Kütüphane" ? "nav-item active" : "nav-item"} onClick={() => setActiveNav("Kütüphane")}><Library size={17} />Kütüphane</button>
          <button className={activeNav === "Yetenekler" ? "nav-item active" : "nav-item"} onClick={() => setActiveNav("Yetenekler")}><WandSparkles size={17} />Yetenekler</button>
          <button className={activeNav === "Eklentiler" ? "nav-item active" : "nav-item"} onClick={() => setActiveNav("Eklentiler")}><Puzzle size={17} />Eklentiler</button>
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item"><CircleHelp size={17} />Yardım Merkezi</button>
          <button className="nav-item"><Settings2 size={17} />Ayarlar</button>
          <div className="profile">
            <div className="profile-avatar">Ş</div>
            <div className="profile-copy"><strong>Hesabım</strong><span>Personal plan</span></div>
            <MoreHorizontal size={18} />
          </div>
        </div>
      </aside>

      <section className="chat-panel">
        <header className="chat-header">
          <div><div className="eyebrow">PROJE / ÇALIŞMA ALANI</div><h1>{activeProject}</h1></div>
          <div className="project-status"><span className="status-dot" /> Çalışma alanı hazır</div>
        </header>

        <div className="conversation">
          <div className="conversation-date"><span />BUGÜN<span /></div>
          {messages.map((message, index) => (
            <div className={message.role === "user" ? "message-row user-row" : "message-row pia-row"} key={index}>
              {message.role === "pia" && <div className="message-avatar"><Sparkles size={15} /></div>}
              <div className={message.role === "user" ? "message-content user-content" : "message-content"}>
                <div className="message-meta">{message.role === "pia" ? "CHAYTON" : "SİZ"}<time>{message.time}</time></div>
                <div className={message.role === "user" ? "message-bubble user-bubble" : "message-bubble pia-bubble"}>{message.text}</div>
              </div>
              {message.role === "user" && <div className="user-message-avatar">Ş</div>}
            </div>
          ))}
          <div className="thinking-hint"><span className="pulse-dot" /> CHAYTON çalışma alanını hazırlamaya hazır</div>
        </div>

        <div className="composer-wrap">
          <div className="composer">
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} placeholder="CHAYTON'a ne yapmak istediğini anlat..." rows={2} />
            <div className="composer-footer"><div className="composer-tools"><button title="Dosya ekle"><Plus size={17} /></button><span>Enter ile gönder · Shift + Enter yeni satır</span></div><button className="send-button" onClick={sendMessage} disabled={!draft.trim()} aria-label="Mesajı gönder"><Send size={16} /></button></div>
          </div>
          <p className="disclaimer">CHAYTON yanıtları hata içerebilir. Önemli değişiklikleri uygulamadan önce kontrol et.</p>
        </div>
      </section>

      <aside className="preview-panel">
        <header className="preview-header"><div><div className="eyebrow">ÇIKTI ALANI</div><h2>Çalışma Alanı</h2></div><button className="icon-button" aria-label="Paneli kapat"><X size={17} /></button></header>
        <div className="preview-tabs">
          {["Önizleme", "Dosyalar", "Kod"].map((item) => <button key={item} className={tab === item ? "preview-tab active" : "preview-tab"} onClick={() => setTab(item)}>{item === "Önizleme" ? <Globe2 size={14} /> : item === "Dosyalar" ? <FileText size={14} /> : <Code2 size={14} />}{item}</button>)}
        </div>
        {tab === "Önizleme" && <div className="preview-content">
          <div className="preview-toolbar"><div className="browser-dots"><i /><i /><i /></div><div className="address-bar"><Globe2 size={12} /> localhost:3000</div><span className="preview-live"><span /> LIVE</span></div>
          <div className="empty-preview">
            <div className="empty-illustration"><div className="illustration-window"><div /><div /><div /><span><Code2 size={28} /></span></div><div className="illustration-spark"><Sparkles size={18} /></div></div>
            <h3>Üretimin burada hayat bulur.</h3>
            <p>CHAYTON bir web sitesi, arayüz veya uygulama oluşturduğunda canlı önizlemesi burada görüntülenecek.</p>
            <div className="preview-capabilities"><span><Zap size={13} /> Canlı önizleme</span><span><FileImage size={13} /> Görsel çıktılar</span></div>
          </div>
        </div>}
        {tab === "Dosyalar" && <div className="file-empty"><FolderKanban size={28} /><strong>Henüz dosya yok</strong><span>Proje çıktıları burada listelenecek.</span></div>}
        {tab === "Kod" && <div className="file-empty"><Code2 size={28} /><strong>Kod görüntüleyici</strong><span>Üretilen kaynak kodlar burada açılacak.</span></div>}
        <div className="preview-footer"><span><span className="status-dot muted" /> Henüz çıktı oluşturulmadı</span><button><MoreHorizontal size={17} /></button></div>
      </aside>
    </main>
  );
}

export default App;