// --- src/components/ProductModal.jsx ---
import { useState, useEffect, useRef } from 'react';
// The useCart hook is not used directly inside ProductModal anymore for adding to cart,
// as the handleAddToCart prop is now passed from the parent component (MainContent).
// import { useCart } from '../hooks/useCart'; // This import is correctly commented out as per your previous instruction

// ProductModal component for detailed product view and AI chatbot
// It now accepts 'onAddToCart' as a prop to handle adding items to the cart.
export const ProductModal = ({ product, onClose, onAddToCart }) => {
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  // Removed generatedImageUrl state as image generation is no longer active and not desired
  const [isLoading, setIsLoading] = useState(false);
  const chatHistoryRef = useRef(null);
  const [showChat, setShowChat] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [showNotification, setShowNotification] = useState(false); // State for cart notification

  // Define suggested questions for the AI assistant
  const suggestedQuestions = [
    `What occasions is this ${product.productName} suitable for?`, // New suggested question for suitability
    `What are the key features of ${product.productName}?`,
    `What materials is ${product.productName} made of?`,
  ];

  // If product has colors, add a specific color question
  if (product.colors && product.colors.length > 0) {
      suggestedQuestions.unshift(`What colors are available for ${product.productName}?`);
  }


  // Scroll to the bottom of the chat history whenever it updates
  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [chatHistory]);

  // Handle adding product to cart from the modal
  const handleAddToCartFromModal = () => {
    onAddToCart(product, quantity); // Use the passed onAddToCart prop
    setShowNotification(true);
    // Hide notification after 3 seconds
    setTimeout(() => {
      setShowNotification(false);
    }, 3000);
  };

  // Function to handle sending a chat message and triggering AI responses (text only)
  const handleSendMessage = async (messageText) => { // Now accepts messageText directly
    if (!messageText.trim()) return;

    const userMessage = messageText;
    setChatInput(''); // Clear input field immediately
    setChatHistory((prev) => [...prev, { sender: 'user', text: userMessage }]);
    setIsLoading(true); // Show loading indicator

    const apiKey = "AIzaSyD160lF2hCoSaifytvEeiTreg5d9fj49dg"; // Canvas will provide this API key

    try {
      let botResponseText = "";
      const userLowerMessage = userMessage.toLowerCase();

      // Check for basic greetings first
      if (userLowerMessage === 'hi' || userLowerMessage === 'hello' || userLowerMessage === 'hey') {
        botResponseText = `Hello there! I'm your AI product assistant for the "${product.productName}". How can I help you today?`;
      } else if (userLowerMessage.includes('color') || userLowerMessage.includes('available') || userLowerMessage.includes('what colors')) {
          // Ensure product.colors exists and is an array, map to lowercase for consistent matching
          const availableColors = Array.isArray(product.colors) ? product.colors.map(c => c.toLowerCase()) : [];
          if (availableColors.length > 0) {
            botResponseText = `This ${product.productName} is available in: ${availableColors.join(', ')}.`;
          } else {
            botResponseText = `Color information is not available for this product.`;
          }
      } else {
        // Fallback for general chat using Gemini API, now with product description context
        let conversationToSend = [];

        // Add product context as a guiding instruction at the start of the conversation for the LLM
        // This initial user-model turn establishes the AI's role and the product data it has access to.
        conversationToSend.push({
            role: "user",
            parts: [{ text: `You are an AI assistant providing information about a product. The product you are assisting with is "${product.productName}". Its description is: "${product.description}". Your responses should primarily be based on this description. If you cannot find the answer in the description, state that you don't have enough information.` }]
        });
        conversationToSend.push({
            role: "model",
            parts: [{ text: `Understood. I'm ready to answer questions about "${product.productName}" based on its description.` }]
        });

        // Append previous chat history to maintain conversational context
        chatHistory.forEach(msg => {
            conversationToSend.push({
                role: msg.sender === 'user' ? 'user' : 'model',
                parts: [{ text: msg.text }]
            });
        });

        // Add the current user message to the conversation
        conversationToSend.push({
            role: "user",
            parts: [{ text: userMessage }]
        });

        const payload = { contents: conversationToSend };
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-04-17:generateContent?key=${apiKey}`;

        const textResponse = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!textResponse.ok) {
            console.error('Gemini API text generation failed:', textResponse.status, textResponse.statusText);
            const errorBody = await textResponse.json();
            console.error('Error details:', errorBody);
            botResponseText = "Sorry, I didn't quite understand you there, could you ask something else? Try some of our suggested questions!";
        } else {
            const textResult = await textResponse.json();
            botResponseText = textResult.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't process that. Please ask a different question.";
        }
      }
      // Add the bot's text response to chat history
      setChatHistory((prev) => [...prev, { sender: 'bot', text: botResponseText }]);

    } catch (error) {
      console.error('Error during AI interaction:', error);
      setChatHistory((prev) => [...prev, { sender: 'bot', text: 'An unexpected error occurred during AI communication.' }]);
    } finally {
      setIsLoading(false); // Hide loading indicator
    }
  };


  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4 animate-fade-in" onClick={onClose}>
      <div
        className="relative bg-gray-800 rounded-lg shadow-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto transform scale-95 animate-scale-in"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the modal
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-100 transition-colors duration-200"
          aria-label="Close"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Product Image */}
          <div className="md:w-1/2 flex justify-center items-center">
            {/* Image source is always the original product image now */}
            <img
              src={product.productImage}
              alt={product.productName}
              className="w-full h-auto max-h-96 object-contain rounded-lg shadow-md"
              onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/600x400/333333/AAAAAA?text=Image+Error`; }}
            />
          </div>

          {/* Product Details and Add to Cart */}
          <div className="md:w-1/2 flex flex-col justify-between">
            <div>
              <h2 className="text-3xl font-extrabold text-gray-100 mb-2">{product.productName}</h2>
              <p className="text-gray-300 text-lg mb-4">{product.description}</p>
              <p className="text-4xl font-bold text-amber-400 mb-6">${product.price.toFixed(2)}</p>

              {/* Quantity Selector and Add to Cart Button */}
              <div className="flex items-center gap-4 mb-6">
                {/* Quantity control group */}
                <div className="flex items-center border border-gray-600 rounded-full overflow-hidden">
                  <button
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))} // Decrement button
                    className="bg-gray-700 hover:bg-gray-600 text-gray-100 font-semibold py-2 px-4 transition-colors duration-200 rounded-l-full"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    id="quantity"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    // Classes to hide the default spin buttons in most browsers
                    className="w-16 p-2 bg-gray-700 text-gray-100 text-center focus:outline-none focus:ring-0 appearance-none [-moz-appearance:textfield] [&::-webkit-outer-spin-button]:hidden [&::-webkit-inner-spin-button]:hidden"
                  />
                  <button
                    onClick={() => setQuantity((prev) => prev + 1)} // Increment button
                    className="bg-gray-700 hover:bg-gray-600 text-gray-100 font-semibold py-2 px-4 transition-colors duration-200 rounded-r-full"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart Button */}
                <button
                  onClick={handleAddToCartFromModal} // This button adds to cart from inside the modal
                  className="flex-grow bg-amber-500 hover:bg-amber-600 text-gray-900 font-semibold py-3 px-6 rounded-full transition-colors duration-200 shadow-lg flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
                  </svg>
                  Add to Cart
                </button>
              </div>
            </div>

            {/* Chatbot Toggle Button */}
            <div className="mt-4">
              <button
                onClick={() => setShowChat(!showChat)}
                className="w-full bg-gray-700 hover:bg-gray-600 text-gray-100 font-semibold py-3 px-6 rounded-full transition-colors duration-200 shadow-md flex items-center justify-center gap-2"
              >
                {showChat ? (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 18H9m6 0a3 3 0 110-6 3 3 0 010 6z"></path>
                    </svg>
                    Hide AI Assistant
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"></path>
                    </svg>
                    Chat with AI Assistant
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* AI Chatbot Interface */}
        {showChat && (
          <div className="mt-6 border-t border-gray-700 pt-6">
            <h3 className="text-2xl font-bold text-gray-100 mb-4">AI Product Assistant</h3>
            <div
              ref={chatHistoryRef}
              className="bg-gray-700 p-4 rounded-lg h-60 overflow-y-auto mb-4 custom-scrollbar"
            >
              {chatHistory.length === 0 ? (
                <p className="text-gray-400 text-center italic">Ask about the product, features, or anything else!</p>
              ) : (
                chatHistory.map((msg, index) => (
                  <div key={index} className={`mb-2 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                    <span className={`inline-block p-2 rounded-lg ${msg.sender === 'user' ? 'bg-amber-600 text-gray-900' : 'bg-gray-600 text-gray-100'}`}>
                      {msg.text}
                    </span>
                  </div>
                ))
              )}
              {isLoading && (
                <div className="text-center text-gray-400">
                  <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-6 w-6 mb-2 mx-auto"></div>
                  Thinking...
                </div>
              )}
            </div>

            {/* Suggested Questions Buttons */}
            <div className="flex flex-wrap gap-2 mb-4">
                {suggestedQuestions.map((question, index) => (
                    <button
                        key={index}
                        onClick={() => handleSendMessage(question)}
                        className="bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm py-2 px-4 rounded-full transition-colors duration-200"
                        disabled={isLoading}
                    >
                        {question}
                    </button>
                ))}
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(chatInput); }} className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a question about this product..."
                className="flex-grow p-3 rounded-full border border-gray-700 bg-gray-800 text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                disabled={isLoading}
              />
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-600 text-gray-900 p-3 rounded-full transition duration-300 ease-in-out shadow-md flex items-center justify-center w-10 h-10"
                disabled={isLoading}
                aria-label="Send message"
              >
                {/* SVG for send icon, similar to Gemini */}
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" fill="currentColor"/>
                </svg>
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Notification Popup */}
      {showNotification && (
        <div className="fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in-out z-50">
          Items added to cart!
        </div>
      )}

      {/* Tailwind CSS for fade-in-out animation and custom scrollbar */}
      <style>
        {`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        @keyframes fadeInOut {
          0% { opacity: 0; transform: translateY(20px); }
          10% { opacity: 1; transform: translateY(0); }
          90% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(20px); }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }
        .animate-scale-in {
          animation: scaleIn 0.3s ease-out forwards;
        }
        .animate-fade-in-out {
          animation: fadeInOut 3s forwards;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #4a5568; /* Tailwind gray-700 */
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #d69e2e; /* Tailwind amber-500 */
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #b7791f; /* Darker amber */
        }
        .loader {
            border-top-color: #3498db;
            -webkit-animation: spinner 1.5s linear infinite;
            animation: spinner 1.5s linear infinite;
        }

        @-webkit-keyframes spinner {
            0% { -webkit-transform: rotate(0deg); }
            100% { -webkit-transform: rotate(360deg); }
        }

        @keyframes spinner {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        `}
      </style>
    </div>
  );
};
