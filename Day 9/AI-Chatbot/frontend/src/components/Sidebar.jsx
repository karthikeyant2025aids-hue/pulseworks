import { Bot, LogOut, MessageSquare, Plus, Trash2, X } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { useChat } from "../context/useChat";

export default function Sidebar({ open, onClose }) {
  const { user, signOut } = useAuth();
  const { chats, activeChatId, newChat, openChat, removeChat } = useChat();

  const startNewChat = () => {
    newChat();
    onClose();
  };

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/20 md:hidden"
        />
      )}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[260px] shrink-0 flex-col border-r border-[#e5e5e5] bg-[#f9f9f9] p-3 transition-transform md:static md:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="mb-4 flex h-10 items-center justify-between px-2">
          <div className="flex items-center gap-2 text-[15px] font-semibold">
            <Bot size={22} />
            AI Chat
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 text-[#6e6e80] hover:bg-[#ececec] md:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <button
          type="button"
          onClick={startNewChat}
          className="flex h-11 items-center gap-3 rounded-xl border border-[#e5e5e5] bg-white px-3 text-sm font-medium transition hover:bg-[#f1f1f1]"
        >
          <Plus size={18} />
          New chat
        </button>

        <div className="mb-2 mt-7 px-2 text-xs font-medium text-[#8e8ea0]">Recent</div>
        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto" aria-label="Chat history">
          {chats.map((chat) => (
            <div
              key={chat.id}
              className={`group flex items-center rounded-lg px-2 ${
                activeChatId === chat.id ? "bg-[#ececec]" : "hover:bg-[#ececec]"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  openChat(chat.id);
                  onClose();
                }}
                className="flex min-w-0 flex-1 items-center gap-2 py-2.5 text-left text-[13px]"
                title={chat.title}
              >
                <MessageSquare size={15} className="shrink-0 text-[#6e6e80]" />
                <span className="truncate">{chat.title}</span>
              </button>
              <button
                type="button"
                aria-label={`Delete ${chat.title}`}
                title="Delete chat"
                onClick={() => removeChat(chat.id)}
                className="rounded p-1.5 text-[#8e8ea0] opacity-0 transition hover:text-red-600 group-hover:opacity-100 focus:opacity-100"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {chats.length === 0 && (
            <p className="px-2 py-2 text-xs leading-5 text-[#8e8ea0]">
              Your saved conversations will appear here.
            </p>
          )}
        </nav>

        <div className="mt-3 border-t border-[#e5e5e5] pt-3">
          <div className="flex min-w-0 items-center gap-3 px-2 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#10a37f] text-xs font-semibold text-white">
              {user.email.slice(0, 1).toUpperCase()}
            </div>
            <span className="min-w-0 flex-1 truncate text-xs text-[#444]">{user.email}</span>
            <button
              type="button"
              onClick={signOut}
              aria-label="Log out"
              title="Log out"
              className="rounded-lg p-2 text-[#6e6e80] hover:bg-[#ececec] hover:text-[#202123]"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
