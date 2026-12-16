import User from "../Model/User.js"
import bcrypt from "bcryptjs";
import { signUserToken } from "../middleware/auth.js";


export async function GetUser (req,res){
    try {
        const { Email, Password } = req.body;

        if (!Email || !Password) {
            return res.status(400).json({ message: "Email and password are both required." });
        }

        const user = await User.findOne({ Email: Email.trim() });

        if (!user) {
            return res.status(404).json({ message: "Email not found. Please signup first." });
        }

        const isMatch = user.Password
            ? await bcrypt.compare(Password, user.Password)
            : false;
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid password" });
        }

        res.json({
            message: "Login successful",
            token: signUserToken(user),
            user: { username: user.Username, email: user.Email },
        });

    }catch (error) {
        res.status(500).json({ message: `Login failed: ${error.message}` });
    }
}
