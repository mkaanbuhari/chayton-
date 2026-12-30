import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { supabase, supabaseConfigured } from "./lib/supabase";
import {
  Bird, Brain, BriefcaseBusiness, Check, ChevronDown, ChevronRight, CircleHelp, Code2, Github,
  Coins, Crown, Download, FileText, Folder, FolderOpen, Home, Library, Maximize2,
  Menu, MessageSquare, Mic, MoreHorizontal, Paperclip, PanelLeftClose, PanelLeftOpen, PanelRightClose, Plus,
  Puzzle, RefreshCw, Send, Settings, ShieldCheck, Smartphone, Sparkles, Terminal,
  Upload, Users, WandSparkles, X, Monitor, ClipboardList, BarChart3
} from "lucide-react";

type Role = "pia" | "user";
type Message = { id: string | number; role: Role; text: string; time: string };
type StoredFile = { name: string; size: number };
type SkillFile = { name: string; created_at?: string; metadata?: { size?: number } };
type LibraryFile = { name: string; path: string; size: number; updatedAt?: string };
type WorkTab = "Sohbet" | "Görevler" | "Dosyalar" | "Rapor";
type OutputTab = "Önizleme" | "Kod" | "Dosyalar" | "Terminal";

function App() {
  const [activeNav, setActiveNav] = useState("Çalışma Alanı");
  const [pluginsOpen, setPluginsOpen] = useState(false);
  const [workTab, setWorkTab] = useState<WorkTab>("Sohbet");
  const [outputTab, setOutputTab] = useState<OutputTab>("Önizleme");
  const [draft, setDraft] = useState("");
  const [thinkingMode, setThinkingMode] = useState<"Otomatik" | "Hızlı" | "Dengeli" | "Derin düşünme">("Otomatik");
  const [thinkingControlOpen, setThinkingControlOpen] = useState(false);
  const thinkingPickerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!thinkingControlOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !thinkingPickerRef.current?.contains(event.target)) {
        setThinkingControlOpen(false);
      }
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [thinkingControlOpen]);
  const [computerPermissionsOpen, setComputerPermissionsOpen] = useState(false);
  const computerPermissionsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!computerPermissionsOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !computerPermissionsRef.current?.contains(event.target)) {
        setComputerPermissionsOpen(false);
      }
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [computerPermissionsOpen]);
  const [computerPermissions, setComputerPermissions] = useState({
    readFiles: false,
    editFiles: false,
    deleteFiles: false,
    terminal: false,
    projectAccess: false,
    network: false
  });
  const [messages, setMessages] = useState<Message[]>([]);
  const [authUser, setAuthUser] = useState<{ id: string; email?: string } | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubBusy, setGithubBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [projectIds, setProjectIds] = useState<Record<string, string>>({});
  const [subscription, setSubscription] = useState<{plan_code:string;status:string}|null>(null);
  const [wallet, setWallet] = useState<{balance:number;reserved:number}|null>(null);
  const [projects, setProjects] = useState<string[]>([]);
  const [activeProject, setActiveProject] = useState("");
  const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);
  const projectDropdownRef = useRef<HTMLDivElement>(null);
  const [projectInput, setProjectInput] = useState("");
  useEffect(() => {
    if (!projectDropdownOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !projectDropdownRef.current?.contains(event.target)) setProjectDropdownOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [projectDropdownOpen]);
  const [showProjectInput, setShowProjectInput] = useState(false);
  const [openProjectMenu, setOpenProjectMenu] = useState<string | null>(null);
  const [projectSettingsFor, setProjectSettingsFor] = useState<string | null>(null);
  const [pinnedProjects, setPinnedProjects] = useState<string[]>([]);
  const [archivedProjects, setArchivedProjects] = useState<string[]>([]);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => typeof window !== "undefined" && window.localStorage.getItem("chayton-sidebar-collapsed") === "true");
  const toggleSidebar = () => setSidebarCollapsed((current) => { const next = !current; window.localStorage.setItem("chayton-sidebar-collapsed", String(next)); return next; });
  const [mobileOutputOpen, setMobileOutputOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [notice, setNotice] = useState("");
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [skillFiles, setSkillFiles] = useState<SkillFile[]>([]);
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [libraryFiles, setLibraryFiles] = useState<LibraryFile[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const libraryInput = useRef<HTMLInputElement>(null);
  const skillInput = useRef<HTMLInputElement>(null);
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) { setAuthLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => { setAuthUser(data.session?.user ? { id: data.session.user.id, email: data.session.user.email } : null); setAuthLoading(false); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setAuthUser(session?.user ? { id: session.user.id, email: session.user.email } : null));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (authUser) void loadSkillFiles(); else setSkillFiles([]); }, [authUser?.id]);
  useEffect(() => { if (authUser && activeNav === "Kitaplık") void loadLibrary(); }, [authUser?.id, activeNav]);

  useEffect(() => {
    if (!supabase || !authUser) { setProjects([]); setProjectIds({}); setMessages([]); return; }
    let alive = true;
    const loadWorkspace = async () => {
      const [projectResult, subscriptionResult, walletResult] = await Promise.all([
        supabase!.from("user_projects").select("id,name,status,pinned_at").eq("user_id", authUser.id).order("updated_at", { ascending: false }),
        supabase!.from("user_subscriptions").select("plan_code,status").eq("user_id", authUser.id).maybeSingle(),
        supabase!.from("credit_wallets").select("balance,reserved").eq("user_id", authUser.id).maybeSingle()
      ]);
      if (!alive) return;
      if (projectResult.error) { addNotice("Projeler yüklenemedi: " + projectResult.error.message); return; }
      const rows = projectResult.data ?? [];
      const activeRows = rows.filter((row) => row.status === "active");
      setProjects(activeRows.map((row) => row.name));
      setArchivedProjects(rows.filter((row) => row.status === "archived").map((row) => row.name));
      setProjectIds(Object.fromEntries(rows.map((row) => [row.name, row.id])));
      setPinnedProjects(rows.filter((row) => row.pinned_at).map((row) => row.name));
      const requestedProject = new URLSearchParams(window.location.search).get("project");
      setActiveProject((current) => activeRows.some((row) => row.name === current) ? current : activeRows.find((row) => row.name === requestedProject)?.name ?? activeRows[0]?.name ?? "");
      setSubscription(subscriptionResult.data ?? null);
      setWallet(walletResult.data ?? null);
      await supabase!.from("user_profiles").upsert({ user_id: authUser.id, display_name: authUser.email?.split("@")[0] ?? "Kullanıcı", locale: "tr", timezone: "Europe/Istanbul" }, { onConflict: "user_id", ignoreDuplicates: true });
    };
    void loadWorkspace();
    return () => { alive = false; };
  }, [authUser?.id]);

  useEffect(() => {
    if (!supabase || !authUser || !activeProject || !projectIds[activeProject]) { setMessages([]); setFiles([]); return; }
    let alive = true;
    Promise.all([
      supabase.from("project_messages").select("id,role,content,created_at").eq("project_id", projectIds[activeProject]).order("created_at", { ascending: true }),
      supabase.from("project_file_metadata").select("file_name,size_bytes").eq("project_id", projectIds[activeProject]).order("created_at", { ascending: false })
    ]).then(([messageResult, fileResult]) => {
      const { data, error } = messageResult;
      if (!alive) return;
      if (error) { addNotice("Sohbet geçmişi yüklenemedi: " + error.message); return; }
      setMessages((data ?? []).map((row) => ({ id: row.id, role: row.role as Role, text: row.content, time: new Date(row.created_at).toLocaleTimeString("tr-TR", {hour:"2-digit",minute:"2-digit"}) })));
      if (fileResult.error) addNotice("Dosya listesi yüklenemedi: " + fileResult.error.message);
      else setFiles((fileResult.data ?? []).map((row) => ({ name: row.file_name, size: Number(row.size_bytes) })));
    });
    return () => { alive = false; };
  }, [authUser?.id, activeProject, projectIds]);
  const fileInput = useRef<HTMLInputElement>(null);

  const addNotice = (value: string) => { setNotice(value); window.setTimeout(() => setNotice(""), 2800); };
  const submitAuth = async (event: FormEvent) => {
    event.preventDefault(); setAuthError(""); setAuthBusy(true);
    if (!supabase) { setAuthError("Supabase yapılandırması eksik. Vercel ortam değişkenlerini kontrol edin."); setAuthBusy(false); return; }
    try {
      const result = authMode === "signup" ? await supabase.auth.signUp({ email: authEmail.trim(), password: authPassword }) : await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword });
      if (result.error) setAuthError(result.error.message);
      else if (authMode === "signup" && !result.data.session) setAuthError("Kayıt oluşturuldu. Giriş yapmadan önce e-posta adresinizi doğrulayın.");
    } catch {
      setAuthError("Kimlik doğrulama servisine ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.");
    } finally {
      setAuthBusy(false);
    }
  };
  const signOut = async () => { if (supabase) { const { error } = await supabase.auth.signOut(); if (error) addNotice(error.message); else addNotice("Oturum kapatıldı."); } };
  const refreshGithubConnection = async () => {
    if (!supabase || !authUser) { setGithubConnected(false); return; }
    const { data, error } = await supabase.auth.getUser();
    if (error) { addNotice("GitHub bağlantı durumu alınamadı: " + error.message); return; }
    setGithubConnected(Boolean(data.user?.identities?.some((identity) => identity.provider === "github")));
  };
  const connectGithub = async () => {
    if (!supabase || !authUser) { addNotice("GitHub'ı bağlamak için önce CHAYTON hesabınıza giriş yapın."); return; }
    setGithubBusy(true);
    try {
      const { data, error } = await supabase.auth.linkIdentity({
        provider: "github",
        options: {
          redirectTo: window.location.origin + "/",
          scopes: "read:user user:email repo",
          skipBrowserRedirect: true
        }
      });
      if (error) {
        addNotice(error.message.toLowerCase().includes("provider") || error.message.toLowerCase().includes("not enabled")
          ? "GitHub OAuth henüz Supabase Auth içinde etkinleştirilmemiş. Supabase > Authentication > Providers > GitHub ayarlarını tamamlayın."
          : "GitHub bağlantısı başlatılamadı: " + error.message);
        return;
      }
      if (!data.url) {
        addNotice("GitHub yetkilendirme bağlantısı oluşturulamadı. Supabase GitHub Provider ayarlarını kontrol edin.");
        return;
      }
      window.location.assign(data.url);
    } catch {
      addNotice("GitHub sayfası açılamadı. Tarayıcı bağlantınızı ve OAuth ayarlarını kontrol edin.");
    } finally {
      setGithubBusy(false);
    }
  };
  const disconnectGithub = async () => {
    if (!supabase) return;
    setGithubBusy(true);
    const { data, error: userError } = await supabase.auth.getUser();
    const identity = data.user?.identities?.find((item) => item.provider === "github");
    if (userError || !identity) { setGithubBusy(false); addNotice(userError?.message ?? "Bağlı GitHub hesabı bulunamadı."); return; }
    const { error } = await supabase.auth.unlinkIdentity(identity);
    setGithubBusy(false);
    if (error) addNotice("GitHub bağlantısı kaldırılamadı: " + error.message);
    else { setGithubConnected(false); addNotice("GitHub hesabının CHAYTON bağlantısı kaldırıldı."); }
  };
  useEffect(() => { if (authUser && activeNav === "Eklentiler") void refreshGithubConnection(); }, [authUser?.id, activeNav]);
  const sendMessage = async () => {
    const value = draft.trim();
    if (!value) return;
    if (!supabase || !authUser) { addNotice("Mesaj göndermek için CHAYTON hesabınıza giriş yapın."); return; }
    let targetProject = activeProject;
    let targetProjectId = projectIds[targetProject];
    if (!targetProjectId) {
      const baseName = value.replace(/\\s+/g, " ").trim().slice(0, 42) || "Yeni sohbet";
      let generatedName = baseName;
      let suffix = 2;
      const existingNames = new Set([...projects, ...archivedProjects].map((name) => name.toLocaleLowerCase("tr-TR")));
      while (existingNames.has(generatedName.toLocaleLowerCase("tr-TR"))) {
        generatedName = `${baseName.slice(0, 36)} (${suffix++})`;
      }
      const { data: project, error: projectError } = await supabase.from("user_projects")
        .insert({ user_id: authUser.id, name: generatedName, status: "active" })
        .select("id").single();
      if (projectError || !project) { addNotice("Sohbet oluşturulamadı: " + (projectError?.message ?? "Bilinmeyen hata")); return; }
      targetProject = generatedName;
      targetProjectId = project.id;
      setProjectIds((items) => ({ ...items, [generatedName]: project.id }));
      setProjects((items) => [...items, generatedName]);
      setActiveProject(generatedName);
      setPreviewOpen(false);
      setMobileOutputOpen(false);
    }
    const now = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    const { data, error } = await supabase.from("project_messages")
      .insert({ project_id: targetProjectId, user_id: authUser.id, role: "user", content: value })
      .select("id,created_at").single();
    if (error) { addNotice("Mesaj kaydedilemedi: " + error.message); return; }
    setMessages((old) => [...old, { id: data.id, role: "user", text: value, time: new Date(data.created_at).toLocaleTimeString("tr-TR", {hour:"2-digit",minute:"2-digit"}) }]);
    setDraft("");
    // Mesaj başarıyla kaydedildi; kullanıcıya gereksiz otomatik oluşturma bildirimi gösterme.
  };
  const projectLink = (name: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("project", name);
    return url.toString();
  };
  const copyProjectLink = async (name: string) => {
    try {
      await navigator.clipboard.writeText(projectLink(name));
      addNotice("Bağlantı kopyalandı. Bu adres yalnızca hesabınıza giriş yaptıktan sonra kendi projenizi açar; başkasına erişim izni vermez.");
    } catch {
      addNotice("Bağlantı kopyalanamadı. Tarayıcı pano iznini kontrol edin.");
    }
    setOpenProjectMenu(null);
  };
  const shareProject = async (name: string) => {
    const url = projectLink(name);
    try {
      if (navigator.share) await navigator.share({ title: name, text: "CHAYTON proje bağlantısı (erişim için kendi hesabınızla giriş gerekir)", url });
      else {
        await navigator.clipboard.writeText(url);
        addNotice("Bağlantı kopyalandı. Bu işlem proje erişim izni oluşturmaz.");
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") addNotice("Proje paylaşımı başlatılamadı.");
    }
    setOpenProjectMenu(null);
  };
  const togglePinProject = async (name: string) => {
    const isPinned = pinnedProjects.includes(name);
    if (supabase && projectIds[name]) { const { error } = await supabase.from("user_projects").update({ pinned_at: isPinned ? null : new Date().toISOString() }).eq("id", projectIds[name]); if (error) { addNotice("Sabitleme kaydedilemedi: " + error.message); return; } }
    setPinnedProjects((items) => isPinned ? items.filter((item) => item !== name) : [...items, name]);
    setOpenProjectMenu(null);
    addNotice(isPinned ? "Proje sabitlemeden çıkarıldı." : "Proje sabitlendi.");
  };
  const archiveProject = async (name: string) => {
    if (supabase && projectIds[name]) { const { error } = await supabase.from("user_projects").update({ status: "archived" }).eq("id", projectIds[name]); if (error) { addNotice("Arşivleme başarısız: " + error.message); return; } }
    setArchivedProjects((items) => [...items, name]);
    if (activeProject === name) {
      const next = projects.find((item) => item !== name && !archivedProjects.includes(item));
      setActiveProject(next ?? "");
    }
    setOpenProjectMenu(null);
    addNotice("Proje arşive taşındı.");
  };
  const restoreProject = async (name: string) => {
    if (supabase && projectIds[name]) { const { error } = await supabase.from("user_projects").update({ status: "active" }).eq("id", projectIds[name]); if (error) { addNotice("Arşivden çıkarılamadı: " + error.message); return; } }
    setArchivedProjects((items) => items.filter((item) => item !== name));
    setProjects((items) => items.includes(name) ? items : [...items, name]);
    setOpenProjectMenu(null);
    addNotice("Proje arşivden çıkarıldı.");
  };
  const renameProject = async (oldName: string) => {
    const nextName = window.prompt("Yeni proje adı", oldName)?.trim();
    if (!nextName || nextName === oldName) return;
    if (projects.some((item) => item.toLocaleLowerCase("tr-TR") === nextName.toLocaleLowerCase("tr-TR"))) {
      addNotice("Bu isimde bir proje zaten var.");
      return;
    }
    if (supabase && projectIds[oldName]) { const { error } = await supabase.from("user_projects").update({ name: nextName }).eq("id", projectIds[oldName]); if (error) { addNotice("Proje adı güncellenemedi: " + error.message); return; } }
    setProjectIds((items) => { const next = { ...items, [nextName]: items[oldName] }; delete next[oldName]; return next; });
    setProjects((items) => items.map((item) => item === oldName ? nextName : item));
    setPinnedProjects((items) => items.map((item) => item === oldName ? nextName : item));
    setArchivedProjects((items) => items.map((item) => item === oldName ? nextName : item));
    if (activeProject === oldName) setActiveProject(nextName);
    setOpenProjectMenu(null);
    addNotice("Proje adı güncellendi.");
  };
  const deleteProject = async (name: string) => {
    if (!window.confirm(`“${name}” projesini silmek istiyor musunuz?`)) return;
    const remaining = projects.filter((item) => item !== name && !archivedProjects.includes(item));
    if (supabase && projectIds[name]) { const { error } = await supabase.from("user_projects").delete().eq("id", projectIds[name]); if (error) { addNotice("Proje silinemedi: " + error.message); return; } }
    setProjectIds((items) => { const next = { ...items }; delete next[name]; return next; });
    setProjects((items) => items.filter((item) => item !== name));
    setPinnedProjects((items) => items.filter((item) => item !== name));
    setArchivedProjects((items) => items.filter((item) => item !== name));
    if (activeProject === name) setActiveProject(remaining[0] ?? "");
    setOpenProjectMenu(null);
    addNotice("Proje listeden kaldırıldı.");
  };
  const addProject = async () => {
    const value = projectInput.trim();
    if (!value || !supabase || !authUser) return;
    if (projects.some((item) => item.toLocaleLowerCase("tr-TR") === value.toLocaleLowerCase("tr-TR")) || archivedProjects.includes(value)) { addNotice("Bu proje adı zaten kullanılıyor."); return; }
    const { data, error } = await supabase.from("user_projects").insert({ user_id: authUser.id, name: value, status: "active" }).select("id").single();
    if (error) { addNotice("Proje oluşturulamadı: " + error.message); return; }
    setProjectIds((items) => ({ ...items, [value]: data.id }));
    setProjects((old) => [...old, value]);
    setActiveProject(value);
    setPreviewOpen(true);
    setMobileOutputOpen(false);
    setProjectInput("");
    setShowProjectInput(false);
    addNotice("Proje hesabınıza kaydedildi.");
  };
  const handleFiles = async (list: FileList | null) => {
    if (!list || !supabase || !authUser || !activeProject || !projectIds[activeProject]) { if (list) addNotice("Dosya yüklemek için önce bir proje seçin."); return; }
    const selected = Array.from(list);
    let uploadedCount = 0;
    for (const file of selected) {
      const path = `${authUser.id}/${projectIds[activeProject]}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const upload = await supabase.storage.from("project-files").upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
      if (upload.error) { addNotice(`${file.name} yüklenemedi: ${upload.error.message}`); continue; }
      const meta = await supabase.from("project_file_metadata").insert({ project_id: projectIds[activeProject], user_id: authUser.id, storage_path: path, file_name: file.name, mime_type: file.type, size_bytes: file.size });
      if (meta.error) { await supabase.storage.from("project-files").remove([path]); addNotice(`${file.name} kaydı oluşturulamadı: ${meta.error.message}`); continue; }
      setFiles((old) => [...old, { name: file.name, size: file.size }]);
      uploadedCount += 1;
    }
    addNotice(`${uploadedCount}/${selected.length} dosya başarıyla yüklendi.`);
  };
  const loadSkillFiles = async () => {
    if (!supabase || !authUser) return;
    setSkillsLoading(true);
    const { data, error } = await supabase.storage.from("project-files").list(`${authUser.id}/skills`, { limit: 100, sortBy: { column: "name", order: "asc" } });
    setSkillsLoading(false);
    if (error) { addNotice("Yetenek dosyaları yüklenemedi: " + error.message); return; }
    setSkillFiles((data ?? []).filter((item) => item.name && !item.name.startsWith(".")).map((item) => ({ name: item.name, created_at: item.created_at, metadata: item.metadata as { size?: number } | undefined })));
  };
  const uploadSkillFiles = async (list: FileList | null) => {
    if (!list || !supabase || !authUser) { if (list) addNotice("Yetenek dosyası yüklemek için giriş yapmalısınız."); return; }
    const selected = Array.from(list);
    let uploaded = 0;
    for (const file of selected) {
      if (!file.name.toLowerCase().endsWith(".md")) { addNotice(`${file.name}: Yalnızca .md Skill dosyaları kabul edilir.`); continue; }
      const path = `${authUser.id}/skills/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error } = await supabase.storage.from("project-files").upload(path, file, { contentType: "text/markdown", upsert: false });
      if (error) { addNotice(`${file.name} yüklenemedi: ${error.message}`); continue; }
      uploaded++;
    }
    await loadSkillFiles();
    addNotice(`${uploaded} / ${selected.length} Skill dosyası yüklendi.`);
  };
  const openSkillFile = async (name: string) => {
    if (!supabase || !authUser) return;
    const { data, error } = await supabase.storage.from("project-files").createSignedUrl(`${authUser.id}/skills/${name}`, 60);
    if (error || !data?.signedUrl) { addNotice("Skill dosyası açılamadı: " + (error?.message ?? "Bağlantı oluşturulamadı")); return; }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };
  const deleteSkillFile = async (name: string) => {
    if (!supabase || !authUser) return;
    const { error } = await supabase.storage.from("project-files").remove([`${authUser.id}/skills/${name}`]);
    if (error) { addNotice("Skill dosyası silinemedi: " + error.message); return; }
    await loadSkillFiles();
    addNotice("Skill dosyası silindi.");
  };
  const libraryQuotaGb = useMemo(() => {
    const plan = (subscription?.plan_code ?? "free").toLowerCase();
    if (plan.includes("enterprise")) return 1000;
    if (plan.includes("business")) return 200;
    if (plan.includes("pro")) return 50;
    if (plan.includes("starter")) return 10;
    return 1;
  }, [subscription?.plan_code]);
  const loadLibrary = async () => {
    if (!supabase || !authUser) return;
    setLibraryLoading(true);
    const root = `${authUser.id}/library`;
    const collected: LibraryFile[] = [];
    const walk = async (folder: string): Promise<void> => {
      const { data, error } = await supabase!.storage.from("project-files").list(folder, { limit: 1000, sortBy: { column: "name", order: "asc" } });
      if (error) throw error;
      for (const item of data ?? []) {
        if (!item.name || item.name.startsWith(".")) continue;
        const path = `${folder}/${item.name}`;
        if (item.id === null) await walk(path);
        else collected.push({ name: item.name, path, size: Number(item.metadata?.size ?? 0), updatedAt: item.updated_at ?? item.created_at });
      }
    };
    try {
      await walk(root);
      setLibraryFiles(collected.sort((x,y) => (y.updatedAt ?? "").localeCompare(x.updatedAt ?? "")));
    } catch (error) { addNotice("Kitaplık yüklenemedi: " + (error instanceof Error ? error.message : "Bilinmeyen hata")); }
    finally { setLibraryLoading(false); }
  };
  const libraryUsedBytes = libraryFiles.reduce((sum, file) => sum + file.size, 0);
  const libraryQuotaBytes = libraryQuotaGb * 1024 * 1024 * 1024;
  const uploadLibraryFiles = async (list: FileList | null) => {
    if (!list || !supabase || !authUser) { if (list) addNotice("Kitaplığa dosya eklemek için giriş yapmalısınız."); return; }
    const selected = Array.from(list);
    let uploaded = 0;
    for (const file of selected) {
      const isImage = file.type.startsWith("image/");
      const isZip = file.name.toLowerCase().endsWith(".zip") || file.type === "application/zip" || file.type === "application/x-zip-compressed";
      if (!isImage && !isZip) { addNotice(`${file.name}: Yalnızca görsel ve ZIP dosyaları kabul edilir.`); continue; }
      const currentBytes = libraryFiles.reduce((sum, item) => sum + item.size, 0);
      if (currentBytes + file.size > libraryQuotaBytes) { addNotice("Depolama kotanız dolacak. Paketinize ait alanı yükseltin veya dosya silin."); break; }
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${authUser.id}/library/uploads/${Date.now()}-${crypto.randomUUID()}-${safeName}`;
      const { error } = await supabase.storage.from("project-files").upload(path, file, { contentType: file.type || "application/zip", upsert: false });
      if (error) { addNotice(`${file.name} yüklenemedi: ${error.message}`); continue; }
      uploaded++;
    }
    await loadLibrary();
    if (uploaded) addNotice(`${uploaded} dosya Kitaplık'a eklendi.`);
  };
  const downloadLibraryFile = async (file: LibraryFile) => {
    if (!supabase) return;
    const { data, error } = await supabase.storage.from("project-files").createSignedUrl(file.path, 60);
    if (error || !data?.signedUrl) { addNotice("Dosya bağlantısı oluşturulamadı: " + (error?.message ?? "Bilinmeyen hata")); return; }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };
  const deleteLibraryFile = async (file: LibraryFile) => {
    if (!supabase) return;
    const { error } = await supabase.storage.from("project-files").remove([file.path]);
    if (error) { addNotice("Dosya silinemedi: " + error.message); return; }
    await loadLibrary();
    addNotice("Dosya Kitaplık'tan silindi.");
  };
  const fileRows = useMemo(() => files.map((file) => ({ name: file.name, size: Math.max(1, Math.round(file.size / 1024)) + " KB" })), [files]);
  const workTabs: { label: WorkTab; icon: typeof MessageSquare }[] = [
    { label: "Sohbet", icon: MessageSquare }, { label: "Görevler", icon: ClipboardList },
    { label: "Dosyalar", icon: FileText }, { label: "Rapor", icon: BarChart3 }
  ];
  const outputTabs: { label: OutputTab; icon: typeof Monitor }[] = [
    { label: "Önizleme", icon: Monitor }, { label: "Kod", icon: Code2 },
    { label: "Dosyalar", icon: Folder }, { label: "Terminal", icon: Terminal }
  ];

  if (authLoading) return <div className="auth-screen"><div className="auth-card"><h1>CHAYTON</h1><p>Güvenli çalışma alanınız hazırlanıyor…</p></div></div>;
  if (!authUser) return <div className="auth-screen"><form className="auth-card" onSubmit={submitAuth}><div className="auth-brand"><div><strong>CHAYTON</strong><small>See Further. Build Faster.</small></div></div><h1>{authMode === "login" ? "Hesabınıza giriş yapın" : "Hesabınızı oluşturun"}</h1><p>Projelerinize güvenli erişim için devam edin.</p>{!supabaseConfigured && <div className="auth-error">Supabase bağlantı ayarları eksik. Vercel ortam değişkenlerini ekleyin.</div>}<label>E-posta<input type="email" value={authEmail} onChange={(e)=>setAuthEmail(e.target.value)} required autoComplete="email"/></label><label>Şifre<input type="password" value={authPassword} onChange={(e)=>setAuthPassword(e.target.value)} required minLength={8} autoComplete={authMode === "login" ? "current-password" : "new-password"}/></label>{authError && <div className="auth-error" role="alert">{authError}</div>}<button className="auth-submit" disabled={authBusy || !supabaseConfigured}>{authBusy ? "İşleniyor…" : authMode === "login" ? "Giriş yap" : "Kayıt ol"}</button><button type="button" className="auth-switch" onClick={()=>{setAuthMode(authMode === "login" ? "signup" : "login");setAuthError("");}}>{authMode === "login" ? "Hesabınız yok mu? Kayıt olun" : "Zaten hesabınız var mı? Giriş yapın"}</button></form></div>;

  return (
    <main className={"workspace " + (!previewOpen ? "preview-collapsed " : "") + (sidebarCollapsed ? " sidebar-collapsed" : "")}>
      <aside className={"sidebar " + (mobileNavOpen ? "sidebar-open" : "") + (sidebarCollapsed ? " sidebar-is-collapsed" : "")}>
        <div className="brand">
          <button className="sidebar-toggle icon-btn" onClick={toggleSidebar} aria-label={sidebarCollapsed ? "Sol paneli genişlet" : "Sol paneli daralt"} title={sidebarCollapsed ? "Paneli genişlet" : "Paneli daralt"}>{sidebarCollapsed ? <PanelLeftOpen size={18}/> : <PanelLeftClose size={18}/>}</button>
          <div className="brand-name"><strong>CHAYTON</strong><span>See Further. Build Faster.</span></div>
          <button className="mobile-close icon-btn" onClick={() => setMobileNavOpen(false)} aria-label="Menüyü kapat"><X size={18}/></button>
        </div>
        <nav className="primary-nav">
          <button className="nav-link nav-new-chat" onClick={() => { setActiveNav("Çalışma Alanı"); setWorkTab("Sohbet"); setActiveProject(""); setMessages([]); setFiles([]); setDraft(""); setProjectInput(""); setShowProjectInput(false); setMobileNavOpen(false); setComputerPermissionsOpen(false); setProjectSettingsFor(null); setOpenProjectMenu(null); setPreviewOpen(false); setMobileOutputOpen(false); }}><Plus/>Yeni sohbet</button>
          <button className={"nav-link workbuddy-nav " + (activeNav === "WorkBuddy" ? "active" : "")} onClick={() => { setActiveNav("WorkBuddy"); setPreviewOpen(false); setMobileOutputOpen(false); setMobileNavOpen(false); }}><Sparkles/><span>WorkBuddy</span></button>
          <button className={"nav-link " + (activeNav === "Kod İncelemesi" ? "active" : "")} onClick={() => { setActiveNav("Kod İncelemesi"); setPreviewOpen(false); setMobileOutputOpen(false); setMobileNavOpen(false); }}><Code2/><span>Kod İncelemesi</span></button>
          <button className="nav-link" onClick={() => setLibraryOpen(!libraryOpen)}><Library/><span>Kütüphane</span>{libraryOpen ? <ChevronDown className="nav-chevron"/> : <ChevronRight className="nav-chevron"/>}</button>
          {libraryOpen && <div className="sub-nav"><button onClick={() => setActiveNav("Kitaplık")}>Kitaplık</button><button onClick={() => setActiveNav("Dosyalar")}>Dosyalarım</button><button onClick={() => setActiveNav("Şablonlar")}>Şablonlar</button></div>}
          <button className={"nav-link " + (pluginsOpen ? "active" : "")} onClick={() => { setPluginsOpen((open) => !open); setPreviewOpen(false); setMobileOutputOpen(false); }}><Puzzle/><span>Eklentiler</span>{pluginsOpen ? <ChevronDown className="nav-chevron"/> : <ChevronRight className="nav-chevron"/>}</button>
          {pluginsOpen && <div className="sub-nav"><button className={activeNav === "Eklentiler" ? "active" : ""} onClick={() => { setPreviewOpen(false); setMobileOutputOpen(false); if (activeNav === "Eklentiler") { setPluginsOpen(false); setActiveNav("Çalışma Alanı"); } else { setActiveNav("Eklentiler"); } }}>Geliştirme ve bulut</button><button className={activeNav === "Sektörel Eklentiler" ? "active" : ""} onClick={() => { setPreviewOpen(false); setMobileOutputOpen(false); if (activeNav === "Sektörel Eklentiler") { setPluginsOpen(false); setActiveNav("Çalışma Alanı"); } else { setActiveNav("Sektörel Eklentiler"); } }}>Sektörel eklentiler</button></div>}
          <button className={"nav-link " + (activeNav === "Daha fazla" ? "active" : "")} onClick={() => setToolsOpen(!toolsOpen)}><MoreHorizontal/>Daha fazla{toolsOpen ? <ChevronDown className="nav-chevron"/> : <ChevronRight className="nav-chevron"/>}</button>
          {toolsOpen && <div className="sub-nav"><button onClick={() => setActiveNav("Yetenekler")}>Yetenekler</button><button onClick={() => setActiveNav("Görsel araçları")}>Görsel araçları</button><button onClick={() => setActiveNav("Geliştirici araçları")}>Geliştirici araçları</button></div>}
        </nav>
        <div className="project-section">
          <div className="project-section-heading"><span>YAKIN ZAMANLILAR</span></div>
          
          <div className="project-list">{projects.filter((project) => !archivedProjects.includes(project)).sort((a, b) => Number(pinnedProjects.includes(b)) - Number(pinnedProjects.includes(a))).map((project) => <div key={project} className={"project-row " + (activeProject === project ? "selected" : "")}>
            <button className={"project-item " + (activeProject === project ? "selected" : "")} onClick={() => { setActiveProject(project); setActiveNav("Çalışma Alanı"); setPreviewOpen(false); setMobileOutputOpen(false); setOpenProjectMenu(null); }}><Folder size={16}/><span>{project}</span>{pinnedProjects.includes(project) && <span className="project-pin-mark" title="Sabitlendi">◆</span>}</button>
            <button className="project-more-btn" aria-label={project + " proje ayarları"} title="Proje ayarları" onClick={(event) => { event.stopPropagation(); setProjectSettingsFor(project); setOpenProjectMenu(null); }}><MoreHorizontal size={18}/></button>
          </div>)}</div>
        </div>
        <div className="sidebar-bottom">
          <div className="profile-menu-wrap">
            <div className="profile-account-row">
              <button className="profile-card" aria-haspopup="menu" aria-expanded={profileMenuOpen} onClick={() => setProfileMenuOpen((open) => !open)}>
                <span className="profile-avatar">{(authUser.email?.split("@")[0] ?? "K").slice(0,2).toLocaleUpperCase("tr-TR")}</span>
                <span className="profile-meta"><strong>{authUser.email?.split("@")[0] ?? "Kullanıcı"}</strong><small>{subscription?.plan_code ? subscription.plan_code.toUpperCase() : "FREE"}</small></span>
              </button>
              
            </div>
            {profileMenuOpen && <div className="profile-dropdown" role="menu">
              <button role="menuitem" onClick={() => { setProfileMenuOpen(false); setActiveNav("Ayarlar"); }}><Settings size={17}/>Ayarlar</button>
              <button role="menuitem" className="danger" onClick={() => { setProfileMenuOpen(false); void signOut(); }}><X size={17}/>Oturumu kapat</button>
            </div>}
          </div>
        </div>
      </aside>

      {mobileNavOpen && <button className="mobile-scrim" onClick={() => setMobileNavOpen(false)} aria-label="Menüyü kapat"/>}

      <section className="conversation-panel">
        {activeNav === "Kitaplık" ? <div className="settings-view library-view">
          <div className="settings-heading"><span className="settings-eyebrow">CHAYTON LIBRARY</span><h1>Kitaplık</h1><p>CHAYTON’un sizin için oluşturduğu çıktılar burada saklanır. Kendi dosyalarınızı da yalnızca siz özellikle eklerseniz yükleriz.</p></div>
          <div className="library-storage-card"><div className="library-storage-top"><div><span>DEPOLAMA KULLANIMI</span><strong>{(libraryUsedBytes / (1024 ** 3)).toFixed(2)} GB <small>/ {libraryQuotaGb} GB</small></strong></div><span className="library-plan-label">{subscription?.plan_code?.toUpperCase() ?? "FREE"} PAKET</span></div><div className="library-storage-track"><span style={{width:`${Math.min(100, libraryUsedBytes / libraryQuotaBytes * 100)}%`}}/></div><small>{Math.max(0, (libraryQuotaBytes-libraryUsedBytes)/(1024**3)).toFixed(2)} GB kullanılabilir alan</small></div>
          <div className="library-toolbar"><div><strong>Kendi dosyalarım</strong><span>İsterseniz bilgisayarınızdan görsel veya ZIP ekleyin.</span></div><button className="outline-btn" onClick={() => libraryInput.current?.click()}><Plus size={16}/> Kendim dosya ekle</button><input ref={libraryInput} type="file" accept="image/*,.zip,application/zip" multiple hidden onChange={(e) => { void uploadLibraryFiles(e.target.files); e.currentTarget.value=""; }}/></div>
          {libraryLoading ? <div className="empty-state">Kitaplık yükleniyor…</div> : <><section className="library-group"><div className="library-group-heading"><div><strong>CHAYTON üretimleri</strong><small>CHAYTON tarafından oluşturulan görseller ve proje çıktıları.</small></div><span>{libraryFiles.filter((file) => file.path.includes("/library/generated/")).length}</span></div>{libraryFiles.some((file) => file.path.includes("/library/generated/")) ? <div className="library-file-list">{libraryFiles.filter((file) => file.path.includes("/library/generated/")).map((file) => <div className="library-file-row" key={file.path}><div className="library-file-icon">{/\.zip$/i.test(file.name) ? <Folder size={20}/> : <FileText size={20}/>}</div><div className="library-file-info"><strong>{file.name}</strong><small>{(file.size/(1024*1024)).toFixed(2)} MB · CHAYTON çıktısı</small></div><button className="icon-btn" onClick={() => void downloadLibraryFile(file)} title="İndir"><Download size={17}/></button><button className="icon-btn" onClick={() => void deleteLibraryFile(file)} title="Sil"><X size={17}/></button></div>)}</div> : <div className="library-group-empty">Henüz CHAYTON tarafından oluşturulmuş bir çıktı yok. Üretim motoru çıktıları bu alana kaydedilecek.</div>}</section><section className="library-group"><div className="library-group-heading"><div><strong>Kendi eklediklerim</strong><small>Bilgisayarınızdan özellikle yüklediğiniz dosyalar.</small></div><span>{libraryFiles.filter((file) => !file.path.includes("/library/generated/")).length}</span></div>{libraryFiles.some((file) => !file.path.includes("/library/generated/")) ? <div className="library-file-list">{libraryFiles.filter((file) => !file.path.includes("/library/generated/")).map((file) => <div className="library-file-row" key={file.path}><div className="library-file-icon">{/\.zip$/i.test(file.name) ? <Folder size={20}/> : <FileText size={20}/>}</div><div className="library-file-info"><strong>{file.name}</strong><small>{(file.size/(1024*1024)).toFixed(2)} MB · Kişisel yükleme</small></div><button className="icon-btn" onClick={() => void downloadLibraryFile(file)} title="İndir"><Download size={17}/></button><button className="icon-btn" onClick={() => void deleteLibraryFile(file)} title="Sil"><X size={17}/></button></div>)}</div> : <div className="library-group-empty">Henüz kendi dosyanızı eklemediniz.</div>}</section></>}
        </div> : activeNav === "Yetenekler" ? <div className="settings-view skills-view">
          <div className="settings-heading"><span className="settings-eyebrow">CHAYTON SKILLS HUB</span><h1>Yetenekler</h1><p>CHAYTON’un görevlerde kullanabileceği Skill dosyalarını yönetin. Her Skill, yönergelerini içeren bir Markdown dosyasıdır.</p></div>
          <div className="skills-toolbar"><div><strong>Skill dosyalarım</strong><span>.md formatı · Özel kullanıcı alanınız</span></div><button className="outline-btn" onClick={() => skillInput.current?.click()}><Plus size={16}/> Skill dosyası ekle</button><input ref={skillInput} type="file" accept=".md,text/markdown" multiple hidden onChange={(e) => { void uploadSkillFiles(e.target.files); e.currentTarget.value=""; }}/></div>
          <div className="skills-guidance"><strong>Skill dosyası nasıl hazırlanır?</strong><p>Her dosyada Skill’in adı, açıklaması, kullanım yönergeleri ve gerekiyorsa örnekler bulunmalıdır. Önerilen dosya adı: <code>SKILL.md</code>.</p></div>
          {skillsLoading ? <div className="empty-state">Yetenek dosyaları yükleniyor…</div> : skillFiles.length ? <div className="skills-list">{skillFiles.map((file) => <div className="skill-file-row" key={file.name}><div className="skill-file-icon"><FileText size={19}/></div><div className="skill-file-info"><strong>{file.name}</strong><small>{file.metadata?.size ? Math.max(1, Math.round(file.metadata.size / 1024)) + " KB" : "Markdown Skill dosyası"}</small></div><button className="icon-btn" onClick={() => void openSkillFile(file.name)} title="Dosyayı aç"><Download size={17}/></button><button className="icon-btn" onClick={() => void deleteSkillFile(file.name)} title="Dosyayı sil"><X size={17}/></button></div>)}</div> : <div className="empty-state skills-empty"><FileText size={30}/><strong>Henüz Skill dosyanız yok</strong><p>İlk .md dosyanızı ekleyerek kişisel yetenek kütüphanenizi oluşturmaya başlayın.</p><button className="outline-btn" onClick={() => skillInput.current?.click()}><Plus size={15}/> Skill dosyası ekle</button></div>}
        </div> : activeNav === "Eklentiler" ? <div className="settings-view integrations-view">
          <div className="settings-heading"><span className="settings-eyebrow">CHAYTON INTEGRATION HUB</span><h1>Bağlı Hesaplar</h1><p>Geliştirme, tasarım, iletişim ve iş araçlarınızı CHAYTON'a bağlayın. Her bağlantı yalnızca sizin verdiğiniz izinlerle çalışır.</p></div>
          <div className="integration-security-note"><ShieldCheck size={19}/><span><strong>Hesap güvenliği</strong><small>Şifrelerinizi CHAYTON ile paylaşmazsınız. Yetkiler servislerin kendi onay ekranlarında verilir ve bağlantılarınızı istediğiniz zaman kaldırabilirsiniz.</small></span></div>
          <section className="integration-category">
            <div className="integration-category-heading"><div><h2>Geliştirme ve bulut</h2><p>Kaynak kodu, veritabanı, barındırma ve dağıtım.</p></div><span>9 servis</span></div>
            <div className="integration-grid">
              {[
                {name:"GitHub",mark:"GH",desc:"Repository, branch, commit ve kod inceleme.",status:githubConnected?"Hesap bağlı":"Hesap bağlantısı",kind:"github"},
                {name:"GitLab",mark:"GL",desc:"Projeler, merge request ve CI/CD.",status:"Yakında"},
                {name:"Vercel",mark:"▲",desc:"Projeler, deployment ve domain yönetimi.",status:"Yakında"},
                {name:"Cloudflare",mark:"CF",desc:"Workers, Pages, DNS ve güvenlik.",status:"Yakında"},
                {name:"AWS",mark:"AWS",desc:"Bulut kaynakları ve dağıtım servisleri.",status:"Yakında"},
                {name:"Supabase",mark:"SB",desc:"Projeler, veritabanı, Auth ve Storage.",status:"Yakında"},
                {name:"Firebase",mark:"FB",desc:"Uygulama servisleri, veritabanı ve hosting.",status:"Yakında"},
                {name:"Neon",mark:"NE",desc:"Serverless PostgreSQL veritabanları.",status:"Yakında"},
                {name:"MongoDB",mark:"MDB",desc:"MongoDB kümeleri ve veritabanları.",status:"Yakında"}
              ].map((item) => <article className="integration-card" key={item.name}><div className="integration-card-top"><span className="integration-mark"><img src={`https://cdn.simpleicons.org/${({GitHub:"github",GitLab:"gitlab",Vercel:"vercel",Cloudflare:"cloudflare",AWS:"amazonaws",Supabase:"supabase",Firebase:"firebase",Neon:"neon",MongoDB:"mongodb",Jira:"jira",Linear:"linear",Notion:"notion",Figma:"figma",Slack:"slack",Discord:"discord","Google Workspace":"google", "Microsoft 365":"microsoft365",Stripe:"stripe",Shopify:"shopify",WooCommerce:"woocommerce",HubSpot:"hubspot",Salesforce:"salesforce",n8n:"n8n",Zapier:"zapier"} as Record<string,string>)[item.name]}/${({GitHub:"181717",GitLab:"FC6D26",Vercel:"000000",Cloudflare:"F38020",AWS:"232F3E",Supabase:"3FCF8E",Firebase:"DD2C00",Neon:"00E599",MongoDB:"47A248",Jira:"0052CC",Linear:"5E6AD2",Notion:"000000",Figma:"F24E1E",Slack:"4A154B",Discord:"5865F2","Google Workspace":"4285F4","Microsoft 365":"D83B01",Stripe:"635BFF",Shopify:"7AB55C",WooCommerce:"96588A",HubSpot:"FF7A59",Salesforce:"00A1E0",n8n:"EA4B71",Zapier:"FF4F00"} as Record<string,string>)[item.name]}`} alt={item.name} loading="lazy" /></span><span className={item.kind==="github"&&githubConnected?"integration-status connected":"integration-status"}>{item.status}</span></div><strong>{item.name}</strong><p>{item.desc}</p>{item.kind==="github"?<button className="outline-btn" disabled={githubBusy||!supabaseConfigured||!authUser} onClick={()=>githubConnected?void disconnectGithub():void connectGithub()}>{githubBusy?"İşleniyor…":githubConnected?"Bağlantıyı kes":"GitHub hesabını bağla"}</button>:<button className="integration-soon" disabled>Yakında</button>}</article>)}
            </div>
          </section>
          <section className="integration-category">
            <div className="integration-category-heading"><div><h2>Proje ve ekip yönetimi</h2><p>Görevler, dokümantasyon ve ekip koordinasyonu.</p></div><span>3 servis</span></div>
            <div className="integration-grid">
              {[
                {name:"Jira",mark:"JR",desc:"İş takibi, sprint ve issue yönetimi."},
                {name:"Linear",mark:"LI",desc:"Yazılım ekipleri için görev ve roadmap."},
                {name:"Notion",mark:"NO",desc:"Dokümanlar, bilgi tabanı ve çalışma alanları."}
              ].map((item)=><article className="integration-card" key={item.name}><div className="integration-card-top"><span className="integration-mark"><img src={`https://cdn.simpleicons.org/${({GitHub:"github",GitLab:"gitlab",Vercel:"vercel",Cloudflare:"cloudflare",AWS:"amazonaws",Supabase:"supabase",Firebase:"firebase",Neon:"neon",MongoDB:"mongodb",Jira:"jira",Linear:"linear",Notion:"notion",Figma:"figma",Slack:"slack",Discord:"discord","Google Workspace":"google", "Microsoft 365":"microsoft365",Stripe:"stripe",Shopify:"shopify",WooCommerce:"woocommerce",HubSpot:"hubspot",Salesforce:"salesforce",n8n:"n8n",Zapier:"zapier"} as Record<string,string>)[item.name]}/${({GitHub:"181717",GitLab:"FC6D26",Vercel:"000000",Cloudflare:"F38020",AWS:"232F3E",Supabase:"3FCF8E",Firebase:"DD2C00",Neon:"00E599",MongoDB:"47A248",Jira:"0052CC",Linear:"5E6AD2",Notion:"000000",Figma:"F24E1E",Slack:"4A154B",Discord:"5865F2","Google Workspace":"4285F4","Microsoft 365":"D83B01",Stripe:"635BFF",Shopify:"7AB55C",WooCommerce:"96588A",HubSpot:"FF7A59",Salesforce:"00A1E0",n8n:"EA4B71",Zapier:"FF4F00"} as Record<string,string>)[item.name]}`} alt={item.name} loading="lazy" /></span><span className="integration-status">Yakında</span></div><strong>{item.name}</strong><p>{item.desc}</p><button className="integration-soon" disabled>Yakında</button></article>)}
            </div>
          </section>
          <section className="integration-category">
            <div className="integration-category-heading"><div><h2>Tasarım ve iletişim</h2><p>Tasarım dosyaları, mesajlaşma ve ofis araçları.</p></div><span>5 servis</span></div>
            <div className="integration-grid">
              {[
                {name:"Figma",mark:"FG",desc:"Tasarım dosyaları, yorumlar ve prototipler."},
                {name:"Slack",mark:"SL",desc:"Ekip mesajları ve bildirimler."},
                {name:"Discord",mark:"DC",desc:"Topluluk ve ekip iletişimi."},
                {name:"Google Workspace",mark:"GW",desc:"Drive, Docs, Sheets ve Calendar."},
                {name:"Microsoft 365",mark:"M365",desc:"OneDrive, Word, Excel ve Outlook."}
              ].map((item)=><article className="integration-card" key={item.name}><div className="integration-card-top"><span className="integration-mark"><img src={`https://cdn.simpleicons.org/${({GitHub:"github",GitLab:"gitlab",Vercel:"vercel",Cloudflare:"cloudflare",AWS:"amazonaws",Supabase:"supabase",Firebase:"firebase",Neon:"neon",MongoDB:"mongodb",Jira:"jira",Linear:"linear",Notion:"notion",Figma:"figma",Slack:"slack",Discord:"discord","Google Workspace":"google", "Microsoft 365":"microsoft365",Stripe:"stripe",Shopify:"shopify",WooCommerce:"woocommerce",HubSpot:"hubspot",Salesforce:"salesforce",n8n:"n8n",Zapier:"zapier"} as Record<string,string>)[item.name]}/${({GitHub:"181717",GitLab:"FC6D26",Vercel:"000000",Cloudflare:"F38020",AWS:"232F3E",Supabase:"3FCF8E",Firebase:"DD2C00",Neon:"00E599",MongoDB:"47A248",Jira:"0052CC",Linear:"5E6AD2",Notion:"000000",Figma:"F24E1E",Slack:"4A154B",Discord:"5865F2","Google Workspace":"4285F4","Microsoft 365":"D83B01",Stripe:"635BFF",Shopify:"7AB55C",WooCommerce:"96588A",HubSpot:"FF7A59",Salesforce:"00A1E0",n8n:"EA4B71",Zapier:"FF4F00"} as Record<string,string>)[item.name]}`} alt={item.name} loading="lazy" /></span><span className="integration-status">Yakında</span></div><strong>{item.name}</strong><p>{item.desc}</p><button className="integration-soon" disabled>Yakında</button></article>)}
            </div>
          </section>
          <section className="integration-category">
            <div className="integration-category-heading"><div><h2>Ticaret ve otomasyon</h2><p>Ödeme, mağaza, CRM ve iş akışı otomasyonu.</p></div><span>6 servis</span></div>
            <div className="integration-grid">
              {[
                {name:"Stripe",mark:"ST",desc:"Ödeme, abonelik ve faturalama."},
                {name:"Shopify",mark:"SH",desc:"Ürün, sipariş ve mağaza yönetimi."},
                {name:"WooCommerce",mark:"WC",desc:"WordPress e-ticaret mağazaları."},
                {name:"HubSpot",mark:"HS",desc:"CRM, müşteri ve pazarlama süreçleri."},
                {name:"Salesforce",mark:"SF",desc:"CRM ve satış operasyonları."},
                {name:"n8n",mark:"n8n",desc:"Özel iş akışları ve entegrasyon otomasyonu."},
                {name:"Zapier",mark:"ZP",desc:"Uygulamalar arası otomasyon."}
              ].map((item)=><article className="integration-card" key={item.name}><div className="integration-card-top"><span className="integration-mark"><img src={`https://cdn.simpleicons.org/${({GitHub:"github",GitLab:"gitlab",Vercel:"vercel",Cloudflare:"cloudflare",AWS:"amazonaws",Supabase:"supabase",Firebase:"firebase",Neon:"neon",MongoDB:"mongodb",Jira:"jira",Linear:"linear",Notion:"notion",Figma:"figma",Slack:"slack",Discord:"discord","Google Workspace":"google", "Microsoft 365":"microsoft365",Stripe:"stripe",Shopify:"shopify",WooCommerce:"woocommerce",HubSpot:"hubspot",Salesforce:"salesforce",n8n:"n8n",Zapier:"zapier"} as Record<string,string>)[item.name]}/${({GitHub:"181717",GitLab:"FC6D26",Vercel:"000000",Cloudflare:"F38020",AWS:"232F3E",Supabase:"3FCF8E",Firebase:"DD2C00",Neon:"00E599",MongoDB:"47A248",Jira:"0052CC",Linear:"5E6AD2",Notion:"000000",Figma:"F24E1E",Slack:"4A154B",Discord:"5865F2","Google Workspace":"4285F4","Microsoft 365":"D83B01",Stripe:"635BFF",Shopify:"7AB55C",WooCommerce:"96588A",HubSpot:"FF7A59",Salesforce:"00A1E0",n8n:"EA4B71",Zapier:"FF4F00"} as Record<string,string>)[item.name]}`} alt={item.name} loading="lazy" /></span><span className="integration-status">Yakında</span></div><strong>{item.name}</strong><p>{item.desc}</p><button className="integration-soon" disabled>Yakında</button></article>)}
            </div>
          </section>
          {!authUser&&<p className="empty-state">Hesap bağlamak için önce CHAYTON hesabınıza giriş yapın.</p>}
          <p className="settings-section-note">Not: GitHub hesabı bağlantısı şu anda CHAYTON kimliğine bağlama akışını kullanır. Repository seçimi ve kod üzerinde işlem yapabilmek için ayrıca GitHub App yetkilendirmesi kurulmalıdır. Diğer servis kartları entegrasyon kataloğudur; henüz canlı bağlantı sunmaz.</p>
        </div> : activeNav === "Sektörel Eklentiler" ? <div className="settings-view sector-view">
          <div className="settings-heading"><span className="settings-eyebrow">CHAYTON EKLENTİ MARKETİ</span><h1>Sektörel eklentiler</h1><p>İşletmenizin sektörüne özel araçları ve çalışma akışlarını tek yerde keşfedin.</p></div>
          <div className="sector-grid">
            {[
              {icon:"🛍️",name:"E-ticaret ve Perakende",desc:"Ürün kataloğu, stok, sipariş ve mağaza operasyonları."},
              {icon:"🍽️",name:"Restoran ve Gıda",desc:"Menü, sipariş, reçete, maliyet ve stok süreçleri."},
              {icon:"🏭",name:"Üretim ve Sanayi",desc:"Üretim planlama, kalite kontrol ve bakım süreçleri."},
              {icon:"📊",name:"Finans ve Muhasebe",desc:"Fatura, gelir-gider, bütçe ve finansal raporlama."},
              {icon:"🏗️",name:"Gayrimenkul ve İnşaat",desc:"Portföy, proje, müşteri ve saha takibi."},
              {icon:"🚚",name:"Lojistik ve Taşımacılık",desc:"Sevkiyat, rota, depo ve filo operasyonları."},
              {icon:"🩺",name:"Sağlık ve Klinik",desc:"Randevu, hasta kabul ve klinik operasyonları."},
              {icon:"🎓",name:"Eğitim",desc:"Öğrenci, kurs, içerik ve eğitim yönetimi."},
              {icon:"📣",name:"Pazarlama ve Medya",desc:"Kampanya, içerik üretimi ve sosyal medya."},
              {icon:"⚖️",name:"Hukuk ve Danışmanlık",desc:"Dosya, sözleşme ve danışmanlık iş takibi."}
            ].map((sector) => <article className="sector-card" key={sector.name}><div className="sector-card-icon">{sector.icon}</div><h2>{sector.name}</h2><p>{sector.desc}</p><span className="sector-coming-soon">Eklentiler hazırlanıyor</span></article>)}
          </div>
        </div> : activeNav === "WorkBuddy" ? <div className="settings-view workbuddy-view">
          <div className="settings-heading"><span className="settings-eyebrow">CHAYTON WORKBUDDY</span><h1>WorkBuddy</h1><p>Kişisel çalışma yardımcınız. Raporlama, öneriler ve izin verdiğiniz görevlerde destek.</p></div>
          <div className="workbuddy-placeholder"><Sparkles size={28}/><strong>WorkBuddy yakında</strong><p>WorkBuddy bağlantısı ve yetkilendirmeleri sonraki aşamada yapılandırılacak.</p></div>
        </div> : activeNav === "Kod İncelemesi" ? <div className="settings-view code-review-view">
          <div className="settings-heading"><span className="settings-eyebrow">CHAYTON CODE REVIEW</span><h1>Kod İncelemesi</h1><p>GitHub projelerinizi, commit ve pull request değişikliklerini güvenlik, kalite, performans ve olası regresyonlar açısından inceleyin.</p></div>
          <div className="code-review-placeholder"><Code2 size={28}/><strong>Kod inceleme alanı hazır</strong><p>GitHub entegrasyonu ve inceleme ajanı bağlandığında kod incelemelerini burada başlatabileceksiniz.</p><span className="sector-coming-soon">Entegrasyon sonraki aşamada</span></div>
        </div> : activeNav === "Ayarlar" ? <div className="settings-view">
          <div className="settings-heading"><span className="settings-eyebrow">HESAP YÖNETİMİ</span><h1>Ayarlar</h1><p>Planınızı, kredi kullanımınızı ve hesap tercihlerinizi yönetin.</p></div>
          <section className="settings-section">
            <div className="settings-section-title"><div><h2>Planım</h2><p>Mevcut abonelik ve paket bilgileriniz.</p></div><span className="settings-status">{subscription ? subscription.status : "Kayıt yok"}</span></div>
            <div className="settings-plan-card"><div className="settings-plan-icon"><Crown size={24}/></div><div className="settings-plan-copy"><span>MEVCUT PLAN</span><strong>{subscription?.plan_code?.toUpperCase() ?? "FREE"}</strong><small>{subscription ? `Abonelik durumu: ${subscription.status}` : "Henüz bir abonelik kaydı bulunmuyor."}</small></div><button className="outline-btn" onClick={() => addNotice("Plan yönetimi henüz faturalandırma servisine bağlı değil.")}>Planı yönet <ChevronRight size={15}/></button></div>
          </section>
          <section className="settings-section">
            <div className="settings-section-title"><div><h2>Kredi skoru ve bakiyesi</h2><p>Kullanılabilir krediniz ve dönem kullanımınız.</p></div></div>
            <div className="credit-settings-card"><div className="credit-score-top"><div><span>KULLANILABİLİR KREDİ</span><strong>{wallet ? wallet.balance.toLocaleString("tr-TR") : "—"} <small>{wallet ? ` / ${wallet.reserved.toLocaleString("tr-TR")} ayrılmış` : "/ bakiye kaydı yok"}</small></strong></div><div className="credit-score-number"><Coins size={20}/><b>{wallet ? `${Math.max(0, wallet.balance).toLocaleString("tr-TR")}` : "—"}</b><small>Kredi seviyesi</small></div></div><div className="credit-settings-track"><span style={{width: wallet ? "100%" : "0%"}}/></div><div className="credit-settings-foot"><span>{wallet ? `${wallet.balance.toLocaleString("tr-TR")} kredi kullanılabilir` : "Kredi cüzdanı henüz oluşturulmadı"}</span><span>{wallet ? `${wallet.reserved.toLocaleString("tr-TR")} kredi ayrılmış` : "Bakiye verisi bekleniyor"}</span></div></div>
          </section>
          <section className="settings-section">
            <div className="settings-section-title"><div><h2>Hesap tercihleri</h2><p>Kişisel çalışma alanı ayarlarınız.</p></div></div>
            <div className="settings-preference-row"><span className="preference-icon"><Users size={18}/></span><span><strong>Kullanıcı profili</strong><small>Profil ve hesap bilgileri</small></span><button className="icon-btn" onClick={() => addNotice("Profil ayarları yakında etkinleştirilecek.")}><ChevronRight/></button></div>
            <div className="settings-preference-row"><span className="preference-icon"><ShieldCheck size={18}/></span><span><strong>Güvenlik ve izinler</strong><small>Oturum ve çalışma alanı güvenliği</small></span><button className="icon-btn" onClick={() => addNotice("Güvenlik ayarları yakında etkinleştirilecek.")}><ChevronRight/></button></div>
          </section>
          <section className="settings-section">
            <div className="settings-section-title"><div><h2>Arşivlenen projeler</h2><p>Arşive taşıdığınız sohbetler burada saklanır. İstediğiniz zaman geri yükleyebilirsiniz.</p></div><span className="settings-status">{archivedProjects.length} proje</span></div>
            {archivedProjects.length > 0 ? <div className="archived-projects settings-archive-list">
              {archivedProjects.map((project) => <div className="project-row archived-row" key={project}>
                <div className="project-item"><Folder size={16}/><span>{project}</span></div>
                <div className="archive-actions"><button className="outline-btn" onClick={() => void restoreProject(project)}>Arşivden çıkar</button><button className="icon-btn danger" title="Kalıcı sil" aria-label={project + " projesini kalıcı sil"} onClick={() => void deleteProject(project)}><X size={17}/></button></div>
              </div>)}
            </div> : <div className="empty-state"><Folder size={28}/><strong>Arşiviniz boş</strong><p>Arşive gönderdiğiniz sohbetler burada görünecek.</p></div>}
          </section>
        </div> : <>
        <header className="work-header">
          <button className="mobile-menu icon-btn" onClick={() => setMobileNavOpen(true)} aria-label="Menüyü aç"><Menu/></button>
          {activeProject && <div className="work-project" ref={projectDropdownRef}>
            <span className="online-dot"/>
            <button type="button" className={`work-project-toggle${projectDropdownOpen ? " is-open" : ""}`} aria-expanded={projectDropdownOpen} aria-haspopup="listbox" onClick={() => setProjectDropdownOpen((open) => !open)}>
              <Folder size={15}/><span className="work-project-name">{activeProject}</span><ChevronDown size={14}/>
            </button>
            {projectDropdownOpen && <div className="work-project-dropdown" aria-label="Proje menüsü">
              <div className="work-project-dropdown-title">Projeler</div>
              <div className="work-project-options" role="listbox" aria-label="Projeler">
                {projects.map((project) => <button type="button" role="option" aria-selected={project === activeProject} className={`work-project-option${project === activeProject ? " selected" : ""}`} key={project} onClick={() => { setActiveProject(project); }}>
                  <Folder size={15}/><span>{project}</span>{project === activeProject && <Check size={15}/>}
                </button>)}
              </div>
              <div className="work-project-settings-card">
                <div className="work-project-settings-heading"><strong>Proje ayarları</strong><span>Seçili proje</span></div>
                <button onClick={() => { setProjectDropdownOpen(false); togglePinProject(activeProject); }}>{pinnedProjects.includes(activeProject) ? "Sabitlemeyi kaldır" : "Projeyi sabitle"}</button>
                <button onClick={() => { const project = activeProject; setProjectDropdownOpen(false); renameProject(project); }}>Yeniden adlandır</button>
                <button onClick={() => { const project = activeProject; setProjectDropdownOpen(false); copyProjectLink(project); }}>Bağlantıyı kopyala</button>
                <button onClick={() => { const project = activeProject; setProjectDropdownOpen(false); shareProject(project); }}>Paylaşım ayarları</button>
                <button onClick={() => { const project = activeProject; setProjectDropdownOpen(false); archiveProject(project); }}>Arşive gönder</button>
                <button className="danger" onClick={() => { const project = activeProject; setProjectDropdownOpen(false); deleteProject(project); }}>Projeyi sil</button>
              </div>
            </div>}
          </div>}
        </header>

        {workTab === "Sohbet" && <>
          <div className="chat-stream">
            {messages.length === 0 && <section className="welcome-start">
              <h1>Bugün ne üzerinde çalışmak istersiniz?</h1>
              <p>Bir fikirle başlayın. CHAYTON onu birlikte hayata geçirmenize yardımcı olsun.</p>
              <div className="welcome-actions">
                <button type="button" onClick={() => setDraft("Birlikte kod yazalım. İstediğim özellik: ")}><Code2 size={19}/><span><strong>Kod yaz</strong><small>Kod oluşturun ve geliştirin</small></span><ChevronRight size={17}/></button>
                <button type="button" onClick={() => setDraft("Yeni bir uygulama oluşturmak istiyorum. Uygulama fikrim: ")}><Smartphone size={19}/><span><strong>Uygulama oluştur</strong><small>Web veya masaüstü uygulaması geliştirin</small></span><ChevronRight size={17}/></button>
                <button type="button" onClick={() => setDraft("Bir tasarım hazırlamak istiyorum. Tasarım fikrim: ")}><WandSparkles size={19}/><span><strong>Tasarım yap</strong><small>Arayüz ve görsel tasarlayın</small></span><ChevronRight size={17}/></button>
                <button type="button" onClick={() => setDraft("Mevcut projemi düzenlemek ve geliştirmek istiyorum. Projem: ")}><BriefcaseBusiness size={19}/><span><strong>Mevcut projeyi düzenle</strong><small>Projenizi analiz edin ve iyileştirin</small></span><ChevronRight size={17}/></button>
              </div>
            </section>}
            <div className="date-label">{new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}</div>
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
                  <div className="pia-heading"><strong>CHAYTON</strong><time>{message.time}</time></div>
                  <div className="pia-bubble"><p>{message.text}</p></div>
                </div>
              </div>
            ))}
          </div>
          <div className="composer-wrap">
            <div className="composer">
              <button className="attach-btn" onClick={() => fileInput.current?.click()} aria-label="Dosya ekle"><Plus size={22}/></button>
              <input ref={fileInput} type="file" multiple hidden onChange={(e) => {handleFiles(e.target.files); e.currentTarget.value="";}}/>
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={1} placeholder="CHAYTON’a ne yapmak istediğinizi anlatın..." onKeyDown={(e) => {if(e.key==="Enter" && !e.shiftKey && !e.nativeEvent.isComposing){e.preventDefault();sendMessage();}}}/>
              <div className="computer-permissions-anchor" ref={computerPermissionsRef}>
                <button className={"computer-permission-trigger " + (computerPermissionsOpen ? "active" : "")} onClick={() => setComputerPermissionsOpen((open) => !open)} aria-label="Bilgisayar izinlerini yönet" aria-expanded={computerPermissionsOpen} title="Bilgisayar izinleri"><Monitor size={19}/></button>
                {computerPermissionsOpen && <section className="computer-permissions-panel" aria-label="Bilgisayar izinleri">
                  <div className="computer-permissions-heading"><div><strong>Bilgisayar izinleri</strong><small>Bu oturum için izinleri seçin. Varsayılan olarak tümü kapalıdır.</small></div><button className="icon-btn" onClick={() => setComputerPermissionsOpen(false)} aria-label="İzin panelini kapat"><X size={16}/></button></div>
                  <div className="computer-permissions-grid">
                    {([
                      ["readFiles", "Dosyaları okuma"],
                      ["editFiles", "Dosya oluşturma ve düzenleme"],
                      ["deleteFiles", "Dosya silme"],
                      ["terminal", "Terminal komutları"],
                      ["projectAccess", "Proje klasörlerine erişim"],
                      ["network", "Ağ erişimi"]
                    ] as const).map(([key, label]) => <label className="computer-permission-option" key={key}><span>{label}</span><input type="checkbox" checked={computerPermissions[key]} onChange={(event) => setComputerPermissions((current) => ({ ...current, [key]: event.target.checked }))}/></label>)}
                  </div>
                  <div className="computer-permissions-note"><ShieldCheck size={15}/> İzinler kapalıyken bu yetkiler verilmez. Gerçek bilgisayar erişimi, güvenli izin servisi bağlandığında etkinleşir.</div>
                </section>}
              </div>
              <div className="thinking-picker" ref={thinkingPickerRef}>
                <button className={"thinking-icon-btn " + (thinkingControlOpen ? "active" : "")} onClick={() => setThinkingControlOpen((open) => !open)} aria-label="Düşünme seviyesini aç" aria-expanded={thinkingControlOpen} title="Düşünme seviyesi"><Brain size={19}/></button>
                {thinkingControlOpen && <div className="thinking-popover">
                  <div className="thinking-popover-title"><Brain size={15}/> Düşünme seviyesi <strong>{thinkingMode}</strong></div>
                  <input type="range" min="0" max="3" step="1" value={["Hızlı","Dengeli","Derin düşünme"].includes(thinkingMode) ? ["Hızlı","Dengeli","Derin düşünme"].indexOf(thinkingMode)+1 : 0} onChange={(event) => setThinkingMode((["Otomatik","Hızlı","Dengeli","Derin düşünme"] as const)[Number(event.target.value)])} aria-label="Düşünme seviyesi" />
                  <div className="thinking-range-labels"><span>Otomatik</span><span>Derin</span></div>
                </div>}
              </div>
              <button className="voice-btn" onClick={() => addNotice("Sesli giriş servisi henüz bağlı değil.")} aria-label="Sesli giriş"><Mic size={20}/></button>
              <button className="send-btn" onClick={sendMessage} disabled={!draft.trim()} aria-label="Mesajı gönder"><Send size={20}/></button>
            </div>
            <div className="composer-hint">Enter ile gönder · Shift + Enter ile yeni satır</div>
            <div className="ai-disclaimer">Chayton bir yapay zekâdır ve hata yapabilir. Lütfen yanıtları tekrar kontrol edin.</div>
          </div>
        </>}

        {workTab === "Görevler" && <div className="tab-content"><div className="section-title"><div><h2>Görevler</h2><p>Bu projeye ait görev kayıtları.</p></div></div><div className="empty-state"><ClipboardList/><strong>Henüz görev kaydı yok</strong><p>Görev yönetimi servisi bağlanana kadar burada örnek veya sahte görev gösterilmiyor.</p></div></div>}
        {workTab === "Dosyalar" && <div className="tab-content"><div className="section-title"><div><h2>Dosyalar</h2><p>Bu projeye ait güvenli dosya kayıtları.</p></div><button className="outline-btn" onClick={() => fileInput.current?.click()}><Upload size={15}/> Dosya ekle</button></div>{fileRows.length ? fileRows.map((file) => <div className="simple-file" key={file.name}><FileText/><strong>{file.name}</strong><small>{file.size}</small></div>) : <div className="empty-state"><FolderOpen size={30}/><strong>Henüz dosya eklenmedi</strong><p>Dosyalar bu projenin özel depolama alanına yüklenecek. En fazla 50 MB.</p><button className="outline-btn" onClick={() => fileInput.current?.click()}><Plus size={15}/> Dosya seç</button></div>}</div>}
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
          <div className="preview-address"><strong>Proje önizlemesi</strong><div className="url-field">Çalıştırma bağlantısı bekleniyor</div></div>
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
        {outputTab === "Terminal" && <div className="terminal-panel"><div className="empty-state"><Terminal/><strong>Terminal bağlantısı hazır değil</strong><p>Yerel çalışma ajanı bağlandığında komut satırı burada etkinleşecek.</p></div></div>}
      </aside>}

      {!previewOpen && activeNav === "Çalışma Alanı" && <button className="reopen-preview" onClick={() => setPreviewOpen(true)} aria-label="Önizleme panelini aç" title="Önizleme panelini aç"><PanelRightClose size={19}/></button>}
      {!previewOpen && null}
      <button className="mobile-output-trigger" onClick={() => {setPreviewOpen(true);setMobileOutputOpen(true);}}><Monitor size={17}/> Önizleme</button>
      {projectSettingsFor && <div className="project-settings-backdrop" onClick={() => setProjectSettingsFor(null)}>
        <section className="project-settings-card" role="dialog" aria-modal="true" aria-labelledby="project-settings-title" onClick={(event) => event.stopPropagation()}>
          <header><div><span>PROJE YÖNETİMİ</span><h2 id="project-settings-title">{projectSettingsFor}</h2></div><button className="icon-btn" onClick={() => setProjectSettingsFor(null)} aria-label="Kapat"><X size={18}/></button></header>
          <p className="project-settings-description">Bu projeye ait ayarları ve işlemleri buradan yönetin.</p>
          <div className="project-settings-actions">
            <button onClick={() => { setProjectSettingsFor(null); togglePinProject(projectSettingsFor); }}>{pinnedProjects.includes(projectSettingsFor) ? "Sabitlemeyi kaldır" : "Projeyi sabitle"}</button>
            <button onClick={() => { const project = projectSettingsFor; setProjectSettingsFor(null); renameProject(project); }}>Yeniden adlandır</button>
            <button onClick={() => { const project = projectSettingsFor; setProjectSettingsFor(null); copyProjectLink(project); }}>Bağlantıyı kopyala</button>
            <button onClick={() => { const project = projectSettingsFor; setProjectSettingsFor(null); shareProject(project); }}>Paylaşım ayarları</button>
            <button onClick={() => { const project = projectSettingsFor; setProjectSettingsFor(null); archiveProject(project); }}>Arşive gönder</button>
            <button className="danger" onClick={() => { const project = projectSettingsFor; setProjectSettingsFor(null); deleteProject(project); }}>Projeyi sil</button>
          </div>
        </section>
      </div>}
      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")}><X size={14}/></button></div>}
    </main>
  );
}
export default App;
