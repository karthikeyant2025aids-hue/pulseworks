import { Bot, User } from "lucide-react";

export default function ChatMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <article className={`flex gap-4 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#10a37f] text-white">
          <Bot size={18} />
        </div>
      )}
      <div className={`max-w-[85%] break-words whitespace-pre-wrap text-[15px] leading-7 sm:max-w-[80%] ${
        isUser
          ? "rounded-3xl bg-[#f4f4f4] px-5 py-3 text-[#202123]"
          : "min-w-0 flex-1 py-1 text-[#202123]"
      }`}>
        {message.content}
      </div>
      {isUser && (
        <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e8e8e8] text-[#555]">
          <User size={16} />
        </div>
      )}
    </article>
  );
}
