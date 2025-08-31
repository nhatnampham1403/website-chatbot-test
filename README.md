# Web Chatbot

A modern, responsive web chatbot built with vanilla HTML, CSS, and JavaScript. Features a beautiful UI with smooth animations and fixed bot responses.

## Features

- 🎨 **Modern Design**: Clean, gradient-based UI with smooth animations
- 📱 **Responsive**: Works perfectly on desktop and mobile devices
- 🤖 **Smart Responses**: Context-aware responses based on message content
- ⌨️ **Keyboard Support**: Send messages with Enter key
- 💬 **Real-time Chat**: Instant message display with typing indicators
- 🎭 **Personality**: Different response categories (greetings, questions, thanks, etc.)

## Files

- `index.html` - Main HTML structure
- `styles.css` - Modern CSS styling with gradients and animations
- `script.js` - Chatbot functionality and logic
- `README.md` - This documentation file

## How to Use

1. **Open the chatbot**: Simply open `index.html` in any modern web browser
2. **Start chatting**: Type your message in the input field
3. **Send messages**: Click the send button or press Enter
4. **View responses**: The bot will respond with contextually appropriate messages

## Response Categories

The chatbot recognizes different types of messages and responds accordingly:

- **Greetings**: "hello", "hi", "hey" → Friendly welcome messages
- **Questions**: Messages with "?", "what", "how", "why" → Helpful responses
- **Thanks**: "thank", "thanks" → Appreciative responses
- **Default**: All other messages → General conversational responses

## Customization

You can easily customize the bot responses by modifying the `botResponses` object in `script.js`:

```javascript
// Add new response categories
chatbot.addCustomResponse('jokes', [
    "Your joke here",
    "Another joke here"
]);
```

## Browser Compatibility

- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Mobile browsers

## No Dependencies

This chatbot is built with pure vanilla technologies:
- No frameworks required
- No build process needed
- No external dependencies
- Works offline

## Future Enhancements

- Integration with AI APIs for dynamic responses
- User authentication and chat history
- File sharing capabilities
- Voice input/output
- Multi-language support

## License

This project is open source and available under the MIT License.
