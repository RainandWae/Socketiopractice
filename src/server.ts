import express from "express";
import { createServer } from "node:http";
import { join } from "node:path";
import { Server } from "socket.io";
import {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData,
} from "./events";

const app = express();
const httpServer = createServer(app);
const onlineUsers = new Map<string, string>();

const io = new Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>(httpServer, {
  cors: {
    origin: "*",
  },
});

app.use(express.static(join(__dirname, "..", "public")));

io.on("connection", (socket) => {
  console.log(`socket connected: ${socket.id}`);

  socket.on("user:join", ({ userId }) => {
    socket.data.userId = userId;
    onlineUsers.set(userId, socket.id);

    console.log(`${userId} joined`);
  });

  socket.on("message:send", ({ toUserId, text }, acknowledge) => {
    const fromUserId = socket.data.userId;

    if (!fromUserId) {
      acknowledge({ ok: false, error: "you have not joined yet" });
      return;
    }

    const toSocketId = onlineUsers.get(toUserId);

    if (!toSocketId) {
      acknowledge({ ok: false, error: `${toUserId} is not online` });
      return;
    }

    io.to(toSocketId).emit("message:receive", {
      fromUserId,
      toUserId,
      text,
    });

    acknowledge({ ok: true });
  });

  socket.on("disconnect", () => {
    const userId = socket.data.userId;

    if (userId) {
      onlineUsers.delete(userId);
      console.log(`${userId} left`);
    }

    console.log(`socket disconnected: ${socket.id}`);
  });
});

const port = 3100;

httpServer.listen(port, () => {
  console.log(`server listening on http://localhost:${port}`);
});
