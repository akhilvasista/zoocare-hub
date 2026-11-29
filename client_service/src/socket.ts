import { io, type Socket } from "socket.io-client";
import config from "./config";

let socket: Socket | null = null;

const getSocket = (): Socket => {
  if (!socket) {
    socket = io(config.socketUrl, {
      reconnection: true,
      transports: ["websocket"],
      withCredentials: true,
      path: "/socket.io",
    });
  }

  return socket;
};

const getSocketDetails = (): Socket | null => socket;

const resetSocket = (): void => {
  socket?.disconnect();
  socket = null;
};

const socketInstance = {
  getSocket,
  getSocketDetails,
  resetSocket,
};

export default socketInstance;
