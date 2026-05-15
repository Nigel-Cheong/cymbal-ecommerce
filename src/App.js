import { useState, useEffect, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { useCart } from './hooks/useCart.js'; // Added .js extension
import { Header } from './components/header.jsx'; // Added .jsx extension
import { MainContent } from './components/mainContent.jsx'; // Added .jsx extension
import { Footer } from './components/footer.jsx'; // Added .jsx extension
import { ChatbotWidget } from './components/ChatbotWidget.jsx'; // Added .jsx extension
import { getStorage } from 'firebase/storage';
import { getFirestore, collection, query, onSnapshot, serverTimestamp, doc, getDoc, setDoc } from 'firebase/firestore';


// Main App component
export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const { cartItems, cartItemCount, handleAddToCart, handleUpdateQuantity, handleRemoveItem, clearCart } = useCart();

  // Firebase State
  const [db, setDb] = useState(null);
  const [auth, setAuth] = useState(null);
  const [storage, setStorage] = useState(null);
  const [userId, setUserId] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoggedInUser, setIsLoggedInUser] = useState(false);

  // Product States
  const [allFirestoreProducts, setAllFirestoreProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // AI Search States
  const [aiSearchResults, setAiSearchResults] = useState(null);
  const [isAISearching, setIsAISearching] = useState(false);

  // Initialize Firebase and handle authentication
  useEffect(() => {
    const appId = 'default-app-id'; // This should ideally come from __app_id or a global config

    // Firebase config needs to be dynamically loaded if using Canvas environment variables
    // For local testing, ensure firebaseConfig is correctly defined or fetched.
    const firebaseConfig = {
      apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
      authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
      storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.REACT_APP_FIREBASE_APP_ID
    };


    if (!firebaseConfig || Object.keys(firebaseConfig).length === 0 || !firebaseConfig.apiKey) {
      console.error("Firebase configuration is missing or invalid.");
      setIsAuthReady(true);
      return;
    }

    const app = initializeApp(firebaseConfig);
    const firestoreDb = getFirestore(app, "cymbal-ecommerce-prod");
    const firebaseAuth = getAuth(app);
    const firebaseStorage = getStorage(app);

    setDb(firestoreDb);
    setAuth(firebaseAuth);
    setStorage(firebaseStorage);

    const unsubscribeAuth = onAuthStateChanged(firebaseAuth, async (user) => {
      if (user) {
        setUserId(user.uid);
        setIsLoggedInUser(!user.isAnonymous);

        const userProfileRef = doc(firestoreDb, `artifacts/${appId}/users/${user.uid}/profile/data`);
        try {
            const profileSnap = await getDoc(userProfileRef);
            if (profileSnap.exists()) {
                setUserRole(profileSnap.data().role || 'customer');
            } else {
                await setDoc(userProfileRef, { role: 'customer', createdAt: serverTimestamp() });
                setUserRole('customer');
            }
        } catch (profileError) {
            console.error("Error fetching/setting user profile:", profileError);
            setUserRole('customer');
        }
      } else {
        setUserId(null);
        setIsLoggedInUser(false);
        setUserRole(null);

        try {
          // __initial_auth_token is provided by the Canvas environment for authentication
          if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(firebaseAuth, __initial_auth_token);
          } else {
            await signInAnonymously(firebaseAuth);
          }
        } catch (error) {
          console.error("Error during initial Firebase sign-in or anonymous sign-in:", error);
          setUserId(crypto.randomUUID());
        }
      }
      setIsAuthReady(true);
    });

    return () => unsubscribeAuth();
  }, []);

  const googleProvider = auth ? new GoogleAuthProvider() : null;

  const handleGoogleSignIn = useCallback(async () => {
    if (!auth || !googleProvider) {
      console.error("Firebase Auth or Google Provider not initialized.");
      return;
    }
    try {
      const result = await signInWithPopup(auth, googleProvider);
      console.log("Google Sign-In successful:", result.user.displayName, result.user.email);
    } catch (error) {
      console.error("Error during Google Sign-In:", error.code, error.message);
    }
  }, [auth, googleProvider]);

  const handleSignOut = useCallback(async () => {
    if (!auth) {
      console.error("Firebase Auth not initialized.");
      return;
    }
    try {
      await signOut(auth);
      await signInAnonymously(auth);
      console.log("User signed out successfully.");
    } catch (error) {
      console.error("Error during sign out:", error.message);
    }
  }, [auth]);

  useEffect(() => {
    if (isAuthReady && db && userId) {
      setLoadingProducts(true);
      const productsCollectionPath = 'products';
      const productsCollectionRef = collection(db, productsCollectionPath);
      const q = query(productsCollectionRef);

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const productsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setAllFirestoreProducts(productsData);
        setLoadingProducts(false);
      }, (error) => {
        console.error("Error fetching products from Firestore:", error);
        setLoadingProducts(false);
      });

      return () => unsubscribe();
    } else if (isAuthReady && !userId) {
      console.warn("Firestore data fetching skipped: Authentication not successful or userId not available.");
      setLoadingProducts(false);
      setAllFirestoreProducts([]);
    }
  }, [isAuthReady, db, userId]);

  const handleNavigate = useCallback((page) => {
    setCurrentPage(page);
    if (page !== 'products') {
      setAiSearchResults(null);
    }
  }, []);

  const fetchAIProductRecommendations = useCallback(async (naturalLanguageQuery) => {
    setIsAISearching(true);
    setAiSearchResults(null);

    try {
      const chatHistory = [];
      const prompt = `I need a JSON object containing product search criteria from the following user request: '${naturalLanguageQuery}'.
      Extract the following fields:
      - 'productType': (string, e.g., 'crash', 'ride', 'hi-hat', 'china', 'splash', 'stack', 'stick', 'mallet', 'accessory', etc. - be specific if possible). If not specified, use null.
      - 'minPrice': (number or null) - minimum price.
      - 'maxPrice': (number or null) - maximum price.
      - 'keywords': (array of strings) - descriptive terms like 'bright', 'dark', 'thin', 'heavy', 'warm', 'fast', 'loud', 'soft', 'complex', 'cutting', 'dry', 'washy', 'articulate', 'affordable', 'expensive', 'professional', 'beginner'.
      - 'material': (string or null, e.g., 'bronze', 'brass', 'wood', 'plastic').

      If a field is not derivable, set its value to null or an empty array for 'keywords'.

      Example 1: User says "Show me some affordable crash cymbals under $100"
      Output: {"productType": "crash", "minPrice": null, "maxPrice": 100, "keywords": ["affordable"], "material": null}

      Example 2: User says "I want a bright, professional ride cymbal around $200-$300"
      Output: {"productType": "ride", "minPrice": 200, "maxPrice": 300, "keywords": ["bright", "professional"], "material": null}

      Example 3: User says "Any wooden drumsticks?"
      Output: {"productType": "stick", "minPrice": null, "maxPrice": null, "keywords": ["drumsticks"], "material": "wood"}

      Example 4: User says "Just show me everything"
      Output: {"productType": null, "minPrice": null, "maxPrice": null, "keywords": [], "material": null}

      Ensure all words are in singular noun. eg."dress" instead of "dresses.", "jacket" instead of "jackets.", "shirt" instead of "shirts"

      Now, for the request: '${naturalLanguageQuery}'`;

      chatHistory.push({ role: "user", parts: [{ text: prompt }] });

      const payload = {
        contents: chatHistory,
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              "productType": { "type": "STRING", "nullable": true },
              "minPrice": { "type": "NUMBER", "nullable": true },
              "maxPrice": { "type": "NUMBER", "nullable": true },
              "keywords": {
                "type": "ARRAY",
                "items": { "type": "STRING" }
              },
              "material": { "type": "STRING", "nullable": true }
            },
            "propertyOrdering": ["productType", "minPrice", "maxPrice", "keywords", "material"]
          }
        }
      };

      const apiKey = process.env.REACT_APP_GEMINI_API_KEY; 
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Gemini API error: ${response.status} ${response.statusText} - ${errorBody}`);
      }

      const result = await response.json();
      let parsedCriteria = {};

      if (result.candidates && result.candidates.length > 0 &&
          result.candidates[0].content && result.candidates[0].content.parts &&
          result.candidates[0].content.parts.length > 0) {
        const jsonText = result.candidates[0].content.parts[0].text;
        parsedCriteria = JSON.parse(jsonText);
        console.log("AI Extracted Criteria:", parsedCriteria);
      } else {
        console.warn("Gemini API response structure unexpected:", result);
        parsedCriteria = { productType: null, minPrice: null, maxPrice: null, keywords: [], material: null };
      }

      let filtered = allFirestoreProducts;

      if (parsedCriteria.productType) {
        const lowerCaseProductType = parsedCriteria.productType.toLowerCase();
        filtered = filtered.filter(p => p.productName.toLowerCase().includes(lowerCaseProductType));
      }

      if (parsedCriteria.minPrice !== null && typeof parsedCriteria.minPrice === 'number') {
        filtered = filtered.filter(p => p.price >= parsedCriteria.minPrice);
      }

      if (parsedCriteria.maxPrice !== null && typeof parsedCriteria.maxPrice === 'number') {
        filtered = filtered.filter(p => p.price <= parsedCriteria.maxPrice);
      }

      if (parsedCriteria.material) {
        const lowerCaseMaterial = parsedCriteria.material.toLowerCase();
        filtered = filtered.filter(p =>
            p.description.toLowerCase().includes(lowerCaseMaterial) ||
            p.productName.toLowerCase().includes(lowerCaseMaterial)
        );
      }

      if (parsedCriteria.keywords && parsedCriteria.keywords.length > 0) {
        const lowerCaseKeywords = parsedCriteria.keywords.map(k => k.toLowerCase());
        filtered = filtered.filter(p => {
          const productNameLower = p.productName.toLowerCase();
          const descriptionLower = p.description.toLowerCase();
          return lowerCaseKeywords.some(keyword =>
            productNameLower.includes(keyword) ||
            descriptionLower.includes(keyword) ||
            (p.colors && p.colors.some(color => color.toLowerCase().includes(keyword)))
          );
        });
      }

      setAiSearchResults(filtered);
      setCurrentPage('products');

    } catch (error) {
      console.error("Error during AI product search:", error);
      setAiSearchResults([]);
      setCurrentPage('products');
    } finally {
      setIsAISearching(false);
    }
  }, [allFirestoreProducts]);

  return (
    <div className="min-h-screen bg-gray-950 font-sans antialiased flex flex-col">
      <Header
        cartItemCount={cartItemCount}
        onNavigate={handleNavigate}
        userId={userId}
        isLoggedInUser={isLoggedInUser}
        onGoogleSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
        userRole={userRole}
        onAISearchSubmit={fetchAIProductRecommendations}
      />
      <MainContent
        currentPage={currentPage}
        products={allFirestoreProducts}
        loadingProducts={loadingProducts}
        cartItems={cartItems}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onNavigate={handleNavigate}
        db={db}
        storage={storage}
        userId={userId}
        userRole={userRole}
        clearCart={clearCart}
        aiSearchResults={aiSearchResults}
        isAISearching={isAISearching}
      />
      <Footer currentPage={currentPage} />
      <ChatbotWidget /> {/* The ChatbotWidget is placed here */}
    </div>
  );
}
