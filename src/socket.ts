import { io } from "socket.io-client";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

// Socket.IO runs on the API host root (not under /api).
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || new URL(apiUrl).origin;

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ["websocket"],
  // Read the token on every (re)connect so a refreshed token is used.
  auth: (cb) => cb({ token: localStorage.getItem("token") ?? "" }),
});
