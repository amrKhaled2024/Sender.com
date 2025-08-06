const bcrypt = require('bcrypt');

const Users = require('../Models/user.model.js');
const Conversations = require('../Models/conversation.model.js');
const Messages = require('../Models/message.model.js');
const ChatBot = require('../Models/chatbot.model.js');

const mongoose = require('mongoose');


exports.PostSignIn = async (req, res) => {
    try {
        const { email, password, keepSignedIn } = req.body;

        const existingUser = await Users.findOne({ Email: email });
        if (!existingUser) {
            return res.status(400).redirect('/signin?message=User%20not%20found&&newUser=0');
            // return res.render('signin', { Err: 'User not found' });
        }

        const isMatch = await bcrypt.compare(password, existingUser.Password);
        if (!isMatch) {
            return res.status(400).redirect('/signin?message=Invalid%20Password&&newUser=0');
            // return res.render('signin', { Err: 'Invalid Password' });
        }

        req.session.userId = existingUser._id;

        if (keepSignedIn) {
            req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
        } else {
            req.session.cookie.maxAge = 60 * 60 * 1000; // 1 hour
        }
        const message = req.query.message;
        res.redirect('/chat');

    } catch (error) {
        console.error('Signin error:', error);
        res.status(500).redirect('/signin?message=Server%20Error&&newUser=0')
        // res.status(500).render('signin', { Err: 'Server Error' });
    }
};

exports.PostSignUp = async (req, res) => {
    try {
        const {
            fname,
            sname,
            phone,
            email,
            password,
            confirmpassword,
            ['country-code']: countryCode
        } = req.body;

        const fullPhone = `${countryCode} ${phone}`;
        if (password !== confirmpassword) {
            return res.status(400).redirect('/signup?message=Please%20Confirm%20Password%20Correctely');
            // return res.status(400).render('signin', { Err: 'Please Confirm Password Correctely' });
        }

        const existingUser = await Users.findOne({ Email: email });
        if (existingUser) {
            return res.status(400).redirect('/signup?message=Email%20already%20registered');
            // return res.status(400).render('signin', { Err: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const convId = new mongoose.Types.ObjectId();
        const botId = new mongoose.Types.ObjectId();

        const newUser = new Users({
            FName: fname,
            LName: sname,
            UserName: `${fname.toLowerCase()}.${sname.toLowerCase()}`, 
            Password: hashedPassword,
            Email: email,
            PhoneNumber: fullPhone,
            conversations: [convId],
            MyChatBot : botId
        });

        const newChatBot = new ChatBot({
            _id: botId,
            MyBoss: newUser._id,
            MyConv: [convId]
        });

        const newConv = new Conversations({
            _id: convId,
            parties: [newUser._id, botId],
            convTypo: "ChatBot"
        });

        await newUser.save();
        await newChatBot.save();
        await newConv.save();
        
        res.status(201).redirect('/signin?message=congratulation%20New%20User&&newuser=1');
    } catch (error) {
        console.error(error);
        res.status(500).redirect('/signup?message=Server%20Error');
        // res.status(500).render('Signin', { Err: 'Server Error' });
    }
};

exports.GetSignIn = (req, res) => {
    const message = req.query.message;
    const newuserMess = req.query.newuser;
    
    res.render('Signin', 
    { 
        Err: message , 
        newUser: newuserMess == 1 ? 1 : 0
    });
};

exports.GetSignUp = (req, res) => {
    const message = req.query.message;
    const newuserMess = req.query.newuser;
    res.render('Signin', 
    { 
        Err: message , 
        newUser: newuserMess == 1 ? 1 : 0
    });
    // res.render('Signin', { Err: null }); 
};