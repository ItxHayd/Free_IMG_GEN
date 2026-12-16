import jwt from "jsonwebtoken";
import User from "../Model/User.js";

/**
 * The signing secret comes from env only — no hardcoded fallback, so a
 * deploy that forgets it fails loudly instead of minting tokens anyone can forge.
 */
function secret() {
    const value = process.env.JWT_SECRET;
    if (!value) {
        throw new Error("JWT_SECRET is not set in the environment.");
    }
    return value;
}

export function signUserToken(user) {
    return jwt.sign({ id: user._id }, secret(), { expiresIn: "7d" });
}

/** Verifies a Bearer token and attaches the user document to req. */
export async function authenticate(req, res, next) {
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
        return res.status(401).json({ message: "No session token supplied." });
    }

    try {
        const payload = jwt.verify(token, secret());
        const user = await User.findById(payload.id);
        if (!user) {
            return res.status(401).json({ message: "This session belongs to a deleted account." });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Your session has expired. Log in again." });
    }
}
