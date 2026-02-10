const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect('mongodb+srv://svkunalpatil_db_user:codecollab@codecollabcluster.a3ct6zw.mongodb.net/codecollab_db?retryWrites=true&w=majority');
        console.log('Connected to MongoDB...');
    } catch (err) {
        console.error('Could not connect to MongoDB...', err);
    }
};

module.exports = connectDB;

// const mongoose = require("mongoose");
// const MONGO_URL = 'mongodb+srv://svkunalpatil_db_user:codecollab@codecollabcluster.a3ct6zw.mongodb.net/?appName=CodeCollabCluster'; // e.g. mongodb+srv://user:pass@cluster/db

// async function testMongoDBConnection() {
//   try {
//     console.log("Attempting MongoDB connection...");

//     await mongoose.connect(MONGO_URL, {
//       useNewUrlParser: true,
//       useUnifiedTopology: true,
//       serverSelectionTimeoutMS: 5000, // Fail fast if unreachable
//     });

//     console.log("MongoDB connection successful");

//     // Optional: check DB name
//     console.log("Connected DB:", mongoose.connection.name);

//   } catch (error) {
//     console.error("MongoDB connection failed");
//     console.error("Reason:", error.message);
//   } finally {
//     await mongoose.disconnect();
//     process.exit(0);
//   }
// }

// testMongoDBConnection();
