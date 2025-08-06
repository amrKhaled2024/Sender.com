const bcrypt = require('bcrypt');

const Users = require('../Models/user.model.js');
const Conversations = require('../Models/conversation.model.js');
const Messages = require('../Models/message.model.js');
const ChatBot = require('../Models/chatbot.model.js');

const mongoose = require('mongoose');


exports.populateUser = async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ message: "User ID not found in request" });
    }

    const user = await Users.findById(req.session.userId).select("-password"); 

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    req.session.user = user; 

    next();
  } 
  catch (err) 
  {
    console.error("Error populating user:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getChatAll = async (req, res) => {
    try {
        if (!req.session.userId) return res.redirect('/signin');

        // const user = await Users.findById(req.session.userId).populate({
        //     path: 'conversations',
        //     populate: {
        //         path: 'parties',
        //         path : 'messages',
        //     }
        // }).populate('MyChatBot');

        const user = await Users.findById(req.session.userId)
        .populate([
            {
            path: 'conversations',
            populate: [
                {
                path: 'messages',
                model: 'Message',
                options: { sort: { createdAt: 1 } } 
                },
                {
                path: 'parties',
                model: 'User',
                select: 'FName LName UserName ImgPath Email PhoneNumber' // الحقول المهمة بس
                }
            ]
            },
            {
            path: 'MyChatBot',
            model: 'ChatBot' 
            },
            {
            path: 'User_settings.blockedUsers',
            model: 'User',
            select: 'FName LName UserName ImgPath'
            }
        ]);


        if (!user) return res.redirect('/signin');

        res.render('chats', {
            existingUser: user,
            otherUser : null,
            convo : null
        });
    } catch (error) {
        console.error('Error in GET /chat:', error);
        res.status(500).send('Internal Server Error');
    }
};
// https://localhost:5000/chat/63476345737efgt8/messages
exports.getChatById = async (req, res) => {
    try {
        if (!req.session.userId) return res.redirect('/signin');
        
        const user = await Users.findById(req.session.userId)
        .populate([
            {
                path: 'conversations',
                populate: [
                    {
                    path: 'messages',
                    model: 'Message',
                    options: { sort: { createdAt: 1 } } 
                    },
                    {
                    path: 'parties',
                    model: 'User',
                    select: 'FName LName UserName ImgPath Email PhoneNumber'
                    }
                ]
            },
            {
                path: 'MyChatBot',
                model: 'ChatBot' 
            },
            {
                path: 'User_settings.blockedUsers',
                model: 'User',
                select: 'FName LName UserName ImgPath'
            }
        ]);
        
        
        const convo = await Conversations.findById(req.params.id)
        .populate({
            path: 'messages',
            populate: {
                path: 'sender_id'
            }
        })
        .populate('parties');
        // if(convo) return res.json({convo : convo._id}); 
        if (!convo) return res.status(404).json({ error: 'Conversation not found' });
        
        
        if(convo.parties.length == 2) {
            const otherUser = convo.parties.find(u => u._id.toString() !== req.session.userId.toString());
            // const existingUser = convo.parties.find(u => u._id.toString() === req.session.userId.toString());

            // Correct >>>
            // if(otherUser && existingUser) return res.json({convo : convo._id ,otherUser : otherUser._id, existingUser : existingUser._id}); 


            // await existingUser.populate('MyChatBot');

            if (!otherUser) return res.status(400).json({ error: "Other user not found" });

            if (otherUser && otherUser._id == user.MyChatBot._id) {
                // return res.json({existingUserChatBot : existingUser.MyChatBot._id}); 
                res.render('chats',{
                    existingUser : user,
                    convo : convo,
                    messages: convo.messages,
                    otherUser: {
                        FName: user.MyChatBot.BotName,
                        LName : ''
                    }
                });
            } else {
                // return res.json({otherUserChatBot : otherUser.MyChatBot._id}); 
                res.render('chats',{
                    existingUser : user,
                    convo : convo,
                    messages: convo.messages,
                    otherUser: otherUser
                });
            }  
        } 

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
};
