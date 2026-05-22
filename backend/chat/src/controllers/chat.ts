import axios from "axios";
import TryCatch from "../config/TryCatch";
import { AuthenticatedRequest } from "../middlewares/isAuth";
import { Chat } from "../models/Chat";
import { Messages } from "../models/Messages";
//import { getReceiverSocketId } from "../config/socket";
import { getRecieverSocketId, io } from "../config/socket";

// This function creates a new chat between the logged-in user and another user. It first checks if the other user's ID is provided in the request body. Then, it checks if a chat already exists between the two users. If it does, it returns the existing chat's ID. If not, it creates a new chat and returns its ID.
export const createNewChat=TryCatch(async(req:AuthenticatedRequest,res)=>{
       const userId=req.user?._id; //if user is authenticated then only we can access the user id from the request object
       //we acess userid from isAuth.ts -->req.user = decoded.user as IUser;
       const {otherUserId} = req.body; //Checks if frontend forgot to send otherUserId 

       if(!otherUserId){
        return res.status(400).json({message:"otherUserId is required"});
       }
       

       //This code checks whether a private chat between two users already exists.
       const existingChat= await Chat.findOne({
        users:{$all:[userId,otherUserId],$size:2}, // $all -->operator checks if both userId and otherUserId are present in the users array, and $size:2 ensures that there are exactly 2 users in the chat (i.e., it's a private chat between these two users)....this willbe in array like ["u1", "u2"] not like this [u1], [u1,u3]
       });

       if(existingChat){
        return res.status(200).json({message:"Chat already exists",
            chatId:existingChat._id,
        });
        
       }

       // If no existing chat is found, this code creates a new chat document in the database with the two users and returns the new chat's ID in the response.
         const newChat= await Chat.create({
            users:[userId, otherUserId],
         });

    res.status(201).json({message:"New chat created successfully",
    chatId:newChat._id,});

       
});

// This function retrieves all chats that the authenticated user is a part of. It first checks if the user's ID is available in the request object. Then, it queries the database for chats that include the user's ID and sorts them by the most recently updated. Finally, it processes each chat to find the other user's ID and can be extended to include additional user data if needed.
export const getAllChats=TryCatch(async(req:AuthenticatedRequest,res)=>{
    const userId=req.user?._id; // Get the authenticated user's ID from the request object
    if(!userId){
        return res.status(401).json({message:"UserID missing"});
    }  

     // s-1 : client dend req with jwt token --> Authorization Bearer eyJhbGci0i...
    //s-2 : Auth middle runs and verifies the token and extracts user id from the token and adds it to req.user._id
//     const token = req.headers.authorization?.split(" ")[1];

// const decoded = jwt.verify(token, SECRET);

// req.user = decoded;
// next();
// Now request becomes:

// req = {
//    headers: ...
//    user: {
//        _id: "65382abc...",
//        email: "sam@gmail.com"
//    }
// }
// s-3 :Then controller runs.

// 6️⃣ Now Let's Analyze This Line Deeply
// const userId = req.user?._id;
// What is ?. ?
// It is optional chaining.

// Meaning:

// If req.user exists → return _id

// If req.user is undefined → return undefined (instead of crashing)

// Without ?.:

// req.user._id
// If req.user is undefined →  server crash.
   
    const chats= await Chat.find({users:userId}).sort({updatedAt:-1}); // Find all chats that include the authenticated user and sort them by the most recently updated first or in descending order based on the updatedAt field. This will return an array of chat documents that the user is a part of, with the most recently updated chats appearing first in the list.
    
    const chatWithUserData= await Promise.all(chats.map(async(chat)=>{
        const otherUserId= chat.users.find((id)=> id !== userId); // Find the ID of the other user in the chat

        // Count the number of unseen messages in the chat that were sent by the other user. This is done by querying the Messages collection for documents that match the chat ID, have a seen status of false, and were sent by the other user. The count of these documents will give the number of unseen messages for that chat.
       const unseenCount=await Messages.countDocuments({
        chatId:chat._id,   //Find messages that belong to this specific chat.
        sender:{$ne:userId}, //if u dont want to count ur own msg as unread...//$ne=not equal to userId...we want to count only those messages that were sent by the other user not the logged in user
        seen:false,   //Only count messages not seen yet.
        }); 
        try{
            const {data}=await axios.get(`${process.env.USER_SERVICE}/api/v1/user/${otherUserId}`); // Make an HTTP GET request to the user service to retrieve data about the other user in the chat.So to get user name, avatar, etc: 
            //Why This Is Powerful? --> because in microservces chat service should not directly access user db instead : --> chat service--> http call--> user service --> user db. This way we maintain separation of concerns and loose coupling between services. If chat service directly accessed user db, then any change in user db schema would break chat service. But with this approach, as long as user service maintains the same API contract, chat service remains unaffected by changes in user db schema.
            return{
                user:data,
                chat:{        //chat is mongooseeee document and to send it in response we need to convert it to plain js object using toObject() method. This is because mongoose documents have additional properties and methods that are not needed in the response and can cause issues when trying to serialize the data to JSON.
                    ...chat.toObject(), //converts mongose docs in plain js object
                    lastestMessage:chat.lastestMessage ||null,  //If last message exists → use it or if undefined--> set null...This is because when we create a new chat, there is no last message yet, so it will be undefined. By using || null, we ensure that the lastestMessage field is always present in the response, even if there are no messages in the chat yet. This can help prevent issues on the frontend when trying to access properties of lastestMessage that may not exist if it were undefined.
                    unseenCount,
                }
            }
        }
        catch(error){
            console.log(error);
            return{
                user:{_id:otherUserId, name:"Unknown User"}, // If there is an error while fetching the other user's data (e.g., the user service is down or the user ID is invalid), this catch block will handle the error. It logs the error and returns a default user object with the other user's ID and a name of "Unknown User". This ensures that the chat data can still be returned to the client even if the user data cannot be retrieved.
                chat:{
                    ...chat.toObject(),
                    lastestMessage:chat.lastestMessage || null,
                    unseenCount, //Adds the unread message count.
                }
            }
        }
    }
));

res.json({
    chats:chatWithUserData,

});
});


