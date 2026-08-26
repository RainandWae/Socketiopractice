import { io, Socket } from "socket.io-client";
import { createInterface } from "node:readline/promises";
import { randomUUID } from "node:crypto";
import { stdin as input, stdout as output } from "node:process";
import { ClientToServerEvents, ServerToClientEvents } from "./events";

type OutgoingMessage = {
  toUserId?: string;
  text: string;
};

const clientId = randomUUID();
const userId = process.argv[2];
const serverUrl = "http://localhost:3100";

if (!userId) {
  console.error("Usage: npm run dev:client -- <userId>");
  process.exit(1);
}

const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(serverUrl);
const readline = createInterface({ input, output });

socket.on("connect", () => {
  socket.emit("user:join", { userId, clientId }, (result) => {
    if (!result.ok) {
      console.error(`could not join: ${result.error}`);
      readline.close();
      socket.close();
      process.exit(1);
    }

    console.log(`connected as ${userId}`);
    console.log("type a message for everyone, or @userId message for one person");
    promptForMessage();
  });
});

socket.on("message:receive", ({ scope, fromUserId, text }) => {
  const sender = scope === "private" ? `${fromUserId} (private)` : fromUserId;

  console.log(`\n${sender}: ${text}`);
});

socket.on("users:update", ({ userIds }) => {
  console.log(`
online: ${userIds.join(", ")}`);
});

socket.on("disconnect", () => {
  console.log("disconnected from server");
});

process.on("SIGINT", () => {
  readline.close();
  socket.close();
  process.exit(0);
});

function parseLine(line: string): OutgoingMessage | null {
  const trimmed = line.trim();

  if (!trimmed) {
    return null;
  }

  if (!trimmed.startsWith("@")) {
    return { text: trimmed };
  }

  const [mention, ...rest] = trimmed.split(" ");
  const toUserId = mention.slice(1);
  const text = rest.join(" ");

  if (!toUserId || !text) {
    return null;
  }

  return { toUserId, text };
}

async function promptForMessage(): Promise<void> {
  let line: string;

  try {
    line = await readline.question("> ");
  } catch {
    socket.close();
    return;
  }

  const message = parseLine(line);

  if (!message) {
    console.log("Format: message for everyone, @userId message for one person");
    return promptForMessage();
  }

  socket.emit("message:send", message, (result) => {
    if (!result.ok) {
      console.log(`not sent: ${result.error}`);
    }
  });

  return promptForMessage();
}
