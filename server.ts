import { createServer } from "node:http";
import next from "next";
import { Server } from "socket.io";
import { setIO } from "./src/lib/socket-server";

const dev = !process.argv.includes("--prod");
// read before Next loads .env, so the default lives here — override with PORT=…
const port = Number(process.env.PORT ?? 3100);
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => handle(req, res));
  const io = new Server(httpServer, { path: "/socket.io" });
  setIO(io);

  io.on("connection", (socket) => {
    socket.on("join-order", (orderId: string) => socket.join(`order:${orderId}`));
  });

  httpServer.listen(port, () => {
    console.log(`> ready on http://localhost:${port}`);
  });
});
