import User from "../Model/User.js"
import bcrypt from "bcryptjs"
import { signUserToken } from "../middleware/auth.js"


export async function CreateUser (req,res){
    try {
        const {Username,Email,Password} = req.body;

        if (!Username || !Email || !Password) {
            return res.status(400).json({ message: "Name, email, and password are all required." });
        }

        const existingUser = await User.findOne({ Email: Email.trim() });

        if (existingUser) {
        return res.status(409).json({ message: "Email is already registered" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(Password, 10);

        // Create user, then hand back a session so the new account lands in the studio.
        const newUser = new User({
            Username: Username.trim(),
            Email: Email.trim(),
            Password: hashedPassword,
        });

        await newUser.save();
        res.status(201).json({
            message: "Account created",
            token: signUserToken(newUser),
            user: { username: newUser.Username, email: newUser.Email },
        });
    } catch (error) {
        res.status(500).json({ message: `Account creation failed: ${error.message}` });
    }
}
