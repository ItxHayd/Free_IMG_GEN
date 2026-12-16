import User from "../Model/User.js";
import { signUserToken } from "../middleware/auth.js";

// Same source the browser reads, so one client id keeps both sides in step.
function googleClientId() {
    return process.env.GOOGLE_CLIENT_ID || process.env.VITE_CLINET_ID;
}

/**
 * Exchanges the ID token from @react-oauth/google for our own JWT.
 * The token is verified against Google's tokeninfo endpoint server-side,
 * which means the browser can never mint a session by itself.
 */
export async function exchangeGoogleCredential(req, res) {
    const { credential } = req.body ?? {};
    if (!credential || typeof credential !== "string") {
        return res.status(400).json({ message: "A Google credential is required." });
    }

    const clientId = googleClientId();
    if (!clientId) {
        return res.status(500).json({
            message: "Google sign-in is not configured on the server. Set GOOGLE_CLIENT_ID.",
        });
    }

    let claims;
    try {
        const lookup = await fetch(
            `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
        );
        if (!lookup.ok) {
            return res.status(401).json({ message: "Google did not accept that sign-in." });
        }
        claims = await lookup.json();
    } catch {
        return res.status(502).json({ message: "Could not reach Google. Try again." });
    }

    // The token must be issued to this app and carry an email; sub is Google's stable user id.
    if (claims.aud !== clientId || !claims.email || !claims.sub) {
        return res.status(401).json({ message: "That Google credential does not belong to this app." });
    }

    try {
        const existing = await User.findOne({ $or: [{ googleId: claims.sub }, { Email: claims.email }] });
        const user = existing ?? await User.create({
            Username: claims.name?.trim() || claims.email.split("@")[0],
            Email: claims.email,
            googleId: claims.sub,
        });

        res.json({
            token: signUserToken(user),
            user: { username: user.Username, email: user.Email },
        });
    } catch (error) {
        res.status(500).json({ message: `Sign-in failed: ${error.message}` });
    }
}
