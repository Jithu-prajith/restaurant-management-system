const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket Client Connected: ${socket.id}`);

    // Join a general room (like 'admin', 'kitchen', 'delivery', or specific customer order tracking room)
    socket.on('join', (roomName) => {
      socket.join(roomName);
      console.log(`Client ${socket.id} joined room: ${roomName}`);
    });

    // Leave a room
    socket.on('leave', (roomName) => {
      socket.leave(roomName);
      console.log(`Client ${socket.id} left room: ${roomName}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket Client Disconnected: ${socket.id}`);
    });
  });
};

export default socketHandler;
