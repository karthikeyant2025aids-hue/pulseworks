import { useState } from "react";
import { ArrowUp } from "lucide-react";
import { useChat } from "../context/useChat";

export default function ChatInput() {
  const [input, setInput] = useState("");
  const { chat, loading } = useChat();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!input.trim() || loading) return;

    const text = input;
    setInput("");
    await chat(text);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 rounded-[26px] border border-[#d9d9e3] bg-white px-3 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.06)] focus-within:border-[#b8b8c5]"
    >
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            handleSubmit(event);
          }
        }}
        placeholder="Message AI Assistant"
        aria-label="Message AI Assistant"
        maxLength={4000}
        rows={1}
        disabled={loading}
        className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2.5 text-[15px] leading-5 outline-none placeholder:text-[#8e8ea0]"
      />
      <button
        type="submit"
        aria-label="Send message"
        disabled={!input.trim() || loading}
        className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#202123] text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-[#d9d9e3] disabled:text-white"
      >
        <ArrowUp size={19} strokeWidth={2.2} />
      </button>
    </form>
  );
}
