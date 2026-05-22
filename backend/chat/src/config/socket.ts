//First: What is Socket.IO?

// 👉 Socket.IO is a library that allows:

// frontend ↔ backend real-time communication (bi-directional)

// 📱 Like:

// WhatsApp typing…
// Instagram live chat
// live notifications

// 1. io (Server)-->
// const io = require("socket.io")(server);
// io = main server controller
// What it does:
// Handles all connections
// Manages all users

//3. on (Listen)-->Hey, I am waiting for this event” 📌 Used to receive data
//4. emit (Send)-->socket.emit("message", "Hello");👉 Means:Send event + data📌 Used to send data
//5.to (Send to specific room/users)-->socket.to("chat123").emit("message", "Hello");👉 Means:Send message to everyone in that room except sender....everyone except sender
////6.join (Rooms)--> adds user to room


import { Server, Socket } from "socket.io";
import http from "http";
import express from "express";
import { log } from "console";

const app =express();

const server=http.createServer(app);

const io=new Server(server, {
    cors:{
        origin:"*",
        methods:["GET", "POST"],
    },
});

const userSocketMap:Record<string, string> ={};
export const getRecieverSocketId =(recieverId: string): string | undefined =>{
    return userSocketMap[recieverId];
}

io.on("connection", (socket:Socket)=>{
    console.log("User Connected", socket.id);

    const userId=socket.handshake.query.userId as string | undefined;
    
    //checks is usr valid ? --> userId = "u1" socket.id = "abc123" Map becomes: Map becomes:
    if(userId && userId!=="undefined"){
        userSocketMap[userId]=socket.id;  //userSocketMap is This is just a JS object like: {"user1": "socket123","user2": "socket456"} which mean user is connected to socket
        console.log(`User ${userId} mapped to socket ${socket.id}`);
    }

    //Send online users to everyone
    io.emit("getOnlineUser", Object.keys(userSocketMap)); //Object.keys(userSocketMap) → gives all user IDs-->["u1", "u2", "u3"]

    if(userId){
        socket.join(userId);
    }

    socket.on("typing", (data)=>{  //Listening to "typing" event Backend is listening for an event called "typing" This event is sent from frontend when user starts typing
        console.log(`User ${data.userId} is typing in chat ${data.chatId}`);
        socket.to(data.chatId).emit("userTyping", {
            chatId:data.chatId,   //data.chatId = the ID of the chat/conversation (room) ...So data is an object sent from frontend, and chatId is one field inside it.
            userId: data.userId
        })
    })
    
    socket.on("stopTyping",(data)=>{
        console.log(`User ${data.userId} stopped typing in chat ${data.chatId}`);
        socket.to(data.chatId).emit("userStoppedTyping", {
            chatId:data.chatId,
            userId: data.userId,
        });
    })

    socket.on("joinChat",(chatId)=>{
        socket.join(chatId);
        console.log(`User ${userId} joined chat room ${chatId}`);
        
    });

    socket.on("leaveChat",(chatId)=>{
        socket.join(chatId);
        console.log(`User ${userId} left chat room ${chatId}`);
        
    });

    socket.on("disconnect", ()=>{
        console.log("User Disconnected", socket.id);       
    });

    if(userId){
        delete userSocketMap[userId];
        console.log(`User ${userId} removed from online users`);
        io.emit("getOnlineUser", Object.keys(userSocketMap));
        
    }

    socket.on("connect_error", (error)=>{
        console.log("Socket connection Error", error);    
    });
});

export{app, server, io};