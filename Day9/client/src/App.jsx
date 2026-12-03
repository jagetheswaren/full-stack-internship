import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bot,
  Check,
  ChevronDown,
  Menu,
  MessageSquare,
  Moon,
  MoreHorizontal,
  Plus,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { useChat } from "./context/ChatContext.jsx";
import { Button } from "./components/ui/Button.jsx";
import { Textarea } from "./components/ui/Textarea.jsx";

const suggestions = [
  { title: "Plan a weekend escape", prompt: "Help me plan a relaxing weekend escape with a mix of nature and good food." },
  { title: "Explain a tricky concept", prompt: "Explain quantum computing in simple terms, with a helpful analogy." },
  { title: "Make something delicious", prompt: "Suggest a quick, delicious dinner recipe using pantry staples." },
];

function errorMessage(error) {
  return error.response?.data?.message || "Could not reach the AI right now. Check your connection and try again.";
}

function Sidebar() {
  const { sessions, activeSessionId, openSession, newChat, deleteSession, sidebarOpen, setSidebarOpen } = useChat();

  return (
    <>
      {sidebarOpen && <button className="fixed inset-0 z-30 bg-black/55 md:hidden" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col border-r border-line bg-surface px-3 py-3 transition-transform md:static md:z-auto md:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-1 pb-5">
          <a href="/" className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-foreground">
            <span className="grid size-7 place-items-center rounded-lg bg-accent text-white"><Sparkles size={15} /></span>
            orbit
          </a>
          <Button variant="ghost" className="size-9 md:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><X size={17} /></Button>
          <Button variant="ghost" className="hidden size-9 md:inline-flex" onClick={newChat} aria-label="Start a new chat"><Plus size={18} /></Button>
        </div>

        <Button variant="secondary" className="h-10 w-full justify-start rounded-lg px-3 text-xs" onClick={newChat}>
          <Plus size={15} /> New chat <span className="ml-auto text-[10px] text-muted">⌘ K</span>
        </Button>

        <div className="mt-7 flex items-center justify-between px-2">
          <span className="text-[10px] font-semibold uppercase tracking-[.13em] text-muted">Recent</span>
          <MoreHorizontal size={15} className="text-muted" />
        </div>
        <nav className="mt-2 flex-1 space-y-1 overflow-y-auto" aria-label="Recent conversations">
          {sessions.length === 0 ? (
            <p className="px-2 py-3 text-xs leading-5 text-muted">Your recent chats will show up here.</p>
          ) : sessions.map((session) => (
            <div key={session.id} className={`group flex items-center rounded-lg ${activeSessionId === session.id ? "bg-canvas" : "hover:bg-canvas/70"}`}>
              <button
                className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2.5 text-left text-xs text-foreground"
                onClick={() => openSession(session.id)}
              >
                <MessageSquare size={14} className="shrink-0 text-muted" />
                <span className="truncate">{session.title}</span>
              </button>
              <Button
                variant="ghost"
                className="mr-1 size-7 opacity-100 md:opacity-0 md:group-hover:opacity-100"
                aria-label={`Delete ${session.title}`}
                onClick={() => deleteSession(session.id)}
              >
                <Trash2 size={13} />
              </Button>
            </div>
          ))}
        </nav>

        <div className="border-t border-line pt-3">
          <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
            <div className="grid size-8 place-items-center rounded-full bg-[#4b3b70] text-[11px] font-semibold text-white">Y</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-foreground">Your workspace</p>
              <p className="mt-0.5 text-[10px] text-muted">Personal plan</p>
            </div>
            <ChevronDown size={14} className="text-muted" />
          </div>
        </div>
      </aside>
    </>
  );
}

function Message({ message }) {
  const user = message.role === "user";
  return (
    <article className={`flex gap-4 py-5 ${user ? "justify-end" : "justify-start"}`}>
      {!user && <div className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-accent text-white"><Sparkles size={15} /></div>}
      <div className={`max-w-[min(100%,680px)] ${user ? "rounded-3xl bg-surface px-5 py-3.5" : "pt-1"}`}>
        <p className={`whitespace-pre-wrap text-[14px] leading-7 ${user ? "text-foreground" : "text-foreground/90"}`}>{message.content}</p>
      </div>
      {user && <div className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-[#4b3b70] text-[10px] font-semibold text-white">Y</div>}
    </article>
  );
}

function Composer({ onSend, busy }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  function submit(event) {
    event.preventDefault();
    const message = value.trim();
    if (!message || busy) return;
    onSend(message);
    setValue("");
  }

  function onKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [value]);

  return (
    <form onSubmit={submit} className="rounded-[24px] border border-line bg-surface p-3 shadow-[0_8px_32px_rgb(0_0_0/.12)] focus-within:border-muted/50">
      <Textarea
        ref={textareaRef}
        rows={1}
        maxLength={4000}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Message Orbit..."
        aria-label="Write a message"
        className="max-h-[180px] min-h-9 px-2 py-2.5 leading-5"
      />
      <div className="mt-1 flex items-center justify-between">
        <span className="pl-2 text-[10px] text-muted">Shift + Enter for a new line</span>
        <Button type="submit" className="size-9 rounded-xl" disabled={!value.trim() || busy} aria-label="Send message">
          {busy ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <ArrowUp size={18} />}
        </Button>
      </div>
    </form>
  );
}

export default function App() {
  const {
    activeSession,
    activeSessionId,
    newChat,
    saveMessages,
    theme,
    toggleTheme,
    setSidebarOpen,
  } = useChat();
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [serviceStatus, setServiceStatus] = useState("checking");
  const endRef = useRef(null);

  useEffect(() => {
    setMessages(activeSession?.messages || []);
    setError("");
  }, [activeSessionId, activeSession]);

  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.VITE_API_URL || "/api"}/health`)
      .then((response) => {
        if (!response.ok) throw new Error("Health check failed");
        return response.json();
      })
      .then((data) => {
        if (active) setServiceStatus(data.geminiConfigured ? "ready" : "needs-key");
      })
      .catch(() => {
        if (active) setServiceStatus("offline");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  async function sendMessage(content) {
    const userMessage = { role: "user", content };
    const pending = [...messages, userMessage];
    setMessages(pending);
    saveMessages(pending);
    setBusy(true);
    setError("");

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "/api"}/ai/chat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: content,
          history: messages.slice(-20).map(({ role, content: text }) => ({ role, content: text })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw Object.assign(new Error(data.message), { response: { data } });
      const complete = [...pending, { role: "assistant", content: data.reply }];
      setMessages(complete);
      saveMessages(complete);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function copyMessage(content, index) {
    await navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    window.setTimeout(() => setCopiedIndex(null), 1400);
  }

  const dark = theme === "dark";
  const statusLabel = {
    checking: "Connecting...",
    ready: "Gemini ready",
    "needs-key": "Gemini key needed",
    offline: "API offline",
  }[serviceStatus];
  return (
    <main className={`${dark ? "theme-dark" : "theme-light"} flex min-h-screen bg-canvas text-foreground transition-colors`}>
      <Sidebar />
      <section className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line/60 bg-canvas/90 px-4 backdrop-blur-md md:px-7">
          <div className="flex items-center gap-2">
            <Button variant="ghost" className="size-9 md:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={19} /></Button>
            <button onClick={newChat} className="flex items-center gap-2 text-sm font-semibold text-foreground">
              Orbit <span className="rounded-md border border-line px-1.5 py-0.5 text-[9px] font-medium text-muted">Gemini</span>
            </button>
          </div>
          <div className="flex items-center gap-1">
            <span className="mr-2 hidden items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[10px] text-muted sm:inline-flex">
              <span className={`size-1.5 rounded-full ${serviceStatus === "ready" ? "bg-emerald-400" : serviceStatus === "offline" ? "bg-red-400" : "bg-amber-400"}`} />
              {statusLabel}
            </span>
            <Button variant="ghost" className="size-9" onClick={toggleTheme} aria-label={`Switch to ${dark ? "light" : "dark"} mode`}>
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </Button>
            <div className="ml-1 grid size-8 place-items-center rounded-full bg-[#4b3b70] text-[10px] font-semibold text-white">Y</div>
          </div>
        </header>

        <div className="flex flex-1 flex-col">
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-5 pb-12 pt-16">
              <div className="mb-6 grid size-14 place-items-center rounded-[18px] bg-accent/15 text-accent"><Sparkles size={25} /></div>
              <p className="mb-2 text-center text-[11px] font-medium uppercase tracking-[.2em] text-muted">Your AI, in orbit</p>
              <h1 className="mb-3 text-center font-sans text-3xl font-semibold tracking-[-.045em] text-foreground sm:text-[38px]">What’s on your mind?</h1>
              <p className="mb-9 max-w-md text-center text-sm leading-6 text-muted">A thought, a question, a half-formed idea. Start anywhere — we’ll figure it out together.</p>
              <div className="grid w-full max-w-[740px] gap-3 sm:grid-cols-3">
                {suggestions.map((suggestion, index) => {
                  const Icon = [ArrowDown, Bot, Sparkles][index];
                  return (
                    <button
                      key={suggestion.title}
                      onClick={() => sendMessage(suggestion.prompt)}
                      className="group rounded-2xl border border-line bg-surface/55 p-4 text-left transition hover:-translate-y-0.5 hover:border-accent/40 hover:bg-surface"
                    >
                      <Icon size={16} className="mb-5 text-accent" />
                      <span className="block text-xs font-medium text-foreground">{suggestion.title}</span>
                      <span className="mt-1 block text-[10px] leading-4 text-muted">Tap to get started <ArrowUp size={11} className="ml-1 inline -rotate-45 opacity-0 transition group-hover:opacity-100" /></span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-[800px] flex-1 px-4 pb-8 pt-5 sm:px-7">
              {messages.map((message, index) => (
                <div key={`${index}-${message.role}`}>
                  <Message message={message} />
                  {message.role === "assistant" && (
                    <div className="ml-12 -mt-2 flex gap-1 pb-2">
                      <Button variant="ghost" className="h-7 rounded-lg px-2 text-[10px]" onClick={() => copyMessage(message.content, index)}>
                        {copiedIndex === index ? <Check size={12} /> : <MessageSquare size={12} />}
                        {copiedIndex === index ? "Copied" : "Copy"}
                      </Button>
                    </div>
                  )}
                </div>
              ))}
              {busy && (
                <div className="flex items-center gap-3 py-5">
                  <div className="grid size-8 place-items-center rounded-full bg-accent text-white"><Sparkles size={15} /></div>
                  <div className="flex gap-1.5" aria-label="Gemini is thinking">
                    <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:-.3s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:-.15s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-muted" />
                  </div>
                  <span className="text-xs text-muted">Thinking...</span>
                </div>
              )}
              {error && <div className="ml-12 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400" role="alert">{error}</div>}
              <div ref={endRef} />
            </div>
          )}

          <div className="sticky bottom-0 bg-gradient-to-t from-canvas via-canvas to-transparent px-4 pb-3 pt-5 sm:px-7">
            <div className="mx-auto max-w-[800px]">
              <Composer onSend={sendMessage} busy={busy} />
              <p className="mt-2.5 text-center text-[10px] text-muted">Orbit can make mistakes. Check important information.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
