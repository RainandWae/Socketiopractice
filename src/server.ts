import express from "express";
import { createServer } from "node:http";
import { join } from "node:path";
import { Server } from "socket.io";
import { log } from "./log";
import {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData,
} from "./events";

const PUBLIC_ROOM = "room:public";

const userRoom = (userId: string): string => `user:${userId}`;

const app = express();
const httpServer = createServer(app);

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

// one user can hold several sockets, so collapse them to a unique sorted roster
const onlineUserIds = async (): Promise<string[]> => {
  const sockets = await io.in(PUBLIC_ROOM).fetchSockets();
  const userIds = sockets
    .map((remote) => remote.data.userId)
    .filter((userId): userId is string => Boolean(userId));

  return [...new Set(userIds)].sort();
};

const broadcastPresence = async (): Promise<void> => {
  const userIds = await onlineUserIds();

  io.to(PUBLIC_ROOM).emit("users:update", { userIds });
  log.online(userIds);
};

io.on("connection", (socket) => {
  log.connected(socket.id);

  // one rule for both messages and typing: named recipient goes to their room,
  // no recipient goes to everyone else in the public room
  const audienceFor = (toUserId?: string) =>
    toUserId ? io.to(userRoom(toUserId)) : socket.to(PUBLIC_ROOM);

  const relayTyping = (toUserId: string | undefined, isTyping: boolean): void => {
    const fromUserId = socket.data.userId;

    if (!fromUserId) {
      return;
    }

    audienceFor(toUserId).emit("typing:update", { fromUserId, isTyping });
    log.typing(fromUserId, toUserId, isTyping);
  };

  socket.on("user:join", async ({ userId }) => {
    socket.data.userId = userId;
    await socket.join([userRoom(userId), PUBLIC_ROOM]);

    log.joined(userId, socket.id);
    await broadcastPresence();
  });

  socket.on("message:send", async ({ toUserId, text }, acknowledge) => {
    const fromUserId = socket.data.userId;

    const reject = (who: string, error: string): void => {
      log.rejected(who, error);
      acknowledge({ ok: false, error });
    };

    if (!fromUserId) {
      reject(socket.id, "you have not joined yet");
      return;
    }

    if (!toUserId) {
      const audience = await io.in(PUBLIC_ROOM).fetchSockets();

      audienceFor(toUserId).emit("message:receive", {
        scope: "public",
        fromUserId,
        text,
      });

      log.published(fromUserId, audience.length - 1);
      acknowledge({ ok: true });
      return;
    }

    const recipients = await io.in(userRoom(toUserId)).fetchSockets();

    if (recipients.length === 0) {
      reject(fromUserId, `${toUserId} is not online`);
      return;
    }

    audienceFor(toUserId).emit("message:receive", {
      scope: "private",
      fromUserId,
      text,
    });

    log.delivered(fromUserId, toUserId);
    acknowledge({ ok: true });
  });

  socket.on("typing:start", ({ toUserId }) => relayTyping(toUserId, true));

  socket.on("typing:stop", ({ toUserId }) => relayTyping(toUserId, false));

  socket.on("disconnect", async () => {
    const userId = socket.data.userId;

    if (userId) {
      log.left(userId);
    }

    log.disconnected(socket.id);
    await broadcastPresence();
  });
});

const port = 3100;

httpServer.listen(port, () => {
  log.listening(port);
});
