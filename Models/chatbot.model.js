const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ChatBotSchema = new Schema(
    {
        BotName: { 
            type: String, 
            default : "Sender Bot"
        },
        MyBoss : {
            type: Schema.Types.ObjectId,
            ref: "User" 
        },
        MyConv : {
            type: Schema.Types.ObjectId,
            ref: "Conversation" 
        },
        Avatar : {
            type : String,
            default : "./source/CHATBOTS_AVATRS/SWEEKY.jpg"
        }
    }, 
    { 
        timestamps: true 
    }
);

const ChatBot = mongoose.model("ChatBot", ChatBotSchema);
module.exports = ChatBot;