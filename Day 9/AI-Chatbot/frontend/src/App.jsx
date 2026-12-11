import { useState } from "react";
import ChatWindow from "./components/ChatWindow";
import LoginPage from "./components/LoginPage";
import Sidebar from "./components/Sidebar";
import { AuthProvider } from "./context/AuthContext.jsx";
import { useAuth } from "./context/useAuth";
import { ChatProvider } from "./context/ChatContext.jsx";

function ChatApp() {
  const { user, isLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm text-[#6e6e80]">
        Loading your account…
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return (
    <ChatProvider>
      <div className="flex h-[100dvh] w-full overflow-hidden bg-white text-[#202123]">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <ChatWindow onOpenSidebar={() => setSidebarOpen(true)} />
      </div>
    </ChatProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ChatApp />
    </AuthProvider>
  );
}
