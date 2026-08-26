export type MessageScope = "public" | "private";

export type IncomingMessage = {
  scope: MessageScope;
  fromUserId: string;
  text: string;
};

export type Result =
  | { ok: true }
  | { ok: false; error: string };

export type ServerToClientEvents = {
  "message:receive": (
      message: IncomingMessage
  ) => void;
  "users:update": (
      update: {
        userIds: string[]
      }) => void;
  "typing:update": (
      update: {
        fromUserId: string;
        isTyping: boolean
      }) => void;
};

export type ClientToServerEvents = {
  "user:join": (
      payload: {
        userId: string;
        clientId: string
      },
      acknowledge: (result: Result) => void
  ) => void;
  "message:send": (
      payload: {
        toUserId?: string;
        text: string
      },
      acknowledge: (result: Result) => void
  ) => void;
  "typing:start": (
      payload: {
        toUserId?: string
      }) => void;
  "typing:stop": (
      payload: {
        toUserId?: string
      }) => void;
};

export type InterServerEvents = Record<string, never>;

export type SocketData = {
  userId?: string;
  clientId?: string;
};
