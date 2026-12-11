import { useContext } from "react";
import ChatContext from "./ChatContextValue";

export function useChat() {
  return useContext(ChatContext);
}
