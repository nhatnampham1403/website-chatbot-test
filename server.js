const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Initialize Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Generate a unique session ID
function generateSessionId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Initialize conversation for a session in Supabase
async function initializeConversation(sessionId) {
  try {
    // Check if conversation already exists
    const { data: existingConversation, error: fetchError } = await supabase
      .from('conversations')
      .select('*')
      .eq('conversation_id', sessionId)
      .single();

    if (existingConversation) {
      return existingConversation;
    }

    // Create new conversation
    const initialMessages = [
      {
        role: "system",
        content: "You are a Macintosh System 7.0 assistant with a retro computing personality. You should respond in a style that reflects the classic Macintosh era - helpful, professional, but with that distinctive 90s computer aesthetic. Keep responses concise but informative, and maintain the vintage computing theme."
      }
    ];

    const { data: newConversation, error: insertError } = await supabase
      .from('conversations')
      .insert({
        conversation_id: sessionId,
        messages: initialMessages,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (insertError) {
      throw insertError;
    }

    return newConversation;
  } catch (error) {
    console.error('Error initializing conversation:', error);
    throw error;
  }
}

// Update conversation messages in Supabase
async function updateConversationMessages(sessionId, messages) {
  try {
    const { error } = await supabase
      .from('conversations')
      .update({ 
        messages: messages,
        created_at: new Date().toISOString()
      })
      .eq('conversation_id', sessionId);

    if (error) {
      throw error;
    }
  } catch (error) {
    console.error('Error updating conversation messages:', error);
    throw error;
  }
}

// Get conversation from Supabase
async function getConversation(sessionId) {
  try {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('conversation_id', sessionId)
      .single();

    if (error) {
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error getting conversation:', error);
    throw error;
  }
}

// Delete conversation from Supabase
async function deleteConversation(sessionId) {
  try {
    const { error } = await supabase
      .from('conversations')
      .delete()
      .eq('conversation_id', sessionId);

    if (error) {
      throw error;
    }
  } catch (error) {
    console.error('Error deleting conversation:', error);
    throw error;
  }
}

// Get all conversations from Supabase
async function getAllConversations() {
  try {
    const { data, error } = await supabase
      .from('conversations')
      .select('id, conversation_id, messages, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error getting all conversations:', error);
    throw error;
  }
}

// API endpoint to send message and get response
app.post('/api/chat', async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Generate session ID if not provided
    const currentSessionId = sessionId || generateSessionId();
    
    // Initialize conversation for this session
    const conversation = await initializeConversation(currentSessionId);
    
    // Add user message to conversation
    const updatedMessages = [...conversation.messages, {
      role: "user",
      content: message
    }];
    
    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: updatedMessages,
      max_tokens: 500,
      temperature: 0.7,
    });
    
    const botResponse = completion.choices[0].message.content;
    
    // Add bot response to conversation
    const finalMessages = [...updatedMessages, {
      role: "assistant",
      content: botResponse
    }];
    
    // Update conversation in Supabase
    await updateConversationMessages(currentSessionId, finalMessages);
    
    // Return response with session ID
    res.json({
      response: botResponse,
      sessionId: currentSessionId,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Error processing chat message:', error);
    
    // Handle different types of errors
    if (error.code === 'insufficient_quota') {
      return res.status(402).json({ 
        error: 'OpenAI API quota exceeded. Please check your billing.' 
      });
    } else if (error.code === 'invalid_api_key') {
      return res.status(401).json({ 
        error: 'Invalid OpenAI API key. Please check your configuration.' 
      });
    } else if (error.code === 'PGRST116') {
      return res.status(404).json({ 
        error: 'Database connection error. Please check your Supabase configuration.' 
      });
    } else {
      return res.status(500).json({ 
        error: 'Internal server error. Please try again later.' 
      });
    }
  }
});

// API endpoint to get conversation history
app.get('/api/conversation/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const conversation = await getConversation(sessionId);
    
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    
    res.json({
      sessionId: conversation.conversation_id,
      messages: conversation.messages,
      createdAt: conversation.created_at,
      id: conversation.id
    });
  } catch (error) {
    console.error('Error getting conversation:', error);
    res.status(500).json({ error: 'Failed to retrieve conversation' });
  }
});

// API endpoint to clear conversation
app.delete('/api/conversation/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    await deleteConversation(sessionId);
    res.json({ message: 'Conversation cleared successfully' });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({ error: 'Failed to delete conversation' });
  }
});

// API endpoint to get all active sessions (for debugging)
app.get('/api/sessions', async (req, res) => {
  try {
    const conversations = await getAllConversations();
    const sessions = conversations.map(conv => ({
      sessionId: conv.conversation_id,
      messageCount: conv.messages ? conv.messages.length : 0,
      createdAt: conv.created_at,
      id: conv.id
    }));
    
    res.json({ sessions });
  } catch (error) {
    console.error('Error getting sessions:', error);
    res.status(500).json({ error: 'Failed to retrieve sessions' });
  }
});

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const conversations = await getAllConversations();
    res.json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      activeSessions: conversations.length,
      database: 'Supabase'
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'ERROR', 
      timestamp: new Date().toISOString(),
      error: 'Database connection failed'
    });
  }
});

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Macintosh Chatbot Server running on port ${PORT}`);
  console.log(`📱 Open http://localhost:${PORT} to use the chatbot`);
  console.log(`🔑 Make sure to set your OPENAI_API_KEY in the .env file`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server gracefully...');
  process.exit(0);
});

module.exports = app;
