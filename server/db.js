const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Setup Sequelize connection
// Ideally, use environment variables for DB_NAME, DB_USER, DB_PASSWORD
const sequelize = new Sequelize(
    process.env.DB_NAME || 'youtubeLink',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || '',
    {
        host: 'localhost',
        dialect: 'postgres',
        logging: false, // Set to console.log to see SQL queries
    }
);

// Define User Model
const User = sequelize.define('User', {
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    }
});

// Define Note Model
const Note = sequelize.define('Note', {
    videoTitle: {
        type: DataTypes.STRING,
        allowNull: true
    },
    videoUrl: {
        type: DataTypes.STRING,
        allowNull: false
    },
    summary: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    transcript: { // Optional: save transcript too if desired
        type: DataTypes.TEXT,
        allowNull: true
    },
    chatHistory: {
        type: DataTypes.JSONB,
        allowNull: true
    }
    // You might want to add a 'personalNote' field later
});

// Relationships
User.hasMany(Note, { foreignKey: 'userId', onDelete: 'CASCADE' });
Note.belongsTo(User, { foreignKey: 'userId' });

module.exports = { sequelize, User, Note };
