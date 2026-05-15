import { ProductCard } from "./productCard";

// --- ProductList Component --- (Updated to handle AI search results)
// src/pages/productList.jsx
export const ProductList = ({ products, loadingProducts, onAddToCart, onViewProduct, aiSearchResults, isAISearching }) => {
  // Determine which products to display
  const productsToDisplay = aiSearchResults && aiSearchResults.length > 0 ? aiSearchResults : products;
  // Determine loading state
  const isLoading = loadingProducts || isAISearching;

  return (
    <div className="container mx-auto py-12 px-4 min-h-[calc(100vh-180px)]">
      <h2 className="text-4xl font-extrabold text-gray-100 text-center mb-10 tracking-tight">Our Collection</h2>
      {isLoading ? (
        <div className="text-center text-gray-300 text-xl">
          {isAISearching ? 'Searching with AI...' : 'Loading products...'}
        </div>
      ) : productsToDisplay.length === 0 ? (
        <div className="text-center text-gray-300 text-xl">
          {aiSearchResults && aiSearchResults.length === 0 ?
            'No products found matching your AI search criteria. Try a different query.' :
            'No products available at the moment.'
          }
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {productsToDisplay.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} onViewProduct={onViewProduct} />
          ))}
        </div>
      )}
    </div>
  );
};
