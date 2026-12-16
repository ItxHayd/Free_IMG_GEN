import mongoose from "mongoose";


const UserSchema = new mongoose.Schema({
    Username:{
        type:String,
        required:true,
    },
    Email:{
        type:String,
        required:true,
    },
    // Optional: Google accounts have no password, so the field stays open.
    Password:{
        type:String,
    },
    // Google's stable user id (the "sub" claim) for credential-matched logins.
    googleId:{
        type:String,
        index:true,
    }
    
},{timestamps:true});

const User = mongoose.model("User",UserSchema);

export default User;
