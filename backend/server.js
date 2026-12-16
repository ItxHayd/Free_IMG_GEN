import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import signUpRoute from './Routes/signUpRoute.js';
import LogInRoute from  './Routes/LogInRoute.js'
import googleAuthRoute from './Routes/googleAuthRoute.js'
import generateRoute from './Routes/generateRoute.js'
import { authLimiter } from "./middleware/rateLimiter.js";
import { connectDB } from "./DataBase/db.js";

dotenv.config();

const PORT = process.env.PORT || '5001';
const app = express();

//Middleware
app.use(cors());
app.use(express.json());

// The login and signup routes carry a per-IP cap; generation rate-limits
// per-user inside its own route, so nothing here needs a global limiter.
app.use('/api/signup', authLimiter, signUpRoute);
app.use('/api/login', authLimiter, LogInRoute);
app.use('/api/google', googleAuthRoute);
app.use('/api/generate', generateRoute);

connectDB().then(()=>{
    app.listen(PORT,()=>{
    console.log(`Server listening on port ${PORT}`)
    })
});
