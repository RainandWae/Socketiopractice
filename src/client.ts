import { io, Socket } from "socket.io-client";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { ClientToServerEvents, ServerToClientEvents } from "./events";

const userId = process.argv[2];
const serverUrl = "http://localhost:3100";

if (!userId) {
  console.error("Usage: npm run dev:client -- <userId>");
  process.exit(1);
}

const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(serverUrl);
const readline = createInterface({ input, output });

socket.on("connect", () => {
  socket.emit("user:join", { userId });

  console.log(`connected as ${userId}`);
  console.log("send a message with: recipientUserId message text");
  promptForMessage();
});

socket.on("message:receive", ({ fromUserId, text }) => {
  console.log(`\n${fromUserId}: ${text}`);
});

socket.on("disconnect", () => {
  console.log("disconnected from server");
});

process.on("SIGINT", () => {
  readline.close();
  socket.close();
  process.exit(0);
});

async function promptForMessage(): Promise<void> {
  let line: string;

  try {
    line = await readline.question("> ");
  } catch {
    socket.close();
    return;
  }

  const [toUserId, ...messageParts] = line.trim().split(" ");
  const text = messageParts.join(" ");

  if (!toUserId || !text) {
    console.log("Format: recipientUserId message text");
    return promptForMessage();
  }

  socket.emit("message:send", { toUserId, text }, (result) => {
    if (!result.ok) {
      console.log(`not sent: ${result.error}`);
    }
  });

  return promptForMessage();
}
