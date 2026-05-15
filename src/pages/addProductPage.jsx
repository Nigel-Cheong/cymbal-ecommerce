import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'; // Import Firebase Storage
import { products as sampleProducts } from '../products'; // Import sample products for seeding

// --- AddProductPage Component ---
// src/pages/addProductPage.jsx
export const AddProductPage = ({ db, storage, userId, onProductAdded, userRole }) => {
  const [productName, setProductName] = useState('');
  const [aiDescription, setAiDescription] = useState(''); // New state for AI-generated description
  const [price, setPrice] = useState('');
  const [colorsInput, setColorsInput] = useState(''); // New state for colors input
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false); // For product submission
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false); // For AI description generation // Will remain 0 with uploadBytes
  const [seeding, setSeeding] = useState(false); // For database seeding
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Handle seeding database with sample products
  const handleSeedDatabase = async () => {
    if (!db) {
      setError('Database (db) is not initialized yet. Please wait a moment.');
      return;
    }
    console.log('Starting seeding process with db:', db);
    setSeeding(true);
    setError('');
    setMessage('');
    try {
      const productsCollectionRef = collection(db, 'products');
      console.log('Collection reference created for "products"');
      
      let count = 0;
      for (const product of sampleProducts) {
        console.log(`Attempting to seed product ${count + 1}/${sampleProducts.length}:`, product.productName);
        await addDoc(productsCollectionRef, {
          productName: product.productName,
          description: product.description,
          price: product.price,
          productImage: product.productImage,
          colors: [],
          createdAt: serverTimestamp(),
          createdBy: userId || 'system',
        });
        count++;
      }
      console.log('Seeding completed successfully');
      setMessage(`Database seeded successfully with ${count} sample products!`);
    } catch (err) {
      console.error('CRITICAL Error seeding database:', err);
      setError(`Failed to seed database: ${err.message}. Check browser console for full stack trace.`);
    } finally {
      setSeeding(false);
    }
  };

  // Handle access control for non-admin users
  if (userRole === null) {
    return (
      <div className="container mx-auto py-12 px-4 text-center text-gray-300 text-xl font-semibold min-h-[calc(100vh-180px)] pt-20">
        Loading user permissions...
      </div>
    );
  }

  if (userRole !== 'admin') {
    return (
      <div className="container mx-auto py-12 px-4 text-center text-red-400 text-xl font-semibold min-h-[calc(100vh-180px)] pt-20">
        <p className="mb-4">You do not have permission to access this page.</p>
        <p>Only administrators can add new products.</p>
      </div>
    );
  }

  // Reset form fields
  const resetForm = () => {
    setProductName('');
    setAiDescription(''); // Reset AI description
    setPrice('');
    setColorsInput(''); // Reset colors input
    setImageFile(null);
    setImagePreview(null);
    setUploading(false);
    setIsGeneratingDescription(false); // Reset AI generation state
    setMessage('');
    setError('');
  };

  // Function to generate description using AI
  const generateDescriptionFromImage = async (file) => {
    setIsGeneratingDescription(true);
    setError('');
    setAiDescription(''); // Clear previous AI description

    const formData = new FormData();
    formData.append('image_file', file);
    // UPDATED PROMPT: Request only the description, explicitly excluding introductory phrases.
    formData.append('user_input', 'Generate only the concise and polished product description for customers, highlighting its key features, appearance, and potential benefits. Do not include any introductory phrases like "Here\'s..." or "Based on the image...". Keep the description to 2-3 sentences.');

    try {
      // Use the microservice URL from environment variables
      const microserviceUrl = process.env.REACT_APP_MICROSERVICE_URL || 'https://cymbal-product-describer-909460626108.asia-southeast1.run.app';
      const response = await fetch(`${microserviceUrl}/gemini`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.content || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.content) {
        setAiDescription(data.content);
        //setMessage('AI description generated successfully!');
      } else {
        setError('AI did not return a description. Please try again.');
      }
    } catch (err) {
      console.error('Error generating AI description:', err);
      setError(`Failed to generate description: ${err.message}. Check Flask server logs.`);
    } finally {
      setIsGeneratingDescription(false);
    }
  };

  // Handle file selection
  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      // Create a URL for image preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);

      // Trigger AI description generation when an image is selected
      generateDescriptionFromImage(file);
    } else {
      setImageFile(null);
      setImagePreview(null);
      setAiDescription(''); // Clear AI description if no image
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    // Ensure Firebase services and user ID are available
    if (!db || !storage || !userId) {
      setError('Firebase services not initialized or user not authenticated. Please wait for authentication.');
      return;
    }

    // Basic form validation
    if (!productName || !aiDescription || !price || !imageFile) { // Use aiDescription instead of description
      setError('Please fill in all required fields (product name, price, and ensure an image is selected for AI description).');
      return;
    }

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Please enter a valid price.');
      return;
    }

    // Parse colors input: split by comma, trim whitespace, and filter out empty strings
    const colorsArray = colorsInput.split(',').map(color => color.trim()).filter(color => color !== '');

    setUploading(true);

    try {
      // Use __app_id global variable if available, otherwise fallback
      const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
      // Construct the Storage path using the __app_id and a public directory
      const storagePath = `artifacts/${appId}/public/product_images/${Date.now()}-${imageFile.name}`;
      const storageRef = ref(storage, storagePath);

      // Upload the file to Firebase Storage
      // For progress, would need uploadBytesResumable, but uploadBytes is simpler for this context
      await uploadBytes(storageRef, imageFile);
      const imageUrl = await getDownloadURL(storageRef);

      // Save product data to Firestore using the public data collection path
      const productsCollectionRef = collection(db, 'products');

      await addDoc(productsCollectionRef, {
        productName,
        description: aiDescription, // Use AI-generated description
        price: parsedPrice,
        productImage: imageUrl,
        colors: colorsArray, // Add the colors array here
        createdAt: serverTimestamp(),
        createdBy: userId, // Track which user added the product
      });

      setMessage('Product added successfully!');
      resetForm();
      // Navigate to products page after successful addition
      onProductAdded();
    } catch (err) {
      console.error('Error adding product:', err);
      setError(`Failed to add product: ${err.message}. Please check console for details and Firebase Storage/Firestore security rules.`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container mx-auto py-12 px-4 min-h-[calc(100vh-180px)]">
      <h2 className="text-4xl font-extrabold text-gray-100 text-center mb-10 tracking-tight">Add New Product</h2>

      <div className="bg-gray-900 rounded-lg shadow-xl p-6 lg:p-8 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-900 border border-red-700 text-red-300 px-4 py-3 rounded relative" role="alert">
              <strong className="font-bold">Error:</strong>
              <span className="block sm:inline ml-2">{error}</span>
            </div>
          )}
          {message && (
            <div className="bg-green-900 border border-green-700 text-green-300 px-4 py-3 rounded relative" role="alert">
              <strong className="font-bold">Success:</strong>
              <span className="block sm:inline ml-2">{message}</span>
            </div>
          )}

          <div>
            <label htmlFor="productName" className="block text-gray-300 text-sm font-bold mb-2">Product Name:</label>
            <input
              type="text"
              id="productName"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="shadow appearance-none border border-gray-700 bg-gray-800 rounded w-full py-2 px-3 text-gray-100 leading-tight focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="e.g., Elegant Ceramic Vase"
              required
            />
          </div>

          <div>
            <label htmlFor="imageUpload" className="block text-gray-300 text-sm font-bold mb-2">Product Image:</label>
            <input
              type="file"
              id="imageUpload"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-500 file:text-gray-900 hover:file:bg-amber-600"
              required
            />
            {imagePreview && (
              <div className="mt-4">
                <img src={imagePreview} alt="Image Preview" className="max-w-xs h-auto rounded-lg shadow-md mx-auto" />
              </div>
            )}
          </div>

          {/* AI-Generated Description Section */}
          <div className="mt-6">
            <label htmlFor="aiDescription" className="block text-gray-300 text-sm font-bold mb-2">AI-Generated Description:</label>
            {isGeneratingDescription ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mx-auto"></div>
                <p className="text-gray-400 mt-2">Generating description with AI...</p>
              </div>
            ) : (
              <textarea
                id="aiDescription"
                value={aiDescription}
                readOnly // Make it read-only as it's AI-generated
                rows="6"
                className="shadow appearance-none border border-gray-700 bg-gray-800 rounded w-full py-2 px-3 text-gray-100 leading-tight focus:outline-none focus:ring-2 focus:ring-amber-500 resize-y cursor-not-allowed"
                placeholder="Upload an image to automatically generate a description..."
                required
              ></textarea>
            )}
          </div>

          <div>
            <label htmlFor="price" className="block text-gray-300 text-sm font-bold mb-2">Price ($):</label>
            <input
              type="number"
              id="price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              step="0.01"
              min="0"
              className="shadow appearance-none border border-gray-700 bg-gray-800 rounded w-full py-2 px-3 text-gray-100 leading-tight focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="e.g., 49.99"
              required
            />
          </div>

          {/* New field for colors */}
          <div>
            <label htmlFor="colors" className="block text-gray-300 text-sm font-bold mb-2">Colors (comma-separated):</label>
            <input
              type="text"
              id="colors"
              value={colorsInput}
              onChange={(e) => setColorsInput(e.target.value)}
              className="shadow appearance-none border border-gray-700 bg-gray-800 rounded w-full py-2 px-3 text-gray-100 leading-tight focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="e.g., red, green, blue"
            />
          </div>

          <button
            type="submit"
            disabled={uploading || isGeneratingDescription || !aiDescription} // Disable if uploading or generating AI desc, or if AI desc is empty
            className={`w-full py-3 px-4 rounded-full font-semibold text-gray-900 transition duration-300 ease-in-out ${
              (uploading || isGeneratingDescription || !aiDescription) ? 'bg-gray-400 cursor-not-allowed' : 'bg-amber-500 hover:bg-amber-600 shadow-lg hover:shadow-xl'
            }`}
          >
            {uploading ? 'Adding Product...' : isGeneratingDescription ? 'Generating Description...' : 'Add Product'}
          </button>
        </form>

        {/* Temporary Seeding Button */}
        <div className="mt-8 pt-8 border-t border-gray-800">
          <p className="text-gray-400 text-sm text-center mb-4 italic">Portfolio Tool: Populate database with sample items</p>
          <button
            onClick={handleSeedDatabase}
            disabled={seeding}
            className={`w-full py-2 px-4 rounded-full font-semibold border-2 border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-gray-900 transition duration-300 ${
              seeding ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {seeding ? 'Seeding...' : 'Seed Database with Samples'}
          </button>
        </div>
      </div>
      {/* Removed Chatbot Section */}
    </div>
  );
};