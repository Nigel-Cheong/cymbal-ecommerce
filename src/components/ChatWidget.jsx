import { useState, useRef, useEffect, useCallback } from 'react';

export const ChatWidget = () => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null); // Ref for auto-scrolling

  // ** IMPORTANT: REPLACE THIS WITH YOUR ACTUAL CLOUD RUN FLASK APP URL **
  // Example: 'https://your-unique-service-id-region.run.app'
  const CLOUD_RUN_FLASK_BASE_URL = 'https://chat-flask-app-933249486700.us-central1.run.app'; // <--- UPDATE THIS LINE WITH YOUR REAL CLOUD RUN URL!

  // Scroll to the latest message 
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Effect to scroll on new messages
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle image file selection
  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setImageFile(null);
      setImagePreview(null);
    }
  };

  // Function to send message to backend
  const sendMessage = useCallback(async (e) => {
    e.preventDefault();
    if ((!inputText.trim() && !imageFile) || isLoading) {
      return; // Prevent sending empty messages or while loading
    }

    setError('');
    setIsLoading(true);

    const userMessage = {
      id: Date.now(), // Unique ID for key prop
      sender: 'user',
      text: inputText.trim(),
      imageUrl: imagePreview, // Store preview for user's message
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prevMessages) => [...prevMessages, userMessage]);

    // Prepare FormData for the backend (text + file)
    const formData = new FormData();
    if (inputText.trim()) {
      formData.append('user_input', inputText.trim());
    } else if (imageFile) {
        // If only image is provided, send a default text prompt
        formData.append('user_input', 'Describe this image.');
    }
    if (imageFile) {
      formData.append('image_file', imageFile);
    }

    // Reset input fields immediately
    setInputText('');
    setImageFile(null);
    setImagePreview(null);

    try {
      // *** MODIFIED LINE: Use the full Cloud Run URL ***
      const response = await fetch(`${CLOUD_RUN_FLASK_BASE_URL}/gemini`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.content || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const aiResponse = {
        id: Date.now() + 1, // Unique ID
        sender: 'ai',
        text: data.content,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prevMessages) => [...prevMessages, aiResponse]);

    } catch (err) {
      console.error('Error communicating with AI:', err);
      setError(`Error communicating with AI: ${err.message}. Please try again.`);
      setMessages((prevMessages) => [
        ...prevMessages,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: `Error: ${err.message}`, // Display error in chat if needed
          isError: true,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [inputText, imageFile, imagePreview, isLoading]); // Depend on inputs and loading state

  return (
    <div className="w-full flex flex-col h-[500px] border border-gray-300 rounded-lg shadow-md bg-white p-4">
      <h3 className="text-2xl font-semibold text-center text-gray-800 mb-4">AI Chat Assistant</h3>

      {/* Message Display Area */}
      <div className="flex-1 overflow-y-auto p-2 border border-gray-200 rounded-lg mb-4 bg-gray-50">
        {messages.length === 0 ? (
          <p className="text-center text-gray-500 text-sm mt-4">Ask me anything about products or shopping!</p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex mb-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-lg shadow-sm text-sm ${
                  msg.sender === 'user'
                    ? 'bg-blue-500 text-white rounded-br-none'
                    : msg.isError
                    ? 'bg-red-200 text-red-800 rounded-bl-none'
                    : 'bg-gray-200 text-gray-800 rounded-bl-none'
                }`}
              >
                {msg.text}
                {msg.imageUrl && (
                  <div className="mt-2">
                    <img src={msg.imageUrl} alt="Uploaded" className="max-w-full h-auto rounded" />
                  </div>
                )}
                <div className="text-xs text-right opacity-75 mt-1">
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex justify-start mb-3">
            <div className="max-w-[80%] p-3 rounded-lg shadow-sm bg-gray-200 text-gray-800 rounded-bl-none animate-pulse">
              AI is typing...
            </div>
          </div>
        )}
        {/* Invisible element to scroll to */}
        <div ref={messagesEndRef} />
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded relative text-sm mb-3" role="alert">
          <strong className="font-bold">Error:</strong>
          <span className="block sm:inline ml-1">{error}</span>
        </div>
      )}

      {/* Input Area */}
      <form onSubmit={sendMessage} className="flex items-center space-x-2">
        <input
          type="file"
          id="imageUploadChat"
          accept="image/*"
          onChange={handleImageChange}
          className="hidden" // Hide the default file input
        />
        <label
          htmlFor="imageUploadChat"
          className="cursor-pointer bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-3 rounded-full text-sm transition duration-300"
          title="Upload Image"
        >
          🖼️
        </label>
        <input
          type="text"
          className="flex-1 shadow appearance-none border rounded-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          placeholder={imageFile ? `Image selected: ${imageFile.name}` : "Your message..."}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
        />
        <button
          type="submit"
          className={`bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-full text-sm transition duration-300 ${
            isLoading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          disabled={isLoading}
        >
          Send
        </button>
      </form>
      {imageFile && (
        <p className="text-xs text-gray-600 mt-1 text-center">Selected image: {imageFile.name}</p>
      )}
    </div>
  );
};