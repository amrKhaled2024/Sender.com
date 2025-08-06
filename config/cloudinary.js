const cloudinary = require('cloudinary').v2;
require('dotenv').config();

cloudinary.config({
    cloud_name : process.env.CLOUDINARY_CLOUD_NAME,
    secure : true,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const cloudURL = cloudinary.url('VIOLET_BACK_rbbrig', {
    transformation : [
        {
            quality : "auto"
        },
        {
            fetch_format : "auto"
        }
    ]
});
console.log(cloudURL)
module.exports = cloudinary;