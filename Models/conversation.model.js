const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ConversationSchema = new Schema(
    {
        parties: [
            { 
                type: Schema.Types.ObjectId, 
                ref: "User"
            }
        ],
        messages: [
            { 
                type: Schema.Types.ObjectId, 
                ref: "Message" 
            }
        ],
        messagesCount: { 
            type: Number, 
            default: 0 
        },
        convTypo :{
            type: String,
            default : "single"
        },
        convNameGroup : {
            type: String,
            default : ""
        },
        deletedFor : [
            {
                type: Schema.Types.ObjectId, 
                ref: "User" 
            }
        ],
        deletedAt: { 
            type: Date, 
            default: null 
        }
    }, 
    { 
        timestamps: true 
    }
);

const Conversation = mongoose.model("Conversation", ConversationSchema);
module.exports = Conversation;
