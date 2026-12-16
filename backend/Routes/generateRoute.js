import express from "express";
import { authenticate } from "../middleware/auth.js";
import { userGenerateLimiter } from "../middleware/rateLimiter.js";
import { generateImage } from "../controllers/generateController.js";

const router = express.Router();

// Auth first (the limit keys to the account), then the per-user meter, then the proxy.
router.use(authenticate);
router.use(userGenerateLimiter);
router.post("/", generateImage);

export default router;
