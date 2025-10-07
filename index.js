const express = require("express");
const app = express(); //express for creating web app

const http = require("http");
const server = http.createServer(app); // dung express to handle HTTP server

//create and connect to server
const { Server } = require("socket.io");
const io = new Server(server, { cors: { origin: "*" } });

const path = require("path");
app.use(express.static(path.join(__dirname, "public"), { index: "lobby.html" }));


const users = {}; // { socketId: { name, room } }

//when client connected
io.on("connection", (socket) => {
   //client join room
   socket.on("join", ({ roomId, name }) => {
      users[socket.id] = { name, room: roomId };
      socket.join(roomId);
      console.log(`JOIN: ${name} → room ${roomId} (id=${socket.id})`);

      // Noti when a user come
      socket.to(roomId).emit("system", `${name} đã vào phòng ${roomId}`);
   });

   //client send mess and server receive
   socket.on("on-chat", ({ message }) => {
      const info = users[socket.id];
      if (!info) return;
      io.to(info.room).emit("user-chat", { name: info.name, message });
   });

   //WebRTC and use payload}
   socket.on("signal", (payload) => {
      const info = users[socket.id];
      if (!info) return;
      // gửi cho các peer khác trong cùng phòng
      socket.to(info.room).emit("signal", payload);
   });

   socket.on("disconnect", () => {
      const info = users[socket.id];
      if (info) {
         console.log(`LEAVE: ${info.name} (room ${info.room})`);
         socket.to(info.room).emit("system", `${info.name} đã rời phòng`);
         delete users[socket.id];
      }
   });
});

//socket.emit(event, data): client send data -> server or server --> private CL
//socket.on(event, callback): listen event
//io.emit(event, data): server share data --> all client
//io.on(connection, callback): listen event connection.
//io.to(room).emit(...): send to all client in room
//socket.to(room).emit(...): send to all client in room except yourself

server.listen(3000, () => console.log("http://localhost:3000"));
