const timestamp = (): string => new Date().toISOString().slice(11, 19);

const write = (tag: string, detail: string): void => {
  console.log(`${timestamp()}  ${tag.padEnd(10)}  ${detail}`);
};

export const log = {
  listening: (port: number): void =>
    write("server", `listening on http://localhost:${port}`),

  connected: (socketId: string): void =>
    write("connect", socketId),

  joined: (userId: string, socketId: string): void =>
    write("join", `${userId} joined as ${socketId}`),

  online: (userIds: string[]): void =>
    write("online", userIds.length ? userIds.join(", ") : "nobody"),

  published: (fromUserId: string, audience: number): void =>
    write("public", `${fromUserId} -> everyone (${audience} listening)`),

  delivered: (fromUserId: string, toUserId: string): void =>
    write("private", `${fromUserId} -> ${toUserId}`),

  typing: (fromUserId: string, toUserId: string | undefined, isTyping: boolean): void =>
    write("typing", `${fromUserId} ${isTyping ? "started" : "stopped"} -> ${toUserId ?? "everyone"}`),

  rejected: (who: string, reason: string): void =>
    write("rejected", `${who}: ${reason}`),

  left: (userId: string): void =>
    write("leave", `${userId} left`),

  disconnected: (socketId: string): void =>
    write("disconnect", socketId),
};
