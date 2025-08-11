const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*'
  }
});

const LOG_FILE = path.join(__dirname, 'app.log');
let lastSize = 0;

// Get last N lines
function getLastNLines(filePath, n, callback) {
  fs.stat(filePath, (err, stats) => {
    if (err) return callback(err);
    let fileSize = stats.size;
    let bufferSize = 1024;
    let buffer = Buffer.alloc(bufferSize);
    let file = fs.openSync(filePath, 'r');
    let position = fileSize;
    let lines = [];
    let leftover = '';

    while (lines.length <= n && position > 0) {
      let readSize = Math.min(bufferSize, position);
      position -= readSize;
      fs.readSync(file, buffer, 0, readSize, position);
      let chunk = buffer.toString('utf8', 0, readSize);
      let parts = (chunk + leftover).split('\n');
      leftover = parts.shift();
      lines = parts.concat(lines);
    }
    fs.closeSync(file);
    callback(null, lines.slice(-n).join('\n'));
  });
}

// When a client connects
io.on('connection', (socket) => {
  console.log('Client connected');

  // Send last 10 lines immediately
  getLastNLines(LOG_FILE, 10, (err, data) => {
    if (!err) socket.emit('log-update', data);
  });
});

fs.stat(LOG_FILE, (err, stats) => {
  if (!err) lastSize = stats.size;
});

// Watch for file changes
fs.watch(LOG_FILE, () => {
  fs.stat(LOG_FILE, (err, stats) => {
    if (err) return;
    if (stats.size > lastSize) {
      const stream = fs.createReadStream(LOG_FILE, {
        start: lastSize,
        end: stats.size
      });
      let data = '';
      stream.on('data', chunk => data += chunk);
      stream.on('end', () => {
        lastSize = stats.size;
        io.emit('log-update', data);
      });
    }
  });
});

server.listen(3000, () => console.log('Server running on http://localhost:3000'));
