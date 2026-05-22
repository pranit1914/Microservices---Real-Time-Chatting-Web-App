import mongoose,{Document , Schema} from "mongoose";

// Define the Chat interface extending Document for Mongoose
// this This model is for the WhatsApp-like “Chats list screen” where on screen u can see all people u have chatted and recevied msg with time and the lastest msg u have sent or received with that person
export interface IChat extends Document {
    users:string[];
    lastestMessage:{
        text:string;
        sender:string;
    };

    createdAt:Date;
    updatedAt:Date;

}

const schema:Schema<IChat> = new Schema({  // Schema<Ichat> --> This schema must match the IChat interface  
 users:[
        {
            type:String,
            required:true
        }
    ],
    lastestMessage:{
        text:{type:String},
        sender:{type:String}
    },
    createdAt:{type:Date, default:Date.now},
    updatedAt:{type:Date, default:Date.now}
});

// export const Chat = mongoose.model<IChat>("Chat",schema);  // This creates a Mongoose model named "Chat" based on the defined schema and interface. The model will be used to interact with the "chats" collection in the MongoDB database.

export const Chat = mongoose.model<IChat>("Chat",schema);