import { useState, useRef, useEffect } from 'react';
// TensorFlow.js for client-side semantic search
import * as tf from '@tensorflow/tfjs';
import * as use from '@tensorflow-models/universal-sentence-encoder';

export const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([]); // Chat history stored in local state
  const [isLoading, setIsLoading] = useState(false);
  const chatHistoryRef = useRef(null); // Ref for scrolling chat history

  // State for Semantic Search
  const [model, setModel] = useState(null); // Universal Sentence Encoder model
  const [faqs, setFaqs] = useState([]); // FAQ data from faq.json
  const [faqEmbeddings, setFaqEmbeddings] = useState(null); // Pre-computed embeddings for FAQs
  const [isBotReady, setIsBotReady] = useState(false); // Is the model and FAQ data loaded?

  // Effect to load the semantic search model and FAQ data
  useEffect(() => {
    const loadModelAndData = async () => {
      console.log("Loading semantic search model and FAQ data...");
      try {
        // Load model and FAQ data in parallel
        const [loadedModel, faqResponse] = await Promise.all([
          use.load(),
          fetch('/faq.json') // Assumes faq.json is in the /public folder
        ]);

        const faqData = await faqResponse.json();
        const faqList = faqData.faq; // The questions are in the "faq" property

        // Generate embeddings for all FAQ questions
        const questions = faqList.map(item => item.question);
        if (questions.length > 0) {
          const embeddings = await loadedModel.embed(questions);
          setFaqEmbeddings(embeddings);
        }

        setModel(loadedModel);
        setFaqs(faqList);
        setIsBotReady(true);
        console.log("Semantic search model and FAQs loaded successfully.");
      } catch (error) {
        console.error("Error loading semantic search model or FAQs:", error);
        // The bot will not be ready, and the UI will show an error state.
        setIsBotReady(true); // Mark as ready to show an error instead of infinite loading
      }
    };
    loadModelAndData();
  }, []); // Empty dependency array to run once on mount

  // Scroll to the bottom of the chat history whenever it updates
  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [chatHistory]);

  // Toggles the visibility of the chatbot modal
  const toggleChatbot = () => {
    setIsOpen(!isOpen);
  };

  // Handles changes in the chat input field
  const handleChatInputChange = (e) => {
    setChatInput(e.target.value);
  };

  /**
   * Finds the best matching FAQ for a given query using semantic search.
   * @param {string} query The user's question.
   * @returns {Object | null} The best matching FAQ object with a 'score' property, or null if no match is found.
   */
  const findBestFaqMatch = async (query) => {
    if (!model || !faqEmbeddings || faqs.length === 0) {
      console.error("Model or FAQs not ready for search.");
      return null;
    }

    try {
      // 1. Generate embedding for the user's query
      const queryEmbedding = await model.embed([query]);

      // 2. Calculate cosine similarity using matrix multiplication (dot product).
      // The Universal Sentence Encoder returns normalized embeddings, so a dot product is equivalent to cosine similarity.
      const scores = tf.tidy(() => {
        // Transpose the FAQ embeddings to shape [512, num_faqs]
        const faqTransposed = faqEmbeddings.transpose();
        // Multiply query [1, 512] with FAQs [512, num_faqs] to get scores [1, num_faqs]
        return queryEmbedding.matMul(faqTransposed).dataSync();
      });

      // 3. Find the index of the highest similarity score
      const bestMatchScore = Math.max(...scores);
      const bestMatchIndex = scores.findIndex(score => score === bestMatchScore);

      // Clean up tensors to prevent memory leaks
      queryEmbedding.dispose();

      console.log(`Best match: "${faqs[bestMatchIndex].question}" with score: ${bestMatchScore}`);

      // 4. Return the best match if the score is above a threshold
      const SIMILARITY_THRESHOLD = 0.6; // Adjust this threshold as needed
      if (bestMatchIndex !== -1 && bestMatchScore > SIMILARITY_THRESHOLD) {
        return { ...faqs[bestMatchIndex], score: bestMatchScore };
      }
      return null; // No confident match found
    } catch (error) {
      console.error("Error during semantic search:", error);
      return null;
    }
  };

  // Handles sending a message and getting a semantic search response
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (chatInput.trim() === '' || !isBotReady || !model) {
      console.log("Cannot send message: Input empty or bot not ready.");
      return;
    }

    const userMessage = { role: 'user', parts: [{ text: chatInput }] };
    setChatHistory((prev) => [...prev, userMessage]); // Add user's message to local chat history
    setChatInput(''); // Clear the input field
    setIsLoading(true); // Show loading indicator

    try {
      const bestMatch = await findBestFaqMatch(userMessage.parts[0].text);
      let botResponseText = '';

      if (bestMatch) {
        botResponseText = bestMatch.answer;
      } else {
        botResponseText = `I'm sorry, I couldn't find a specific answer to your question. You can try rephrasing it, or ask about our shipping, returns, or payment methods.`;
      }
      const botResponse = { role: 'model', parts: [{ text: botResponseText }] };
      setChatHistory((prev) => [...prev, botResponse]);

    } catch (error) {
      console.error("Error during message processing:", error);
      setChatHistory((prev) => [...prev, { role: 'model', parts: [{ text: `Error: ${error.message}. Please try again.` }] }]);
    } finally {
      setIsLoading(false); // Hide loading indicator
    }
  };

  return (
    <>
      {/* Floating Chatbot Icon - positioned at bottom-right */}
      <button
        onClick={toggleChatbot}
        className="fixed bottom-4 right-4 bg-amber-500 text-white p-4 rounded-full shadow-lg hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-opacity-75 z-50 transition duration-300 ease-in-out transform hover:scale-110"
        aria-label="Open Chatbot"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </button>

      {/* Chatbot Modal/Panel - conditionally rendered based on isOpen state */}
      {isOpen && (
        <div
          className="fixed bottom-20 right-4 w-11/12 max-w-sm bg-gray-800 rounded-lg shadow-xl flex flex-col z-50 border border-amber-500 animate-scale-in-up
                     sm:w-80 md:w-96 lg:w-96 xl:w-96 max-h-[calc(100vh-200px)]"
        >
          {/* Header Section */}
          <div className="flex justify-between items-center bg-gray-700 p-4 rounded-t-lg">
            <h3 className="text-lg font-semibold text-white">Product Chatbot</h3>
            <button
              onClick={toggleChatbot}
              className="text-gray-400 hover:text-white focus:outline-none"
              aria-label="Close Chatbot"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Chat History Display Area */}
          <div ref={chatHistoryRef} className="flex-1 p-4 overflow-y-auto custom-scrollbar min-h-[100px] h-64">
            {/* Show loading, error, or chat messages */}
            {!isBotReady ? (
              <div className="flex justify-center items-center py-4 text-amber-400">
                <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-8 w-8"></div>
                <span className="ml-2">Warming up the bot...</span>
              </div>
            ) : !model ? (
              <div className="text-gray-400 text-center py-4">
                Chatbot failed to load. Please refresh.
              </div>
            ) : chatHistory.length === 0 ? (
              <div className="text-gray-400 text-center py-4 whitespace-pre-wrap">
                Hi! I am an FAQ bot. Ask me anything about our store, like What is your return policy? or How long does shipping take?.
              </div>
            ) : (
              chatHistory.map((msg, index) => (
                <div
                  key={index} // Using index as key for simplicity, consider a unique ID for more complex scenarios
                  className={`mb-2 p-3 rounded-lg max-w-[85%] ${
                    msg.role === 'user'
                      ? 'bg-amber-600 text-white ml-auto rounded-br-none' // User messages aligned right
                      : 'bg-gray-600 text-white mr-auto rounded-bl-none whitespace-pre-wrap' // Bot messages aligned left, preserve newlines
                  }`}
                >
                  {msg.parts[0].text}
                </div>
              ))
            )}
            {/* Loader shown when awaiting response */}
            {isLoading && (
              <div className="flex justify-center items-center py-2">
                <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-8 w-8"></div>
              </div>
            )}
          </div>

          {/* Chat Input Form */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-700">
            <div className="flex">
              <input
                type="text"
                value={chatInput}
                onChange={handleChatInputChange}
                placeholder="Ask a question..."
                className="flex-1 bg-gray-700 text-white px-4 py-2 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50"
                disabled={isLoading || !isBotReady || !model} // Disable input if loading, bot not ready
              />
              <button
                type="submit"
                className="bg-amber-500 text-white px-4 py-2 rounded-r-lg hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-opacity-75 transition duration-300 ease-in-out disabled:bg-amber-800 disabled:cursor-not-allowed"
                disabled={isLoading || !isBotReady || !model || chatInput.trim() === ''} // Disable button if loading, bot not ready, or input empty
              >
                Send
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Custom Styles for animations and scrollbar */}
      <style>
        {`
        @keyframes scaleInUp {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        .animate-scale-in-up {
          animation: scaleInUp 0.3s ease-out forwards;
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
          border: 4px solid #f3f3f3; /* Light grey */
          border-top: 4px solid #3498db; /* Blue */
          border-radius: 50%;
          width: 24px;
          height: 24px;
          animation: spin 2s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        `}
      </style>
    </>
  );
};