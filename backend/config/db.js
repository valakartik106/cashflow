const mongoose = require("mongoose")

let connectionPromise

const connectDB = () => {
    if (mongoose.connection.readyState === 1) {
        return Promise.resolve(mongoose.connection)
    }

    if (!connectionPromise) {
        if (!process.env.MONGO_URI) {
            return Promise.reject(new Error("MONGO_URI is not configured"))
        }

        connectionPromise = mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
        }).then(() => mongoose.connection).catch((error) => {
            connectionPromise = null
            throw error
        })
    }

    return connectionPromise
}

module.exports = connectDB;