export const sendMessage=TryCatch(async(req:AuthenticatedRequest,res)=>{
    const senderId=req.user?._id; //if user is authenticated then only we can access the user id from the request object
       //we acess userid from isAuth.ts -->req.user = decoded.user as IUser;
    const{chatId, text}=req.body;
    const imageFile=req.file;

    console.log("sendMessage called - imageFile:", imageFile ? "present" : "missing", "text:", text);

    if(!senderId){
        res.status(401).json({message:"unauthorized",});
        return;
    }
    if(!chatId){
        res.status(400).json({message:"ChatId required",});
        return;
    }
    if(!text && !imageFile){
        res.status(400).json({
            message: "Either text or image is required",
        });
        return;
    }

    const chat=await Chat.findById(chatId);
    if(!chat){
        res.status(404).json({
            message:"Chat not Found",
        });
        return;
    }
     
    //array.some(condition)
    //returns true /false
    //Check if at least one user in this chat matches senderId
    const isUserInChat=chat.users.some(  //users--> are present in mongodb ...some()--> returns true or false , true =if atleast one ele statisfies cond
        (userId)=> userId.toString()===senderId.toString() //But senderId coming from request is usually: string , ObjectId("111") !== "111"

    );
    if(!isUserInChat){
        res.status(403).json({message:"You are not a participat of this chat",});
        return;
    }

    const otherUserId=chat.users.find(
        (userId)=> userId.toString()!==senderId.toString()
    );
    if(!otherUserId){
        res.status(401).json({message:"no other user",});
        return;
    }


    //socket setup
    const receiverSocketId=getRecieverSocketId(otherUserId.toString())
    let isReceiverInChatRoom=false;

    if(receiverSocketId){
        const receiverSocket=io.sockets.sockets.get(receiverSocketId)
        if(receiverSocket && receiverSocket.rooms.has(chatId)){
            isReceiverInChatRoom=true;
        }
    }

   // This part runs for every message (text or image).
    let messageData:any={   //This creates a base message object.
       chatId:chatId,
       sender: senderId,
       seen:isReceiverInChatRoom,
       seenAt: isReceiverInChatRoom ? new Date(): undefined,
    };
    // result will look like this 
//     {
//   "chatId": "chat123",
//   "sender": "userA",
//   "seen": false,
//   "seenAt": null,
//   "text": "Hello",
//   "messageType": "text"
// }

    //If image exists → modify the object.
    if(imageFile){  //If user uploaded an image, then add image data.
        console.log("Processing image file:", { path: imageFile.path, filename: imageFile.filename });
        messageData.image={
            url:imageFile.path,  // eg : "path": "https://res.cloudinary.com/demo/image/upload/v123/chat1.jpg", "filename": "chat1_abc123"
            publicId:imageFile.filename,
        };
        messageData.messageType="image";  // we write it because our schema has messageType: "text" | "image" ..So frontend knows how to render message
        messageData.text=text || " ";   //If user sends image without caption this ensures text is not null it becomes empty space 
    }
    else{
        messageData.text=text;
        messageData.messageType="text";
    }
    //result will look like this --> only img
//     {
//   "chatId": "chat123",
//   "sender": "userA",
//   "seen": false,
//   "seenAt": null,
//   "text": " ",
//   "messageType": "image",
//   "image": {
//      "url": "https://cloudinary.com/img.jpg",
//      "publicId": "img_123"
//   }
// }

//result --> image +caption 
// {
//   "chatId": "chat123",
//   "sender": "userA",
//   "seen": false,
//   "seenAt": null,
//   "text": "Look at this",
//   "messageType": "image",
//   "image": {
//      "url": "https://cloudinary.com/img.jpg",
//      "publicId": "img_123"
//   }
// }


     const message=new Messages(messageData); //

     const savedMessage=await message.save();
     console.log("Message saved:", savedMessage._id, "with messageType:", savedMessage.messageType);

     const latestMessageText=imageFile?"📷 Image" : text;
     
     await Chat.findByIdAndUpdate(chatId,{
        lastestMessage:{
            text: latestMessageText,
            sender: senderId,
        },
        updatedAt: new Date(),
     },
      {returnDocument: 'after'}
    );

    //emit to sockets 
    io.to(chatId).emit("newMessage", savedMessage);

    if(receiverSocketId){
        io.to(receiverSocketId).emit("newMessage", savedMessage);
    }

    const senderSocketId=getRecieverSocketId(senderId.toString());
    if(isReceiverInChatRoom && senderSocketId){
        io.to(senderSocketId).emit("messageSeen", {
            chatId:chatId,
            seenBy:otherUserId,
            messageIds:[savedMessage._id]
        })
    }

    res.status(201).json({
        message: savedMessage,
        sender: senderId,
    })

}); 

