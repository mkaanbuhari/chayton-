import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { supabase, supabaseConfigured } from "./lib/supabase";
import {
  Bird, BriefcaseBusiness, Check, ChevronDown, ChevronRight, CircleHelp, Code2,
  Coins, Crown, Download, FileText, Folder, FolderOpen, Home, Library, Maximize2,
  Menu, MessageSquare, Mic, MoreHorizontal, Paperclip, PanelRightClose, Plus,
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

const starterHtml = '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;padding:28px;background:#f6f8fc;color:#17233d;font:14px Inter,Arial,sans-serif}.app{max-width:760px;margin:auto}.side{position:absolute;left:0;top:0;bottom:0;width:130px;background:#071b43;color:white;padding:24px 14px}.main{margin-left:150px}h1{font-size:26px;margin:8px 0}p{color:#69758d}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:24px 0}.card{background:white;border:1px solid #e7ebf3;border-radius:12px;padding:16px}.num{font-size:23px;font-weight:800;margin-top:10px}.chart{height:150px;display:flex;align-items:end;gap:12px;padding:20px}.bar{flex:1;background:#2d6de8;border-radius:5px 5px 0 0}.bar:nth-child(1){height:30%}.bar:nth-child(2){height:52%}.bar:nth-child(3){height:43%}.bar:nth-child(4){height:72%}.bar:nth-child(5){height:65%}.bar:nth-child(6){height:92%}@media(max-width:560px){.side{display:none}.main{margin:0}.stats{grid-template-columns:repeat(2,1fr)}}</style></head><body><div class="app"><div class="main"><small>GENEL BAKIŞ</small><h1>Hoş geldiniz! 👋</h1><p>Projelerinizi, görevlerinizi ve ekibinizi tek yerden yönetin.</p><div class="stats"><div class="card">Projeler<div class="num">12</div></div><div class="card">Görevler<div class="num">86</div></div><div class="card">Ekip<div class="num">8</div></div><div class="card">İlerleme<div class="num">%74</div></div></div><div class="card"><b>Proje ilerlemesi</b><div class="chart"><i class="bar"></i><i class="bar"></i><i class="bar"></i><i class="bar"></i><i class="bar"></i><i class="bar"></i></div></div></div></div></body></html>';

function App() {
  const [activeNav, setActiveNav] = useState("Çalışma Alanı");
  const [workTab, setWorkTab] = useState<WorkTab>("Sohbet");
  const [outputTab, setOutputTab] = useState<OutputTab>("Önizleme");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [authUser, setAuthUser] = useState<{ id: string; email?: string } | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [projectIds, setProjectIds] = useState<Record<string, string>>({});
  const [subscription, setSubscription] = useState<{plan_code:string;status:string}|null>(null);
  const [wallet, setWallet] = useState<{balance:number;reserved:number}|null>(null);
  const [projects, setProjects] = useState<string[]>([]);
  const [activeProject, setActiveProject] = useState("");
  const [projectInput, setProjectInput] = useState("");
  const [showProjectInput, setShowProjectInput] = useState(false);
  const [openProjectMenu, setOpenProjectMenu] = useState<string | null>(null);
  const [projectSettingsFor, setProjectSettingsFor] = useState<string | null>(null);
  const [pinnedProjects, setPinnedProjects] = useState<string[]>([]);
  const [archivedProjects, setArchivedProjects] = useState<string[]>([]);
  const [libraryOpen, setLibraryOpen] = useState(true);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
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
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalLines, setTerminalLines] = useState<string[]>(["CHAYTON Terminal", "Güvenlik nedeniyle uzak terminal backend bağlantısı kurulana kadar devre dışıdır."]);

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
  const sendMessage = async () => {
    const value = draft.trim();
    if (!value) return;
    const now = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    if (!supabase || !authUser || !activeProject || !projectIds[activeProject]) { addNotice("Önce bir proje oluşturun veya seçin."); return; }
    const { data, error } = await supabase.from("project_messages").insert({ project_id: projectIds[activeProject], user_id: authUser.id, role: "user", content: value }).select("id,created_at").single();
    if (error) { addNotice("Mesaj kaydedilemedi: " + error.message); return; }
    setMessages((old) => [...old, { id: data.id, role: "user", text: value, time: new Date(data.created_at).toLocaleTimeString("tr-TR", {hour:"2-digit",minute:"2-digit"}) }]);
    setDraft("");
    addNotice("Mesaj güvenli şekilde proje geçmişine kaydedildi. Asistan yanıt motoru henüz bağlı değil.");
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
      const path = `${authUser.id}/library/${Date.now()}-${crypto.randomUUID()}-${safeName}`;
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

  if (authLoading) return <div className="auth-screen"><div className="auth-card"><div className="brand-symbol"><Bird size={34}/></div><h1>CHAYTON</h1><p>Güvenli çalışma alanınız hazırlanıyor…</p></div></div>;
  if (!authUser) return <div className="auth-screen"><form className="auth-card" onSubmit={submitAuth}><div className="auth-brand"><Bird size={34}/><div><strong>CHAYTON</strong><small>See Further. Build Faster.</small></div></div><h1>{authMode === "login" ? "Hesabınıza giriş yapın" : "Hesabınızı oluşturun"}</h1><p>Projelerinize güvenli erişim için devam edin.</p>{!supabaseConfigured && <div className="auth-error">Supabase bağlantı ayarları eksik. Vercel ortam değişkenlerini ekleyin.</div>}<label>E-posta<input type="email" value={authEmail} onChange={(e)=>setAuthEmail(e.target.value)} required autoComplete="email"/></label><label>Şifre<input type="password" value={authPassword} onChange={(e)=>setAuthPassword(e.target.value)} required minLength={8} autoComplete={authMode === "login" ? "current-password" : "new-password"}/></label>{authError && <div className="auth-error" role="alert">{authError}</div>}<button className="auth-submit" disabled={authBusy || !supabaseConfigured}>{authBusy ? "İşleniyor…" : authMode === "login" ? "Giriş yap" : "Kayıt ol"}</button><button type="button" className="auth-switch" onClick={()=>{setAuthMode(authMode === "login" ? "signup" : "login");setAuthError("");}}>{authMode === "login" ? "Hesabınız yok mu? Kayıt olun" : "Zaten hesabınız var mı? Giriş yapın"}</button></form></div>;

  return (
    <main className={"workspace " + (!previewOpen ? "preview-collapsed " : "")}>
      <aside className={"sidebar " + (mobileNavOpen ? "sidebar-open" : "")}>
        <div className="brand">
          <div className="brand-symbol"><Bird size={34} strokeWidth={2.1} /></div>
          <div className="brand-name"><strong>CHAYTON</strong><span>See Further. Build Faster.</span></div>
          <button className="mobile-close icon-btn" onClick={() => setMobileNavOpen(false)} aria-label="Menüyü kapat"><X size={18}/></button>
        </div>
        <nav className="primary-nav">
          <button className="nav-link nav-new-chat" onClick={() => { setActiveNav("Çalışma Alanı"); setWorkTab("Sohbet"); setDraft(""); setMobileNavOpen(false); }}><Plus/>Yeni sohbet</button>
          <button className="nav-link" onClick={() => setLibraryOpen(!libraryOpen)}><Library/><span>Kütüphane</span>{libraryOpen ? <ChevronDown className="nav-chevron"/> : <ChevronRight className="nav-chevron"/>}</button>
          {libraryOpen && <div className="sub-nav"><button onClick={() => setActiveNav("Kitaplık")}>Kitaplık</button><button onClick={() => setActiveNav("Dosyalar")}>Dosyalarım</button><button onClick={() => setActiveNav("Şablonlar")}>Şablonlar</button></div>}
          <button className={"nav-link " + (activeNav === "Eklentiler" ? "active" : "")} onClick={() => setActiveNav("Eklentiler")}><Puzzle/>Eklentiler</button>
          {activeNav === "Eklentiler" && <div className="sub-nav"><button onClick={() => setActiveNav("Sektörel Eklentiler")}>Sektörel eklentiler</button></div>}
          <button className={"nav-link " + (activeNav === "Daha fazla" ? "active" : "")} onClick={() => setToolsOpen(!toolsOpen)}><MoreHorizontal/>Daha fazla{toolsOpen ? <ChevronDown className="nav-chevron"/> : <ChevronRight className="nav-chevron"/>}</button>
          {toolsOpen && <div className="sub-nav"><button onClick={() => setActiveNav("Yetenekler")}>Yetenekler</button><button onClick={() => setActiveNav("Görsel araçları")}>Görsel araçları</button><button onClick={() => setActiveNav("Geliştirici araçları")}>Geliştirici araçları</button></div>}
        </nav>
        <div className="project-section">
          <div className="project-section-heading"><span>YAKIN ZAMANLILAR</span></div>
          {showProjectInput && <div className="project-create-row"><input autoFocus value={projectInput} onChange={(e) => setProjectInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addProject(); if (e.key === "Escape") setShowProjectInput(false); }} placeholder="Proje adı..."/><button onClick={addProject} aria-label="Projeyi oluştur"><Check size={15}/></button></div>}
          <div className="project-list">{projects.filter((project) => !archivedProjects.includes(project)).sort((a, b) => Number(pinnedProjects.includes(b)) - Number(pinnedProjects.includes(a))).map((project) => <div key={project} className={"project-row " + (activeProject === project ? "selected" : "")}>
            <button className={"project-item " + (activeProject === project ? "selected" : "")} onClick={() => { setActiveProject(project); setActiveNav("Çalışma Alanı"); setPreviewOpen(true); setMobileOutputOpen(false); setOpenProjectMenu(null); }}><Folder size={16}/><span>{project}</span>{pinnedProjects.includes(project) && <span className="project-pin-mark" title="Sabitlendi">◆</span>}</button>
            <button className="project-more-btn" aria-label={project + " proje ayarları"} title="Proje ayarları" onClick={(event) => { event.stopPropagation(); setProjectSettingsFor(project); setOpenProjectMenu(null); }}><MoreHorizontal size={18}/></button>
            {projectSettingsFor === project && <div className="project-settings-card" role="dialog" aria-label={project + " proje ayarları"} onClick={(event) => event.stopPropagation()}>
              <header><div><span>PROJE AYARLARI</span><h2>{project}</h2></div><button className="icon-btn" onClick={() => setProjectSettingsFor(null)} aria-label="Kapat"><X size={16}/></button></header>
              <div className="project-settings-actions">
                <button onClick={() => { setProjectSettingsFor(null); togglePinProject(project); }}>{pinnedProjects.includes(project) ? "Sabitlemeyi kaldır" : "Projeyi sabitle"}</button>
                <button onClick={() => { setProjectSettingsFor(null); renameProject(project); }}>Yeniden adlandır</button>
                <button onClick={() => { setProjectSettingsFor(null); copyProjectLink(project); }}>Bağlantıyı kopyala</button>
                <button onClick={() => { setProjectSettingsFor(null); shareProject(project); }}>Paylaşım ayarları</button>
                <button onClick={() => { setProjectSettingsFor(null); archiveProject(project); }}>Arşive gönder</button>
                <button className="danger" onClick={() => { setProjectSettingsFor(null); deleteProject(project); }}>Projeyi sil</button>
              </div>
            </div>}
          </div>)}</div>
          {archivedProjects.length > 0 && <div className="archived-projects">
            <span>ARŞİVLENENLER</span>
            {archivedProjects.map((project) => <div key={project} className="project-row archived-row">
              <button className="project-item" onClick={() => { setActiveProject(project); setActiveNav("Çalışma Alanı"); setOpenProjectMenu(null); }}><Folder size={16}/><span>{project}</span></button>
              <button className="project-more-btn" aria-label={project + " proje ayarları"} title="Proje ayarları" onClick={() => setProjectSettingsFor(project)}><MoreHorizontal size={18}/></button>
              {projectSettingsFor === project && <div className="project-settings-card" role="dialog" aria-label={project + " proje ayarları"} onClick={(event) => event.stopPropagation()}>
              <header><div><span>PROJE AYARLARI</span><h2>{project}</h2></div><button className="icon-btn" onClick={() => setProjectSettingsFor(null)} aria-label="Kapat"><X size={16}/></button></header>
              <div className="project-settings-actions">
                <button onClick={() => { setProjectSettingsFor(null); togglePinProject(project); }}>{pinnedProjects.includes(project) ? "Sabitlemeyi kaldır" : "Projeyi sabitle"}</button>
                <button onClick={() => { setProjectSettingsFor(null); renameProject(project); }}>Yeniden adlandır</button>
                <button onClick={() => { setProjectSettingsFor(null); copyProjectLink(project); }}>Bağlantıyı kopyala</button>
                <button onClick={() => { setProjectSettingsFor(null); shareProject(project); }}>Paylaşım ayarları</button>
                <button onClick={() => { setProjectSettingsFor(null); archiveProject(project); }}>Arşive gönder</button>
                <button className="danger" onClick={() => { setProjectSettingsFor(null); deleteProject(project); }}>Projeyi sil</button>
              </div>
            </div>}
            </div>)}
          </div>}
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
              <button role="menuitem" className="danger" onClick={() => { setProfileMenuOpen(false); void signOut(); }}><X size={17}/>Oturumu kapat</button>
            </div>}
          </div>
        </div>
      </aside>

      {mobileNavOpen && <button className="mobile-scrim" onClick={() => setMobileNavOpen(false)} aria-label="Menüyü kapat"/>}

      <section className="conversation-panel">
        {activeNav === "Kitaplık" ? <div className="settings-view library-view">
          <div className="settings-heading"><span className="settings-eyebrow">CHAYTON LIBRARY</span><h1>Kitaplık</h1><p>Ürettiğiniz görselleri, ZIP arşivlerini ve dışa aktardığınız çalışmaları güvenle saklayın.</p></div>
          <div className="library-storage-card"><div className="library-storage-top"><div><span>DEPOLAMA KULLANIMI</span><strong>{(libraryUsedBytes / (1024 ** 3)).toFixed(2)} GB <small>/ {libraryQuotaGb} GB</small></strong></div><span className="library-plan-label">{subscription?.plan_code?.toUpperCase() ?? "FREE"} PAKET</span></div><div className="library-storage-track"><span style={{width:`${Math.min(100, libraryUsedBytes / libraryQuotaBytes * 100)}%`}}/></div><small>{Math.max(0, (libraryQuotaBytes-libraryUsedBytes)/(1024**3)).toFixed(2)} GB kullanılabilir alan</small></div>
          <div className="library-toolbar"><div><strong>Dosyalarım</strong><span>Görseller ve ZIP arşivleri</span></div><button className="outline-btn" onClick={() => libraryInput.current?.click()}><Plus size={16}/> Dosya ekle</button><input ref={libraryInput} type="file" accept="image/*,.zip,application/zip" multiple hidden onChange={(e) => { void uploadLibraryFiles(e.target.files); e.currentTarget.value=""; }}/></div>
          {libraryLoading ? <div className="empty-state">Kitaplık yükleniyor…</div> : libraryFiles.length ? <div className="library-file-list">{libraryFiles.map((file) => <div className="library-file-row" key={file.path}><div className="library-file-icon">{/\.zip$/i.test(file.name) ? <Folder size={20}/> : <FileText size={20}/>}</div><div className="library-file-info"><strong>{file.name}</strong><small>{(file.size/(1024*1024)).toFixed(2)} MB · {/\.zip$/i.test(file.name) ? "ZIP arşivi" : "Görsel"}</small></div><button className="icon-btn" onClick={() => void downloadLibraryFile(file)} title="İndir"><Download size={17}/></button><button className="icon-btn" onClick={() => void deleteLibraryFile(file)} title="Sil"><X size={17}/></button></div>)}</div> : <div className="empty-state library-empty"><Library size={32}/><strong>Kitaplığınız henüz boş</strong><p>Ürettiğiniz görselleri ve ZIP dosyalarınızı burada saklayabilirsiniz.</p><button className="outline-btn" onClick={() => libraryInput.current?.click()}><Plus size={15}/> İlk dosyayı ekle</button></div>}
        </div> : activeNav === "Yetenekler" ? <div className="settings-view skills-view">
          <div className="settings-heading"><span className="settings-eyebrow">CHAYTON SKILLS HUB</span><h1>Yetenekler</h1><p>CHAYTON’un görevlerde kullanabileceği Skill dosyalarını yönetin. Her Skill, yönergelerini içeren bir Markdown dosyasıdır.</p></div>
          <div className="skills-toolbar"><div><strong>Skill dosyalarım</strong><span>.md formatı · Özel kullanıcı alanınız</span></div><button className="outline-btn" onClick={() => skillInput.current?.click()}><Plus size={16}/> Skill dosyası ekle</button><input ref={skillInput} type="file" accept=".md,text/markdown" multiple hidden onChange={(e) => { void uploadSkillFiles(e.target.files); e.currentTarget.value=""; }}/></div>
          <div className="skills-guidance"><strong>Skill dosyası nasıl hazırlanır?</strong><p>Her dosyada Skill’in adı, açıklaması, kullanım yönergeleri ve gerekiyorsa örnekler bulunmalıdır. Önerilen dosya adı: <code>SKILL.md</code>.</p></div>
          {skillsLoading ? <div className="empty-state">Yetenek dosyaları yükleniyor…</div> : skillFiles.length ? <div className="skills-list">{skillFiles.map((file) => <div className="skill-file-row" key={file.name}><div className="skill-file-icon"><FileText size={19}/></div><div className="skill-file-info"><strong>{file.name}</strong><small>{file.metadata?.size ? Math.max(1, Math.round(file.metadata.size / 1024)) + " KB" : "Markdown Skill dosyası"}</small></div><button className="icon-btn" onClick={() => void openSkillFile(file.name)} title="Dosyayı aç"><Download size={17}/></button><button className="icon-btn" onClick={() => void deleteSkillFile(file.name)} title="Dosyayı sil"><X size={17}/></button></div>)}</div> : <div className="empty-state skills-empty"><FileText size={30}/><strong>Henüz Skill dosyanız yok</strong><p>İlk .md dosyanızı ekleyerek kişisel yetenek kütüphanenizi oluşturmaya başlayın.</p><button className="outline-btn" onClick={() => skillInput.current?.click()}><Plus size={15}/> Skill dosyası ekle</button></div>}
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
                  <div className="pia-heading"><strong>CHAYTON</strong><time>{message.time}</time></div>
                  <div className="pia-bubble">
                    <p>{message.text}</p>
                    <div className="work-status-card">
                      <div className="status-row"><Check className="complete-icon"/>Arayüz bileşenleri yerleştirildi</div>
                      <div className="status-row"><Check className="complete-icon"/>Üç panelli yerleşim hazırlandı</div>
                      <div className="status-row"><span className="pending-ring"/>Asistan ve backend bağlantısı bekleniyor</div>
                    </div>
                  </div>
                  <div className="activity-card"><span className="activity-icon"><Code2/></span><span><strong>Workspace arayüzü hazır</strong><small>Asistan, görev ve proje servisleri henüz bağlanmadı.</small></span></div>
                </div>
              </div>
            ))}
          </div>
          <div className="composer-wrap">
            <div className="composer">
              <button className="attach-btn" onClick={() => fileInput.current?.click()} aria-label="Dosya ekle"><Plus size={22}/></button>
              <input ref={fileInput} type="file" multiple hidden onChange={(e) => {handleFiles(e.target.files); e.currentTarget.value="";}}/>
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={1} placeholder="CHAYTON’a mesaj yazın..." onKeyDown={(e) => {if(e.key==="Enter" && !e.shiftKey && !e.nativeEvent.isComposing){e.preventDefault();sendMessage();}}}/>
              <button className="voice-btn" onClick={() => addNotice("Sesli giriş servisi henüz bağlı değil.")} aria-label="Sesli giriş"><Mic size={20}/></button>
              <button className="send-btn" onClick={sendMessage} disabled={!draft.trim()} aria-label="Mesajı gönder"><Send size={20}/></button>
            </div>
            <div className="composer-hint">Enter ile gönder · Shift + Enter ile yeni satır</div>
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

      {!previewOpen && <button className="reopen-preview" onClick={() => setPreviewOpen(true)} aria-label="Önizleme panelini aç" title="Önizleme panelini aç"><PanelRightClose size={19}/></button>}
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
