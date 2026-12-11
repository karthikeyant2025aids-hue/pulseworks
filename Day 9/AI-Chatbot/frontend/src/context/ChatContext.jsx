import { useCallback, useEffect, useRef, useState } from "react";
import ChatContext from "./ChatContextValue";
import { useAuth } from "./useAuth";
import {
  createChat as createChatRequest,
  deleteChat as deleteChatRequest,
  getChat,
  getChats,
  sendMessage,
} from "../services/chatService";

export function ChatProvider({ children }) {
  const { token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const activeChatIdRef = useRef(null);

  const setActiveChat = (id) => {
    activeChatIdRef.current = id;
    setActiveChatId(id);
  };

  useEffect(() => {
    if (!token) return undefined;

    let active = true;
    getChats(token)
      .then((items) => {
        if (active) setChats(items);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Unable to load chat history.");
      });

    return () => {
      active = false;
    };
  }, [token]);

  const newChat = () => {
    setActiveChat(null);
    setMessages([]);
    setError("");
  };

  const openChat = useCallback(async (id) => {
    setActiveChat(id);
    setMessages([]);
    setError("");

    try {
      const chat = await getChat(token, id);
      if (activeChatIdRef.current === id) setMessages(chat.messages);
    } catch (requestError) {
      if (activeChatIdRef.current === id) {
        setError(requestError.response?.data?.message || "Unable to open this conversation.");
      }
    }
  }, [token]);

  const removeChat = useCallback(async (id) => {
    try {
      await deleteChatRequest(token, id);
      setChats((previous) => previous.filter((chat) => chat.id !== id));
      if (activeChatIdRef.current === id) newChat();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete this conversation.");
    }
  }, [token]);

  const chat = async (text) => {
    const content = text.trim();
    if (!content || loading || !token) return;

    setError("");
    setLoading(true);
    let chatId = activeChatIdRef.current;

    try {
      if (!chatId) {
        const title = content.length > 48 ? `${content.slice(0, 48).trim()}…` : content;
        const created = await createChatRequest(token, title);
        chatId = created.id;
        setActiveChat(chatId);
        setChats((previous) => [created, ...previous]);
      }

      const userMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content,
      };
      setMessages((previous) => [...previous, userMessage]);

      const reply = await sendMessage(token, chatId, content);
      if (activeChatIdRef.current === chatId) {
        setMessages((previous) => [
          ...previous,
          { id: crypto.randomUUID(), role: "assistant", content: reply },
        ]);
      }

      const updatedChats = await getChats(token);
      setChats(updatedChats);
    } catch (requestError) {
      if (activeChatIdRef.current === chatId) {
        setError(
          requestError.response?.data?.message ||
          "Unable to connect to AI. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return <ChatContext.Provider value={{
      messages,
      chats,
      activeChatId,
      loading,
      error,
      chat,
      newChat,
      openChat,
      removeChat,
    }}>
      {children}
  </ChatContext.Provider>;
}
