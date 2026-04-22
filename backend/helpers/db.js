const mongoose = require('mongoose');

async function connectDB() {
  await mongoose.connect('mongodb://127.0.0.1:27017/mern_stack_app', {
    serverSelectionTimeoutMS: 5000,
  });
  console.log('MongoDB connected successfully');
}

module.exports = connectDB;
