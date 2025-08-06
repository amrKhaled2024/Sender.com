const express = require('express');
const app = express();
const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcrypt');
const Users = require('./Models/user.model.js');
const Conversations = require('./Models/conversation.model.js');
const Messages = require('./Models/message.model.js');
const ChatBot = require('./Models/chatbot.model.js');
const cloudinary = require('./config/cloudinary.js');
const session = require('express-session');
require('dotenv').config();

// MiddleWare 
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

const authRoutes = require('./routes/auth.route.js');
const chatRoutes = require('./routes/chat.route.js');


app.use(session({
    secret : process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        secure: false
    }
}));


app.use('/', authRoutes);
app.use('/', chatRoutes);



mongoose.connect(process.env.MONGO_DB_SECRET_KEY)
.then(()=>{
    console.log("DB connected success");
})
.catch((err)=>{
    console.log("Failed to connect");
})









// GENRAL PURPOSE
app.get('/users',async(req,res)=>{
    const usersAll = await Users.find();
    res.json(usersAll); 
});
app.get('/messages', async (req, res) => {
    const mess = await Messages.find().sort({ createdAt: 1 });
    res.json(mess); 
});
app.get('/convos', async (req, res) => {
    const Allconv = await Conversations.find();
    res.json(Allconv); 
});
app.get('/bots',async(req,res)=>{
    const allBots = await ChatBot.find();
    res.json(allBots);
})


app.delete('/convosdel',async(req,res)=>{
    await Conversations.deleteMany();
    res.send("All Convos Deleted Successfuly")
});

app.delete('/chatsdel',async(req,res)=>{
    await Messages.deleteMany();
    res.send("All messages Deleted Successfuly")
});

app.delete('/usersdel',async (req, res)=>{
    await Users.deleteMany();
    res.send("All Users Deleted Successfuly")
});

app.delete('/botsdel',async (req, res)=>{
    await ChatBot.deleteMany();
    res.send("All Bots Deleted Successfuly")
});






// app.post('/send', async (req, res)=>{
//     const session = await mongoose.startSession();
//     try{
//         session.startTransaction();

//         const existingUser = await Users.findById(req.session.userId);
//         // if(!existingUser) throw new Error("User not found");

//         const { content, convo } = req.body;

//         const NewMess = new Messages({
//             conversation_id: convo,
//             sender_id : existingUser._id,
//             SenderType : 'User',
//             content : content,
//         });
//         await NewMess.save({session}); 

//         await Conversations.findByIdAndUpdate( convo,
//             { $push: { messages: NewMess._id },
//               $inc : {messagesCount : 1} },
//             { session }
//         );


//         session.commitTransaction();
//         res.status(201).send("New Message Added Successfuly")
//         // res.status(201).json({ message: "New Message Added Successfully" });
//     }
//     catch(err){
//         await session.abortTransaction();
//         res.status(400).json({message : err.message})
//     } finally {
//         session.endSession(); 
//     }
// });   

app.post('/send', async (req, res) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const existingUser = await Users.findById(req.session.userId).session(session);
      if (!existingUser) throw new Error("User not found");

      const { content, convo } = req.body;

      const NewMess = new Messages({
        conversation_id: convo,
        sender_id: existingUser._id,
        SenderType: 'User',
        content: content,
      });

      await NewMess.save({ session });

      await Conversations.findByIdAndUpdate(
        convo,
        {
          $push: { messages: NewMess._id },
          $inc: { messagesCount: 1 }
        },
        { session }
      );
    });

    res.status(201).json({ message: "Message sent successfully" });
  } catch (err) {
    console.error("Transaction error:", err.message);
    res.status(400).json({ message: err.message });
  } finally {
    session.endSession();
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.log('Error destroying session:', err);
      return res.redirect('/');
    }

    res.clearCookie('connect.sid');
    res.redirect('/signin'); 
  });
});





