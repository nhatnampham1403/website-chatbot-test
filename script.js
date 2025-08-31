class Chatbot {
    constructor() {
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.chatMessages = document.getElementById('chatMessages');
        
        // Fixed bot responses for different types of messages
        this.botResponses = {
            greetings: [
                "Hello! Welcome to the Macintosh experience.",
                "Greetings, user! System ready for interaction.",
                "Welcome to System 7.0. How may I assist you?",
                "Hello there! The Macintosh is at your service."
            ],
            questions: [
                "That's an interesting inquiry. Let me process that...",
                "I'd be happy to help with that request.",
                "Excellent question! Here's what I can tell you...",
                "I need more information to process that query."
            ],
            thanks: [
                "You're welcome! Is there anything else you need?",
                "My pleasure! The Macintosh is here to help.",
                "Glad I could assist! Ready for your next command.",
                "Anytime! That's what I'm here for."
            ],
            default: [
                "I'm processing your input. Please continue...",
                "That's interesting data. Tell me more.",
                "I'm here to assist with your computing needs.",
                "The Macintosh is ready for your next instruction."
            ]
        };
        
        this.initializeEventListeners();
        this.addWelcomeMessage();
    }
    
    initializeEventListeners() {
        // Send button click
        this.sendButton.addEventListener('click', () => this.sendMessage());
        
        // Enter key press
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // Input focus for better UX
        this.messageInput.addEventListener('focus', () => {
            this.messageInput.parentElement.style.boxShadow = '6px 6px 0 #000000';
            this.messageInput.parentElement.style.transform = 'translate(-2px, -2px)';
        });
        
        this.messageInput.addEventListener('blur', () => {
            this.messageInput.parentElement.style.boxShadow = '4px 4px 0 #000000';
            this.messageInput.parentElement.style.transform = 'translate(0, 0)';
        });
    }
    
    addWelcomeMessage() {
        const welcomeMessage = {
            type: 'bot',
            content: "Welcome to Macintosh System 7.0. I'm your digital assistant, ready to help you with any questions or tasks. How may I be of service today?"
        };
        this.addMessage(welcomeMessage);
    }
    
    sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message) return;
        
        // Add user message
        this.addMessage({
            type: 'user',
            content: message
        });
        
        // Clear input
        this.messageInput.value = '';
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Simulate bot thinking time
        setTimeout(() => {
            this.hideTypingIndicator();
            this.generateBotResponse(message);
        }, 1000 + Math.random() * 1000); // Random delay between 1-2 seconds
    }
    
    generateBotResponse(userMessage) {
        const lowerMessage = userMessage.toLowerCase();
        let responseType = 'default';
        
        // Simple keyword matching for response selection
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
            responseType = 'greetings';
        } else if (lowerMessage.includes('?') || lowerMessage.includes('what') || lowerMessage.includes('how') || lowerMessage.includes('why')) {
            responseType = 'questions';
        } else if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
            responseType = 'thanks';
        }
        
        // Get random response from appropriate category
        const responses = this.botResponses[responseType];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        // Add bot response
        this.addMessage({
            type: 'bot',
            content: randomResponse
        });
    }
    
    addMessage(messageData) {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${messageData.type}`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.textContent = messageData.type === 'user' ? '◉' : '◉';
        
        const content = document.createElement('div');
        content.className = 'message-content';
        content.textContent = messageData.content;
        
        messageElement.appendChild(avatar);
        messageElement.appendChild(content);
        
        this.chatMessages.appendChild(messageElement);
        
        // Scroll to bottom
        this.scrollToBottom();
        
        // Add some personality with slight delays for multiple messages
        if (messageData.type === 'bot') {
            messageElement.style.animationDelay = '0.1s';
        }
    }
    
    showTypingIndicator() {
        const typingElement = document.createElement('div');
        typingElement.className = 'message bot';
        typingElement.id = 'typingIndicator';
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.textContent = '◉';
        
        const typingContent = document.createElement('div');
        typingContent.className = 'typing-indicator';
        typingContent.innerHTML = `
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        `;
        
        typingElement.appendChild(avatar);
        typingElement.appendChild(typingContent);
        
        this.chatMessages.appendChild(typingElement);
        this.scrollToBottom();
    }
    
    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }
    
    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
    
    // Utility method to add custom bot responses
    addCustomResponse(category, responses) {
        if (Array.isArray(responses)) {
            this.botResponses[category] = responses;
        }
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const chatbot = new Chatbot();
    
    // Example of adding custom responses
    chatbot.addCustomResponse('system', [
        "System resources are optimal.",
        "Memory allocation successful.",
        "Disk space available: 1.44MB",
        "Ready for next command."
    ]);
    
    // Make chatbot globally accessible for debugging
    window.chatbot = chatbot;
});
