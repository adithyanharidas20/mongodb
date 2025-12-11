// models/Post.js
// This file contains the Mongoose Schema and Model for Post

// Import mongoose
const mongoose = require('mongoose');

// Create a Schema for Post
// Schema defines the structure of documents in MongoDB
const postSchema = new mongoose.Schema({
  // Title field - stores the post title as a string
  title: {
    type: String,
    required: true,  // This field is mandatory
    trim: true       // Removes whitespace from both ends
  },
  
  // Content field - stores the post content as a string
  content: {
    type: String,
    required: true,  // This field is mandatory
    trim: true       // Removes whitespace from both ends
  }
}, {
  // Automatically add createdAt and updatedAt timestamps
  timestamps: true
});

// Create a Model from the Schema
// Model is a class used to construct documents
// 'Post' is the model name, MongoDB will create a collection named 'posts' (lowercase and plural)
const Post = mongoose.model('Post', postSchema);

// Export the Post model to use in other files
module.exports = Post;