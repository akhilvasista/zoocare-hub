import { Server, Socket } from "socket.io";

interface OnlineUser {
  userId: string;
  name: string;
  socketId: string;
  role: string;
}

interface CallSession {
  callerId: string;
  calleeId: string;
  status: "pending" | "active";
}

let onlineUsers: OnlineUser[] = [];
const callSessions = new Map<string, CallSession>();

const findCallForUser = (userId: string): CallSession | undefined =>
  Array.from(callSessions.values()).find(
    (session) => session.callerId === userId || session.calleeId === userId,
  );

const removeCallSession = (session: CallSession): void => {
  callSessions.delete(session.callerId);
};

const SocketServer = (socket: Socket, io: Server): void => {
  const authenticatedUserId = socket.data.userId as string;
  const authenticatedRole = socket.data.role as string;

  socket.emit("me", socket.id);

  socket.on("join", (user: { id?: string; name?: string } | undefined) => {
    if (!authenticatedUserId || !["farmer", "doctor"].includes(authenticatedRole)) return;

    socket.join(authenticatedUserId);
    socket.join("video-call-participants");
    const existingUserIndex = onlineUsers.findIndex(
      (userEntry) => userEntry.userId === authenticatedUserId,
    );

    const onlineUser: OnlineUser = {
      userId: authenticatedUserId,
      name: typeof user?.name === "string" ? user.name.slice(0, 100) : "",
      socketId: socket.id,
      role: authenticatedRole,
    };

    if (existingUserIndex !== -1) {
      onlineUsers[existingUserIndex] = onlineUser;
    } else {
      onlineUsers.push(onlineUser);
    }

    io.to("video-call-participants").emit("update-online-users", onlineUsers);
  });

  socket.on("get-online-users", () => {
    if (authenticatedRole !== "farmer" && authenticatedRole !== "doctor") return;
    socket.emit("update-online-users", onlineUsers);
  });

  socket.on("callToUser", (data) => {
    if (
      !authenticatedUserId ||
      authenticatedRole !== "farmer" ||
      !data ||
      typeof data.callToUserId !== "string" ||
      data.callToUserId === authenticatedUserId
    ) {
      return;
    }

    const recipient = onlineUsers.find((user) => user.userId === data.callToUserId);
    if (!recipient || recipient.role !== "doctor") return;

    const existingSession = findCallForUser(authenticatedUserId);
    const recipientSession = findCallForUser(data.callToUserId);

    if (
      (existingSession &&
        (existingSession.callerId !== authenticatedUserId ||
          existingSession.calleeId !== data.callToUserId)) ||
      (recipientSession &&
        (recipientSession.callerId !== authenticatedUserId ||
          recipientSession.calleeId !== data.callToUserId))
    ) {
      return;
    }

    if (!existingSession) {
      callSessions.set(authenticatedUserId, {
        callerId: authenticatedUserId,
        calleeId: data.callToUserId,
        status: "pending",
      });
    }

    io.to(recipient.socketId).emit("callToUser", {
      signal: data.signalData,
      from: authenticatedUserId,
      name: onlineUsers.find((user) => user.userId === authenticatedUserId)?.name ?? "",
    });
  });

  socket.on("reject-call", (data) => {
    if (!authenticatedUserId || authenticatedRole !== "doctor" || !data || typeof data.to !== "string") return;

    const session = findCallForUser(authenticatedUserId);
    if (
      !session ||
      session.status !== "pending" ||
      session.calleeId !== authenticatedUserId ||
      session.callerId !== data.to ||
      onlineUsers.find((user) => user.userId === session.callerId)?.role !== "farmer"
    ) {
      return;
    }

    removeCallSession(session);
    io.to(session.callerId).emit("callRejected", {
      name: typeof data.name === "string" ? data.name.slice(0, 100) : "",
    });
  });

  socket.on("answerCall", (data) => {
    if (!authenticatedUserId || authenticatedRole !== "doctor" || !data || typeof data.to !== "string") return;

    const session = findCallForUser(authenticatedUserId);
    if (
      !session ||
      session.status !== "pending" ||
      session.calleeId !== authenticatedUserId ||
      session.callerId !== data.to ||
      onlineUsers.find((user) => user.userId === session.callerId)?.role !== "farmer"
    ) {
      return;
    }

    session.status = "active";
    io.to(session.callerId).emit("callAccepted", {
      signal: data.signal,
      from: authenticatedUserId,
    });
  });

  socket.on("toggle-video", (data) => {
    if (
      !authenticatedUserId ||
      !data ||
      typeof data.to !== "string" ||
      typeof data.isEnabled !== "boolean"
    ) {
      return;
    }

    const session = findCallForUser(authenticatedUserId);
    if (
      !session ||
      session.status !== "active" ||
      ![session.callerId, session.calleeId].includes(data.to) ||
      data.to === authenticatedUserId
    ) {
      return;
    }

    io.to(data.to).emit("toggle-video", {
      from: authenticatedUserId,
      isEnabled: data.isEnabled,
    });
  });

  socket.on("toggle-audio", (data) => {
    if (
      !authenticatedUserId ||
      !data ||
      typeof data.to !== "string" ||
      typeof data.isEnabled !== "boolean"
    ) {
      return;
    }

    const session = findCallForUser(authenticatedUserId);
    if (
      !session ||
      session.status !== "active" ||
      ![session.callerId, session.calleeId].includes(data.to) ||
      data.to === authenticatedUserId
    ) {
      return;
    }

    io.to(data.to).emit("toggle-audio", {
      from: authenticatedUserId,
      isEnabled: data.isEnabled,
    });
  });

  socket.on("call-ended", (data) => {
    if (!authenticatedUserId || !data || typeof data.to !== "string") return;

    const session = findCallForUser(authenticatedUserId);
    if (
      !session ||
      ![session.callerId, session.calleeId].includes(data.to) ||
      data.to === authenticatedUserId
    ) {
      return;
    }

    removeCallSession(session);
    io.to(data.to).emit("callEnded", {
      name: typeof data.name === "string" ? data.name.slice(0, 100) : "",
    });
  });

  socket.on("disconnect", () => {
    const disconnectedUser = onlineUsers.find((user) => user.socketId === socket.id);
    if (!disconnectedUser) return;

    onlineUsers = onlineUsers.filter((user) => user.socketId !== socket.id);
    io.to("video-call-participants").emit("update-online-users", onlineUsers);
    socket.broadcast.emit("disconnectUser", { disUser: disconnectedUser.userId });

    const session = findCallForUser(disconnectedUser.userId);
    if (session) {
      const otherParticipantId =
        session.callerId === disconnectedUser.userId
          ? session.calleeId
          : session.callerId;

      removeCallSession(session);
      io.to(otherParticipantId).emit("callEnded", { name: "" });
    }
  });
};

export default SocketServer;
