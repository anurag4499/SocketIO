const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

// for file
const fs = require("fs");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:4200", // Allow Angular frontend
    methods: ["GET", "POST"]
  }
});

// for file
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
// for file

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);


  // for file
  let fileStream;
  let filePath;

  // Start file upload
  socket.on("start-upload", ({ fileName }) => {
    filePath = path.join(uploadDir, fileName);
    fileStream = fs.createWriteStream(filePath);
    console.log(`Uploading file: ${fileName}`);
  });

  // Receive file chunks
  socket.on("upload-chunk", (chunk) => {
    fileStream.write(Buffer.from(chunk));
  });

  // End of upload
  socket.on("end-upload", () => {
    fileStream.end();
    console.log("File upload complete:", filePath);
    socket.emit("upload-complete", { filePath });
  });
// for file

  socket.on("chat message", (msg) => {
    console.log("Received message:", msg);
    io.emit("chat message", msg);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(3001, () => {
  console.log("Server running on http://localhost:3001");
});