export const getMessagesByChat= TryCatch(async(req:AuthenticatedRequest, res)=>{
    const userId=req.user?._id;
    const {chatId}=req.params;

    if(!chatId){
        res.status(400).json({message:"ChatId required",});
        return;
    }
    if(!userId){
        res.status(401).json({message:"Unauthorized",});
        return;
    }
    const chat =await Chat.findById(chatId);

    if(!chat){
        res.status(404).json({
            message:"Chat Not Found"
        });
        return;
    }
    const isUserInChat=chat.users.some(  //users--> are present in mongodb ...some()--> returns true or false , true =if atleast one ele statisfies cond
        (id)=> id.toString()===userId.toString() //But senderId coming from request is usually: string , ObjectId("111") !== "111"

    );
    if(!isUserInChat){
        res.status(403).json({message:"You are not a participat of this chat",});
        return;
    }

    const messagesToMarkSeen=await Messages.find({
        chatId:chatId,
        sender:{ $ne: userId},
        seen: false,
    });

    await Messages.updateMany({
        chatId:chatId,
        sender:{ $ne: userId},
        seen: false,
    },{
        seen:true, seenAt:new Date(),
    });

    const messages=await Messages.find({chatId}).sort({createdAt:1});

    const otherUserId=chat.users.find((id)=> id!==userId);
    try{
        const {data}=await axios.get(`${process.env.USER_SERVICE}/api/v1/user/${otherUserId}`);
        if(!otherUserId){
            res.status(400).json({
                message:"No other User",
            });
            return;
        }
        //socket work 
        if(messagesToMarkSeen.length>0){
            const otherUserSocketId = getRecieverSocketId(otherUserId.toString());
        if (otherUserSocketId) {
          io.to(otherUserSocketId).emit("messagesSeen", {
            chatId: chatId,
            seenBy: userId,
            messageIds: messagesToMarkSeen.map((msg) => msg._id),
          });
        }
        }

        res.json({
            messages,
            user:data,
        });
    }catch(error){
        console.log(error);
        res.json({
            messages,
            user:{_id: otherUserId, name:"Unknown User"},
        })
         
    }
}
);