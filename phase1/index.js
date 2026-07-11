import express from "express";
import dotenv from "dotenv";
import connectDB from "./db/db.js";
import User from "./model/user.model.js";
import Redis from "ioredis";
import rateLimitter from "./middleware/rateLimit.js";
import sendEmail from "./lib/sendEmail.js";
import emailQueue from "./queue/queue.js";
dotenv.config();

const PORT = process.env.PORT || 5000;
const app = express();

export const redis = new Redis(process.env.REDIS_URL);

app.use(express.json());

app.get("/", (req, res) => {
    return res.status(200).json({ message: "Hello Redis" });
});

app.post("/create", async (req, res) => {
    const { name, email, password } = req.body;
    await redis.del("users"); // Invalidate the cache when a new user is created
    const user = await User.create({
        name,
        email,
        password
    })
    await emailQueue.add("sendEmail", { email: user.email }); // Add the email sending task to the queue
    return res.status(200).json({ message: "User created successfully", user })
});

app.get("/get", rateLimitter, async (req, res) => {
    const users = await User.find({});
    return res.status(200).json({ message: "Users fetched successfully", users })
});

app.get("/get-with-redis", async (req, res) => {
    const users = await redis.get("users");
    if (users) {
        return res.status(200).json({ message: "Users fetched from Redis", users: JSON.parse(users) });
    }
    //   return res.status(404).json({ message: "Users not found in Redis" });

    const usersFromDB = await User.find({});
    await redis.set("users", JSON.stringify(usersFromDB));
    return res.status(200).json({ message: "Users fetched from DB and stored in Redis", users: usersFromDB });
});

app.post("/send-otp", async (req, res) => {
    const { email } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await redis.set(`otp:${email}`, otp, "EX", 30);
    return res.status(200).json({ message: "OTP sent successfully", otp });
});

app.post("/verify-otp", async (req, res) => {
    const { email, otp } = req.body;
    const storedOtp = await redis.get(`otp:${email}`);
    if (storedOtp === otp) {
        await redis.del(`otp:${email}`); // Remove the OTP after successful verification
        return res.status(200).json({ message: "OTP verified successfully" });
    }
    return res.status(400).json({ message: "Invalid OTP" });
});



await connectDB();

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});