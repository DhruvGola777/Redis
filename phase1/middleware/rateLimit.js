import {redis} from "../index.js";
const rateLimitter = async (req, res, next) => {
    const ip = req.ip;
    // Implementation for rate limiting
    const key = `rate-limit:${ip}`;
    const requests=await redis.incr(key);
    if (requests === 1) {
        await redis.expire(key, 60); // Set expiration time for the key to 60 seconds
    }
    if (requests > 5) {
        return res.status(429).json({ message: "Too many requests" });
    }
    next();
}
export default rateLimitter