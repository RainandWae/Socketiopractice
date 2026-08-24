# Socket.IO Practice

This project is a small TypeScript playground for learning Socket.IO.

## Start the Server

```powershell
npm run dev:server
```

The server runs at:

```text
http://localhost:3100
```

## Start Two Clients

Open a second terminal:

```powershell
npm run dev:client -- alice
```

Open a third terminal:

```powershell
npm run dev:client -- bob
```

## Send a Message

In Alice's terminal:

```text
bob hello
```

Bob should receive:

```text
alice: hello
```

## Learning Order

1. Read `src/server.ts`.
2. Find the `connection` event.
3. Find the `user:join` event.
4. Find the `message:send` event.
5. Change the message text format.
6. Add a new event called `typing:start`.
7. Add an acknowledgement callback after that.

Keep each change small and run the server/client after every step.
