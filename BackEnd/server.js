const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*"
  }
});

// Store users and their socket IDs
let users = {};

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Register user
  socket.on('register', (username) => {
    if(users[username]){
    socket.emit('register_success', {
    message: 'User already registered',
  });
    }else{

        users[username] = socket.id;
        socket.username = username;
        console.log(`${username} registered with ID ${socket.id}`);
        socket.emit('register_success', {
            message: 'User registered',
        });
    }
    });

  // Handle direct (person-to-person) messages
  socket.on('private_message', ({ to, message }) => {
    const targetSocketId = users[to];
    if (targetSocketId) {
      io.to(targetSocketId).emit('private_message', {
        from: socket.username,
        message,
      });
    }
  });

  // Join group chat
  socket.on('join_room', (room) => {
    socket.join(room);
    socket.room = room;
    io.to(room).emit('group_message', {
      from: 'System',
      message: `${socket.username} joined ${room}`,
    });
  });

  // Send group message
  socket.on('group_message', (message) => {
    if (socket.room) {
      io.to(socket.room).emit('group_message', {
        from: socket.username,
        message,
      });
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`${socket.username} disconnected`);
    delete users[socket.username];
  });
});

server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
