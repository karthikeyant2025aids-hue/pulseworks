import { Bot, Menu, Plus } from "lucide-react";
import { useChat } from "../context/useChat";
import ChatInput from "./ChatInput";
import ChatMessage from "./ChatMessage";

const suggestions = [
  "Explain a complex topic simply",
  "Help me brainstorm some ideas",
  "Write or improve a piece of code",
];

export default function ChatWindow({ onOpenSidebar }) {
  const { messages, loading, error, chat, newChat } = useChat();

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-white">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#f0f0f0] px-3 sm:px-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open chat history"
            className="rounded-lg p-2 text-[#6e6e80] hover:bg-[#f4f4f4] md:hidden"
          >
            <Menu size={19} />
          </button>
          <button
            type="button"
            onClick={newChat}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium hover:bg-[#f4f4f4]"
          >
            AI Assistant
            <span className="rounded-md bg-[#f4f4f4] px-1.5 py-0.5 text-[11px] font-normal text-[#6e6e80]">
              Gemini
            </span>
          </button>
        </div>
        <button
          type="button"
          onClick={newChat}
          title="Start a new chat"
          className="rounded-lg p-2 text-[#6e6e80] hover:bg-[#f4f4f4] md:hidden"
        >
          <Plus size={19} />
        </button>
      </header>

      <section className="min-h-0 flex-1 overflow-y-auto px-4 py-8 sm:px-6">
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col">
          {messages.length === 0 ? (
            <div className="my-auto flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#e5e5e5] text-[#202123]">
                <Bot size={25} strokeWidth={1.7} />
              </div>
              <h1 className="mb-8 text-2xl font-semibold tracking-tight sm:text-[28px]">
                What can I help with?
              </h1>
              <div className="grid w-full max-w-2xl gap-2 sm:grid-cols-3">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => chat(suggestion)}
                    disabled={loading}
                    className="rounded-2xl border border-[#e5e5e5] px-4 py-3 text-left text-sm text-[#444] transition hover:bg-[#f7f7f8] disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-7 pb-6">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
            </div>
          )}

          {loading && (
            <div className="mb-5 flex items-center gap-2 text-sm text-[#6e6e80]" role="status">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#10a37f]" />
              Thinking…
            </div>
          )}
          {error && (
            <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>
      </section>

      <footer className="shrink-0 px-4 pb-4 pt-2 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <ChatInput />
          <p className="mt-2 text-center text-[11px] text-[#8e8ea0]">
            AI can make mistakes. Check important information.
          </p>
        </div>
      </footer>
    </main>
  );
}
