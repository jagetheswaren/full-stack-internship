import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";

const ChatContext = createContext(null);
const STORAGE_KEY = "orbit-chat-sessions";
const THEME_KEY = "orbit-chat-theme";

function readSessions() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function ChatProvider({ children }) {
  const [sessions, setSessions] = useState(readSessions);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const activeSessionIdRef = useRef(null);
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || "dark");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const activeSession = sessions.find((session) => session.id === activeSessionId) || null;

  const value = useMemo(() => ({
    sessions,
    activeSession,
    activeSessionId,
    theme,
    sidebarOpen,
    setSidebarOpen,
    toggleTheme: () => setTheme((current) => current === "dark" ? "light" : "dark"),
    newChat: () => {
      activeSessionIdRef.current = null;
      setActiveSessionId(null);
      setSidebarOpen(false);
    },
    openSession: (id) => {
      activeSessionIdRef.current = id;
      setActiveSessionId(id);
      setSidebarOpen(false);
    },
    saveMessages: (messages) => {
      const currentSessionId = activeSessionIdRef.current;
      if (currentSessionId) {
        setSessions((current) => current.map((session) => session.id === currentSessionId
            ? { ...session, messages, updatedAt: Date.now() }
            : session));
        return;
      }

      const firstUserMessage = messages.find((message) => message.role === "user")?.content || "New chat";
      const session = {
        id: crypto.randomUUID(),
        title: firstUserMessage.slice(0, 38),
        messages,
        updatedAt: Date.now(),
      };
      activeSessionIdRef.current = session.id;
      setActiveSessionId(session.id);
      setSessions((current) => [session, ...current]);
    },
    deleteSession: (id) => {
      setSessions((current) => current.filter((session) => session.id !== id));
      if (activeSessionIdRef.current === id) {
        activeSessionIdRef.current = null;
        setActiveSessionId(null);
      }
    },
  }), [sessions, activeSession, activeSessionId, theme, sidebarOpen]);

  return (
    <ChatContext.Provider value={value}>
      <div className={theme === "dark" ? "dark min-h-screen" : "min-h-screen"}>
        {children}
      </div>
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat must be used within ChatProvider");
  return context;
}
