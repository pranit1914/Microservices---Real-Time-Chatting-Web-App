import mongoose ,{Document , Schema, Types} from "mongoose";

//Defining the structure (shape) of a Message document.
export interface IMessage extends Document {
    chatId: Types.ObjectId; //Types.ObjectId=It stores MongoDB ObjectId. eg "65af3d82abc8923..."

    sender: string;  //Who sent the message.==> userA
    text: string; //hello bro hru ?
    image?:{  //This is optional. ==>? means optional property , Not all messages have image Only image messages use this
       url:string;
       publicId:string;  // eg publicId: "chat_image_123"
    };
    messageType:"text" | "image"; // it can only be image or text thing else is allowed
    seen: boolean;  // blue tick...eg seen=true 
    seenAt?: Date;  //Optional.....only if seen=true ..Stores when message was seen. 2026-02-12T10:30:00Z

    createdAt: Date;
    updatedAt: Date;
}


//This is a Mongoose Schema definition. ... It defines the structure of the "Messages" collection in MongoDB, specifying the fields, their types, and any constraints or default values. The schema is then used to create a Mongoose model named "Messages", which provides an interface for interacting with the "messages" collection in the database.
const schema: Schema<IMessage> = new Schema({   // new Schema --> this creates new mongoose schema. Schema<IMessage> --> This schema should match the structure defined in IMessage interface. It ensures that the documents in the "Messages" collection adhere to the defined structure and types.
    chatId:{
        type:Schema.Types.ObjectId,
        ref:"Chat",
        required:true
    }, 
    sender:{
      type:String,
      required:true
    },
    text : String,
    image:{
        url:String,
        publicId:String
    },
    messageType:{
        type:String,
        enum: ["text", "image"],
        default: "text",
    },
    seen:{
        type:Boolean,
        default:false
    },
    seenAt:{
        type:Date,
        default:null,
    },
},{
    timestamps:true,
  }
);

//Connects schema to MongoDB collection
export const Messages = mongoose.model<IMessage>("Messages",schema);


//Schema<IMessage>  --> “This schema should match the structure defined in IMessage
// 1️⃣ Interface (Blueprint)
// interface IMessage {
//    chatId: ObjectId;
//    sender: string;
//    ...
// }

// 2️⃣ Schema (Database Rulebook)
// new Schema({
//    chatId: { type: ObjectId },
//    sender: { type: String }
// })


// They are two separate things.

// They do NOT automatically sync.

// You manually make them match.