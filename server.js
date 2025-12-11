// server.js
// Main Express server file with MongoDB integration

// Import required modules
const express = require('express');
const mongoose = require('mongoose');
const Post = require('posts-api\models\Post.js');

// Initialize Express app
const app = express();
const PORT = 5000;

// Middleware to parse JSON request bodies
app.use(express.json());

// MongoDB connection string
// IMPORTANT: Replace this with your own MongoDB connection string
// For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/postsdb
// For Local MongoDB: mongodb://localhost:27017/postsdb
const MONGODB_URI = 'mongodb://localhost:27017/postsdb';

// Connect to MongoDB using mongoose
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB successfully!');
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
  });

// Root endpoint - Welcome message
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Posts API',
    endpoints: {
      getAllPosts: 'GET /getPosts',
      addPost: 'POST /addPosts',
      deletePost: 'DELETE /delPosts',
      updatePost: 'PATCH /post/:id'
    }
  });
});

// ============================================
// GET ENDPOINT - Get all posts
// ============================================
// Route: /getPosts
// Method: GET
// Description: Retrieves all posts from MongoDB
app.get('/getPosts', async (req, res) => {
  try {
    // Find all posts in the database using find() method
    // find() without parameters returns all documents
    const posts = await Post.find();
    
    // Send success response with all posts
    res.status(200).json({
      success: true,
      count: posts.length,
      data: posts
    });
  } catch (error) {
    // Handle any errors that occur
    res.status(500).json({
      success: false,
      message: 'Error fetching posts',
      error: error.message
    });
  }
});

// ============================================
// POST ENDPOINT - Add a new post
// ============================================
// Route: /addPosts
// Method: POST
// Description: Creates and saves a new post to MongoDB
// Body: { title: string, content: string }
app.post('/addPosts', async (req, res) => {
  try {
    // Extract title and content from request body
    const { title, content } = req.body;
    
    // Validate that both fields are provided
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Both title and content are required'
      });
    }
    
    // Create a new Post instance
    const newPost = new Post({
      title: title,
      content: content
    });
    
    // Save the post to MongoDB using save() method
    const savedPost = await newPost.save();
    
    // Send success response with the saved post
    res.status(201).json({
      success: true,
      message: 'Post added successfully',
      data: savedPost
    });
  } catch (error) {
    // Handle any errors that occur
    res.status(500).json({
      success: false,
      message: 'Error adding post',
      error: error.message
    });
  }
});

// ============================================
// DELETE ENDPOINT - Delete a post
// ============================================
// Route: /delPosts
// Method: DELETE
// Description: Deletes a post from MongoDB by ID
// Body: { id: string }
app.delete('/delPosts', async (req, res) => {
  try {
    // Get the post ID from request body
    const { id } = req.body;
    
    // Validate that ID is provided
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Post ID is required'
      });
    }
    
    // Find and delete the post by ID using findByIdAndDelete() method
    const deletedPost = await Post.findByIdAndDelete(id);
    
    // Check if post was found and deleted
    if (!deletedPost) {
      return res.status(404).json({
        success: false,
        message: 'Post not found with the given ID'
      });
    }
    
    // Send success response with deleted post info
    res.status(200).json({
      success: true,
      message: 'Post deleted successfully',
      data: deletedPost
    });
  } catch (error) {
    // Handle any errors (e.g., invalid ID format)
    res.status(500).json({
      success: false,
      message: 'Error deleting post',
      error: error.message
    });
  }
});

// ============================================
// PATCH ENDPOINT - Update a post
// ============================================
// Route: /post/:id
// Method: PATCH
// Description: Updates a specific post by ID
// Params: id (in URL)
// Body: { title?: string, content?: string }
app.patch('/post/:id', async (req, res) => {
  try {
    // Get the post ID from URL parameters
    const { id } = req.params;
    
    // Get update data from request body
    const { title, content } = req.body;
    
    // Create an object with fields to update
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    
    // Check if there's anything to update
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title or content to update'
      });
    }
    
    // Find and update the post by ID
    // { new: true } returns the updated document
    // { runValidators: true } runs schema validations on update
    const updatedPost = await Post.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
    
    // Check if post was found
    if (!updatedPost) {
      return res.status(404).json({
        success: false,
        message: 'Post not found with the given ID'
      });
    }
    
    // Send success response with updated post
    res.status(200).json({
      success: true,
      message: 'Post updated successfully',
      data: updatedPost
    });
  } catch (error) {
    // Handle any errors (e.g., invalid ID format)
    res.status(500).json({
      success: false,
      message: 'Error updating post',
      error: error.message
    });
  }
});

// Handle 404 - Route not found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📝 API Endpoints:`);
  console.log(`   GET    http://localhost:${PORT}/getPosts`);
  console.log(`   POST   http://localhost:${PORT}/addPosts`);
  console.log(`   DELETE http://localhost:${PORT}/delPosts`);
  console.log(`   PATCH  http://localhost:${PORT}/post/:id`);
});