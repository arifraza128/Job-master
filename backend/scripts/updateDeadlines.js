const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Job = require('../models/Job');
const Competition = require('../models/Competition');
const Event = require('../models/Event');
const ProblemStatement = require('../models/ProblemStatement');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/job-master');
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        return true;
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        process.exit(1);
    }
};

const getRandomFutureDate = (daysMin = 5, daysMax = 30) => {
    const date = new Date();
    const randomDays = Math.floor(Math.random() * (daysMax - daysMin + 1)) + daysMin;
    date.setDate(date.getDate() + randomDays);
    return date;
};

const formatDate = (date) => {
    return date.toISOString().split('T')[0];
};

const updateDeadlines = async () => {
    await connectDB();

    try {
        // Update Jobs
        const jobs = await Job.find({});
        console.log(`🔍 Found ${jobs.length} jobs.`);
        for (const job of jobs) {
            if (Math.random() > 0.3) { // 70% chance to update
                const newDeadline = getRandomFutureDate();
                await Job.findByIdAndUpdate(job._id, { deadline: newDeadline });
                console.log(`   Updated Job: ${job.title} -> ${newDeadline.toDateString()}`);
            }
        }

        // Update Competitions
        const comps = await Competition.find({});
        console.log(`🔍 Found ${comps.length} competitions.`);
        for (const comp of comps) {
            if (Math.random() > 0.3) {
                const newDeadline = getRandomFutureDate();
                await Competition.findByIdAndUpdate(comp._id, { deadline: newDeadline });
                console.log(`   Updated Competition: ${comp.title} -> ${newDeadline.toDateString()}`);
            }
        }

        // Update Events
        const events = await Event.find({});
        console.log(`🔍 Found ${events.length} events.`);
        for (const event of events) {
            if (Math.random() > 0.3) {
                const newDate = getRandomFutureDate();
                const dateStr = formatDate(newDate);
                await Event.findByIdAndUpdate(event._id, { date: dateStr });
                console.log(`   Updated Event: ${event.title} -> ${dateStr}`);
            }
        }

        // Update Problem Statements
        const problemStatements = await ProblemStatement.find({});
        console.log(`🔍 Found ${problemStatements.length} problem statements.`);
        for (const ps of problemStatements) {
            if (Math.random() > 0.3) {
                const newDeadline = getRandomFutureDate();
                await ProblemStatement.findByIdAndUpdate(ps._id, { deadline: newDeadline });
                console.log(`   Updated Problem Statement: ${ps.title} -> ${newDeadline.toDateString()}`);
            }
        }

        console.log('✅ All deadlines randomization complete!');
    } catch (error) {
        console.error('❌ Error updating deadlines:', error);
    } finally {
        mongoose.connection.close();
    }
};

updateDeadlines();