// Search Users
app.get('/search-users', async (req, res) => {
    const query = req.query.q;
    if (!query) return res.status(400).json([]);
    try {
        const users = await Users.find({
            $or: [
                { FName: { $regex: query, $options: 'i' } },
                { LName: { $regex: query, $options: 'i' } },
                { UserName: { $regex: query, $options: 'i' } }
            ]
        }); 
        res.json(users);
    } 
    catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

// New Message
app.post("/chat",async (req, res)=>{
    try{
        const NewMess = new Messages(req.body);
        await NewMess.save();
        res.status(201).send("New Message Added Successfuly")
    }
    catch(err){
        res.status(400).json({message : err.message})
    }
});

app.get("/chat/:conversationId", async (req, res) => {
  try {
    const messages = await Messages.find({ conversation_id: req.params.conversationId })
      .populate("sender_id", "UserName Email")
      .sort({ createdAt: 1 });

    res.render("chat", {
      messages,
      currentUserId: req.session.userId 
    });
  } catch (error) {
    res.status(500).send("Server Error");
  }
});



// Simple PATCH for Conversation
app.patch('/patchconvo/:conversationId',async (req, res) => {
    try {
        const { conversationId } = req.params;
        const updates = req.body;

        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({ error: "Invalid conversation ID" });
        }

        const updatedConversation = await Conversations.findByIdAndUpdate(
            conversationId,
            { $set: updates },
            { new: true }
        );

        if (!updatedConversation) {
            return res.status(404).json({ error: "Conversation not found" });
        }

        res.status(200).json({
            message: "Conversation updated successfully",
            conversation: updatedConversation
        });

    } catch (error) {
        console.error("Error updating conversation:", error);
        res.status(500).json({ error: "Server error" });
    }
});


// Simple PATCH for User
app.patch('/patchuser/:userId',async (req, res) => {
    try {
        const { userId } = req.params;
        const updates = req.body;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ error: "Invalid user ID" });
        }

        const updatedUser = await Users.findByIdAndUpdate(
            userId,
            { $set: updates },
            { new: true }
        ).select('-Password'); // Exclude password

        if (!updatedUser) {
            return res.status(404).json({ error: "User not found" });
        }

        res.status(200).json({
            message: "User updated successfully",
            user: updatedUser
        });

    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ error: "Server error" });
    }
});

app.patch('/deleteconvo/:id' , async(req,res)=> {
    try{
        const updates = req.body;
        const updatedUser = await Users.findByIdAndUpdate(
            req.params.id,
            { $pop : updates},
            { new: true }
        ).select('-Password'); 
        
        if (!updatedUser) {
            return res.status(404).json({ error: "User not found" });
        }

        res.status(200).json({
            message: "User updated successfully",
            user: updatedUser
        });
    }
    catch(err){

    }
});


app.post('/createconvo' , async (req, res) => {
    try {
        const { parties, convTypo = "single", convNameGroup = "" } = req.body;

        // Basic validation
        if (!parties || !Array.isArray(parties) || parties.length < 2) {
            return res.status(400).json({ 
                error: "A conversation must have at least 2 parties." 
            });
        }

        // Check if a conversation already exists between these parties (optional)
        const existingConvo = await Conversations.findOne({
            parties: { $all: parties },
            convTypo: "single" // Only check for single chats (not groups)
        });

        if (existingConvo) {
            return res.status(409).json({ 
                error: "Conversation already exists.",
                conversationId: existingConvo._id 
            });
        }

        // Create new conversation
        const newConversation = new Conversations({
            parties,
            convTypo,
            convNameGroup,
            messages: [],
            messagesCount: 0,
            deletedFor: []
        });

        await newConversation.save();

        res.status(201).json({
            message: "Conversation created successfully!",
            conversation: newConversation
        });

    } catch (error) {
        console.error("Error creating conversation:", error);
        res.status(500).json({ 
            error: "Server error",
            details: error.message 
        });
    }
});

app.patch('/addconversationtoUser/:userId' , async (req, res) => {
    try {
        const { userId } = req.params;
        const { conversations } = req.body;

        // Validate IDs


        // Update user
        const updatedUser = await Users.findByIdAndUpdate(
            userId,
            { $addToSet: { conversations: conversations } }, // $addToSet prevents duplicates
            { new: true }
        ).select('-Password');

        if (!updatedUser) {
            return res.status(404).json({ error: "User not found" });
        }

        res.status(200).json({
            message: "Conversation added to user successfully",
            user: updatedUser
        });

    } catch (error) {
        console.error("Error adding conversation:", error);
        res.status(500).json({ 
            error: "Server error",
            details: error.message 
        });
    }
});

app.listen(5000,()=>{
    console.log("API is Running Now...");
})

// copy-right @amrkhaled2025