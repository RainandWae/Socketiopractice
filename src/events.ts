export type MessageScope = "public" | "private";

export type IncomingMessage = {
  scope: MessageScope;
  fromUserId: string;
  text: string;
};

export type SendResult =
  | { ok: true }
  | { ok: false; error: string };

export type ServerToClientEvents = {
  "message:receive": (
      message: IncomingMessage
  ) => void;
};

export type ClientToServerEvents = {
  "user:join": (
      payload: {
        userId: string
      }) => void;
  "message:send": (
      payload: {
        toUserId?: string;
        text: string
      },
      acknowledge: (result: SendResult) => void
  ) => void;
};

export type InterServerEvents = Record<string, never>;

export type SocketData = {
  userId?: string;
};
