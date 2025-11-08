document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    const THINKING_BUBBLE_ID = 'thinking-bubble';

    /**
     * Appends a message to the chat box.
     * @param {string} sender - Who sent the message ('user' or 'bot').
     * @param {string} message - The message content.
     * @param {string|null} id - An optional ID for the message element.
     */
    const addMessageToChatBox = (sender, message, id = null) => {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', `${sender}-message`);
        messageElement.textContent = message;
        if (id) {
            messageElement.id = id;
        }
        chatBox.appendChild(messageElement);
        // Scroll to the bottom of the chat box
        chatBox.scrollTop = chatBox.scrollHeight;
    };

    /**
     * Handles the form submission to send a message to the chatbot API.
     * @param {Event} event - The form submission event.
     */
    const handleChatSubmit = async (event) => {
        event.preventDefault();
        const userMessage = userInput.value.trim();

        if (!userMessage) {
            return;
        }

        // 1. Add user's message to the chat box
        addMessageToChatBox('user', userMessage);

        // 2. Clear the input and show a "Thinking..." message
        userInput.value = '';
        addMessageToChatBox('bot', 'Thinking...', THINKING_BUBBLE_ID);

        try {
            // 3. Send the user's message to the backend API
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    messages: [{ role: 'user', text: userMessage }]
                }),
            });

            const thinkingBubble = document.getElementById(THINKING_BUBBLE_ID);

            if (!response.ok) {
                // Handle HTTP errors (e.g., 404, 500)
                if (thinkingBubble) {
                    thinkingBubble.textContent = 'Failed to get response from server.';
                }
                console.error('Server error:', response.status, response.statusText);
                return;
            }

            const data = await response.json();

            // 4. Replace "Thinking..." with the AI's reply
            if (thinkingBubble) {
                if (data && data.result) {
                    thinkingBubble.textContent = data.result;
                } else {
                    thinkingBubble.textContent = 'Sorry, no response received.';
                }
                // The bubble is no longer "thinking", so remove the ID
                thinkingBubble.removeAttribute('id');
            }

        } catch (error) {
            // Handle network errors or issues with the fetch itself
            const thinkingBubble = document.getElementById(THINKING_BUBBLE_ID);
            if (thinkingBubble) {
                thinkingBubble.textContent = 'Failed to get response from server.';
                thinkingBubble.removeAttribute('id');
            }
            console.error('Fetch error:', error);
        } finally {
            // Re-focus the input for the next message
            userInput.focus();
        }
    };

    chatForm.addEventListener('submit', handleChatSubmit);
});
