# Socket.IO Practice

typescript playground for learning socketIO

## Start the Server

```powershell
npm run dev:server
```

The server runs at:

```text
http://localhost:3100
```

## Open the Chat

Open that address in two tabs and pick a name in each.

Click a name to message only that person, or `everyone` to broadcast.

## Terminal Client

```powershell
npm run dev:client -- alice
```

Type a message for everyone, or `@bob message` for one person.
