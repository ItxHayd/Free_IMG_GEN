import express from "express";
import { exchangeGoogleCredential } from "../controllers/googleAuth.js";

const router = express.Router();

router.post("/", exchangeGoogleCredential);

export default router;
