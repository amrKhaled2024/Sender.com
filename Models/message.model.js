const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MessageSchema = new Schema(
    {
        conversation_id: { 
            type: Schema.Types.ObjectId, 
            ref: "Conversation", 
            // required: true 
        },
        sender_id: { 
            type: Schema.Types.ObjectId, 
            ref: "User", 
            // required: true 
        },
        SenderType: {
            type: String,
            enum: ['User', 'ChatBot'],
            required: true
        },
        content: { 
            type: String, 
            required: true 
        },
        type: { 
            type: String, 
            default: "text" 
        },
        hideFor : [
            {
                type : Schema.Types.ObjectId,
                ref : "User"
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

const Message = mongoose.model("Message", MessageSchema);
module.exports = Message;