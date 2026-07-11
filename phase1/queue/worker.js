import bullmq from 'bullmq';
import { Worker } from 'bullmq';
import sendEmail from '../lib/sendEmail.js';
import Redis from 'ioredis';
const connection = new Redis("redis://localhost:6379",{
    maxRetriesPerRequest: null,
});
const worker = new Worker('emailQueue',async(job)=>{
    console.log('job started')
    const email=job.data.email;
    await sendEmail(email);
    console.log(`Sending email to ${email}`);
    console.log(`Job ${job.id} completed`);
},{connection});

export default worker;