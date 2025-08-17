const http = require("http");
const express = require("express");
const { Server } = require("socket.io");
const fs = require("fs/promises");
const fsSync = require("fs");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const logFile = "app.log";
let oldSize = fsSync.statSync(logFile).size;

// --- Utility: Read last N lines ---
const readLastLines = async (path, n) => {
  const fileOpen = await fs.open(path);
  const stat = await fileOpen.stat();
  const size = stat.size;

  let lines = [];
  let position = size;
  let bufferSize = 2000;
  let tempString = "";

  while (lines.length < n && position > 0) {
    const chunkSize = Math.min(position, bufferSize);
    position -= chunkSize;

    const { buffer } = await fileOpen.read({
      position,
      length: chunkSize,
      buffer: Buffer.alloc(chunkSize),
    });

    const chunk = buffer.toString() + tempString;
    const parts = chunk.split("\n");
    tempString = parts.shift();

    lines = [...parts, ...lines];
  }

  await fileOpen.close();
  return lines.slice(-n);
};

// --- Watch log file for new content ---
let debounceTimer = null;
fsSync.watch(logFile, () => {
  if (!debounceTimer) {
    sendNewLogs();
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
    }, 100);
  }
});

const sendNewLogs = () => {
  const newSize = fsSync.statSync(logFile).size;

  if (newSize > oldSize) {
    const stream = fsSync.createReadStream(logFile, {
      start: oldSize,
      end: newSize,
    });

    stream.on("data", (chunk) => {
      const logs = chunk.toString().split("\n").filter(Boolean);
      logs.forEach((log) => io.emit("addLogs", log));
    });

    oldSize = newSize; // ✅ move forward so we don’t resend old lines
  }
};

// --- Socket.IO handling ---
io.on("connection", async (socket) => {
  console.log("Client connected:", socket.id);

  // ✅ Send last 10 lines only once on connect
  const lines = await readLastLines(logFile, 10);
  lines.forEach((line) => socket.emit("addLogs", line));

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// --- Start server ---
server.listen(5000, () => {
  console.log("Server running on port 5000");
});
