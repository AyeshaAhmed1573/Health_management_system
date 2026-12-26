// src/lib/socket.js
import { io } from "socket.io-client";
import { API_BASE, getStoredToken } from "./session";
var SOCKET_URL = API_BASE.replace(/\/api\/?$/, "") || window.location.origin;
var socket = null;
var socketToken = null;
function getSocket() {
  const token = getStoredToken();
  if (!token) return null;
  if (socket && socketToken !== token) {
    socket.disconnect();
    socket = null;
  }
  if (!socket) {
    socketToken = token;
    socket = io(SOCKET_URL, {
      // Function form: evaluated on every (re)connect so a refreshed token is used.
      auth: (cb) => cb({ token: getStoredToken() || token }),
      transports: ["websocket", "polling"],
      reconnection: true
    });
  }
  return socket;
}
function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
    socketToken = null;
  }
}
export {
  disconnectSocket,
  getSocket
};
