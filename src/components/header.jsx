// src/components/header.jsx
import { useState } from 'react'; // Import useState

export const Header = ({ cartItemCount, onNavigate, userId, isLoggedInUser, onGoogleSignIn, onSignOut, userRole, onAISearchSubmit }) => { // Add onAISearchSubmit prop
  const [aiSearchQuery, setAiSearchQuery] = useState(''); // State for AI search input

  const handleSearchClick = () => {
    if (aiSearchQuery.trim()) {
      onAISearchSubmit(aiSearchQuery); // Call the AI search function from App.js
      setAiSearchQuery(''); // Clear the input after submission
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearchClick();
    }
  };

  return (
    <header className="bg-gray-900 text-gray-100 p-4 shadow-lg flex justify-between items-center fixed top-0 left-0 w-full z-50">
      <div className="flex items-center">
        <h1 className="text-3xl font-extrabold text-amber-400 mr-8">Cymbal Boutique</h1>
        <nav className="hidden md:flex space-x-6 text-lg">
          <button onClick={() => onNavigate('home')} className="hover:text-amber-400 transition duration-300">Home</button>
          <button onClick={() => onNavigate('products')} className="hover:text-amber-400 transition duration-300">Products</button>
          <button onClick={() => onNavigate('about')} className="hover:text-amber-400 transition duration-300">About</button>
          <button onClick={() => onNavigate('contact')} className="hover:text-amber-400 transition duration-300">Contact</button>
          {userRole === 'admin' && (
            <button onClick={() => onNavigate('add-product')} className="hover:text-amber-400 transition duration-300 font-bold">Add Product</button>
          )}
        </nav>
      </div>

      {/* AI Search Bar */}
      <div className="flex items-center space-x-2 flex-grow mx-4 max-w-md">
        <input
          type="text"
          placeholder="Search with AI (e.g., 'affordable crash cymbals')"
          value={aiSearchQuery}
          onChange={(e) => setAiSearchQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          className="w-full p-2 rounded-full bg-gray-800 text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <button
          onClick={handleSearchClick}
          className="bg-amber-500 hover:bg-amber-600 text-gray-900 font-semibold py-2 px-4 rounded-full transition duration-300"
          title="AI Search"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
      </div>

      <div className="flex items-center space-x-4">
        {isLoggedInUser && (
          <button
            onClick={onSignOut}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-full transition duration-300 hidden md:block"
          >
            Sign Out
          </button>
        )}
        
        {!isLoggedInUser && (
          <button
            onClick={onGoogleSignIn}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1 px-3 rounded-full transition duration-300 ml-4 flex items-center"
          >
              <svg className="h-4 w-4 mr-1" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
          <path d="M22.445 12.536C22.445 11.75 22.381 11.026 22.253 10.301H12.016V14.15H17.708C17.47 15.357 16.817 16.368 15.82 17.039L15.845 17.185L18.995 19.539L19.227 19.553C21.144 17.868 22.445 15.352 22.445 12.536Z" fill="#4285F4"/>
          <path d="M12.016 22.999C14.966 22.999 17.433 22.043 19.227 19.553L15.82 17.039C14.939 17.659 13.627 18.064 12.016 18.064C9.362 18.064 7.098 16.216 6.301 13.782L6.173 13.791L2.946 16.223L2.909 16.353C4.697 19.78 8.046 22.014 12.016 22.999Z" fill="#34A853"/>
          <path d="M6.301 13.782C6.11 13.235 6.002 12.602 6.002 11.968C6.002 11.334 6.11 10.701 6.301 10.154L6.294 10.015L2.981 7.55L2.909 7.623C2.332 8.761 2 10.021 2 11.368C2 12.716 2.332 13.976 2.909 15.114L6.301 13.782Z" fill="#FBBC04"/>
          <path d="M12.016 5.935C13.693 5.935 14.852 6.643 15.485 7.234L19.28 3.518C17.436 1.637 14.966 0.701 12.016 0.701C8.046 0.701 4.697 2.935 2.909 6.362L6.301 8.794C7.098 6.36 9.362 4.512 12.016 4.512L12.016 5.935Z" fill="#EA4335"/>                    </svg>
              Sign In with Google
          </button>
        )}

        <button onClick={() => onNavigate('cart')} className="relative p-2 text-gray-100 hover:text-amber-400 transition duration-300">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13-.3-5M15 13H4M4 17h2.586a1 1 0 00.707-.293l2.414-2.414a1 1 0 01.707-.293h3.172a1 1 0 01.707.293l2.414 2.414a1 1 0 00.707.293H19m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          {cartItemCount > 0 && (
            <span className="absolute -top-0 -right-0 bg-amber-500 text-gray-900 rounded-full h-5 w-5 flex items-center justify-center text-xs font-bold">
              {cartItemCount}
            </span>
          )}
        </button>
      </div>
      {userId && (
        <div className="absolute top-0 right-0 mt-20 mr-4 text-sm text-gray-400 md:block hidden">
          <p className="mr-2">User ID: <span className="font-mono text-xs">{userId}</span></p>
          {userRole && <p>Role: <span className="font-semibold text-amber-400">{userRole}</span></p>}
        </div>
      )}
    </header>
  );
};