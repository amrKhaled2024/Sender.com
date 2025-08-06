const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const UserSchema = new Schema(
    {
        FName: { 
            type: String, 
            required: true 
        },
        LName: { 
            type: String, 
            required: true 
        },
        UserName: { 
            type: String, 
            required: true, 
            unique: true 
        },
        Password: { 
            type: String, 
            required: true 
        },
        Email: { 
            type: String, 
            required: true, 
            unique: true 
        },
        PhoneNumber: { 
            type: String 
        },
        ImgPath : {
            type: String, 
            default : "/source/profiles_imgs/amr2.jpg"
        },
        conversations: [
            { 
                type: Schema.Types.ObjectId, 
                ref: "Conversation" ,
                isBlocked : {
                    type : Boolean,
                    default : false
                }
            }
        ],
        MyChatBot : {
            type: Schema.Types.ObjectId, 
            ref : "ChatBot"
        },
        User_settings: {
            theme: { 
                type: String,
                default : ''
            },
            language: { 
                type: String 
            },
            notifications: {
                message: { 
                    type: Boolean 
                },
                mention: { 
                    type: Boolean 
                },
                sound: { 
                    type: Boolean 
                }
            },
            privacy: {
                lastSeen: { 
                    type: String 
                },
                profilePicture: { 
                    type: String 
                },
                status: { 
                    type: String 
                }
            },
            chat: {
                fontSize: { 
                    type: String 
                },
                showEmojis: { 
                    type: Boolean 
                },
                autoDownloadMedia: { 
                    type: Boolean 
                }
            },
            blockedUsers: [
                { 
                    type: Schema.Types.ObjectId, 
                    ref: "User" 
                }
            ],
            statusMessage: { type: String },
            customEmojis: { type: Boolean },
            readReceipts: { type: Boolean }
        }
    }, 
    { 
        timestamps: true 
    }
);

const User = mongoose.model("User", UserSchema);
module.exports = User;