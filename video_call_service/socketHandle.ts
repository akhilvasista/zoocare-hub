import { Server, Socket } from "socket.io";

interface OnlineUser {
  userId: string;
  name: string;
  socketId: string;
}

let onlineUsers: OnlineUser[] = [];

const SocketServer = (socket: Socket, io: Server): void => {
  const authenticatedUserId = socket.data.userId as string;

  socket.emit("me", socket.id);

  socket.on("join", (user: { id?: string; name?: string } | undefined) => {
    if (!authenticatedUserId) return;

    socket.join(authenticatedUserId);
    const existingUserIndex = onlineUsers.findIndex(
      (userEntry) => userEntry.userId === authenticatedUserId,
    );

    if (existingUserIndex !== -1) {
      onlineUsers[existingUserIndex] = {
        ...onlineUsers[existingUserIndex],
        socketId: socket.id,
      };
    } else {
      onlineUsers.push({
        userId: authenticatedUserId,
        name: typeof user?.name === "string" ? user.name.slice(0, 100) : "",
        socketId: socket.id,
      });
    }

    io.emit("update-online-users", onlineUsers);
  });

  socket.on("get-online-users", () => {
    socket.emit("update-online-users", onlineUsers);
  });

  socket.on("callToUser", (data) => {
    if (!data || typeof data.callToUserId !== "string") return;
    const recipient = onlineUsers.find((user) => user.userId === data.callToUserId);
    if (!recipient) return;

    io.to(recipient.socketId).emit("callToUser", {
      signal: data.signalData,
      from: authenticatedUserId,
      name: typeof data.name === "string" ? data.name.slice(0, 100) : "",
    });
  });

  socket.on("reject-call", (data) => {
    if (!data || typeof data.to !== "string") return;
    io.to(data.to).emit("callRejected", {
      name: typeof data.name === "string" ? data.name.slice(0, 100) : "",
    });
  });

  socket.on("answerCall", (data) => {
    if (!data || typeof data.to !== "string") return;
    io.to(data.to).emit("callAccepted", {
      signal: data.signal,
      from: authenticatedUserId,
    });
  });

  socket.on("toggle-video", (data) => {
    if (!data || typeof data.to !== "string" || typeof data.isEnabled !== "boolean") return;
    io.to(data.to).emit("toggle-video", {
      from: authenticatedUserId,
      isEnabled: data.isEnabled,
    });
  });

  socket.on("toggle-audio", (data) => {
    if (!data || typeof data.to !== "string" || typeof data.isEnabled !== "boolean") return;
    io.to(data.to).emit("toggle-audio", {
      from: authenticatedUserId,
      isEnabled: data.isEnabled,
    });
  });

  socket.on("call-ended", (data) => {
    if (!data || typeof data.to !== "string") return;
    io.to(data.to).emit("callEnded", {
      name: typeof data.name === "string" ? data.name.slice(0, 100) : "",
    });
  });

  socket.on("disconnect", () => {
    const disconnectedUser = onlineUsers.find((user) => user.socketId === socket.id);
    if (!disconnectedUser) return;

    onlineUsers = onlineUsers.filter((user) => user.socketId !== socket.id);
    io.emit("update-online-users", onlineUsers);
    socket.broadcast.emit("disconnectUser", { disUser: disconnectedUser.userId });
  });
};

export default SocketServer;
