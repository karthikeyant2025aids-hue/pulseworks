import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function authHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

export async function getChats(token) {
  const response = await axios.get(`${API_URL}/api/chats`, {
    headers: authHeaders(token),
  });
  return response.data.chats;
}

export async function createChat(token, title) {
  const response = await axios.post(`${API_URL}/api/chats`, { title }, {
    headers: authHeaders(token),
  });
  return response.data.chat;
}

export async function getChat(token, chatId) {
  const response = await axios.get(`${API_URL}/api/chats/${chatId}`, {
    headers: authHeaders(token),
  });
  return response.data;
}

export async function deleteChat(token, chatId) {
  await axios.delete(`${API_URL}/api/chats/${chatId}`, {
    headers: authHeaders(token),
  });
}

export async function sendMessage(token, chatId, message) {
  const response = await axios.post(
    `${API_URL}/api/ai/chat`,
    { chatId, message },
    { headers: authHeaders(token) }
  );
  return response.data.reply;
}
