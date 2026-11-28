import config from "./config";
import { io } from "socket.io-client";

let socket: any = null;

// Initialize socket if not already created
const getSocket = () => {
  if (!socket) {
    socket = io(config.socketUrl, {
        reconnection: true,
        transports: ['websocket'],
        path: "/socket.io",  
    });
  }
  return socket;
};

// Get current socket instance (can be null)
const getSocketDetails = () => {
  return socket || null;
};

// Explicitly disconnect and reset socket instance
const resetSocket = () => {
  if (socket) {
    socket.disconnect();
  }
  socket = null;
};

export default {
  getSocket,
  getSocketDetails,
  resetSocket,
};
