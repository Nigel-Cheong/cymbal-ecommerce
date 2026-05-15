import { useState } from 'react';
import { ProductList } from "./productList";
import { CartPage } from "../pages/cart/cartPage";
import { ContactUs } from "../pages/contactUs";
import { AddProductPage } from "../pages/addProductPage";
import { HomePage } from "../pages/homePage";
import { AboutPage } from "./aboutPage";
import { CheckoutSuccessPage } from "../pages/checkoutSuccessPage";
import { ProductModal } from './productModal.jsx';

// --- MainContent Component (Routing Logic) --- (Updated to pass AI search states)
// src/components/mainContent.jsx
export const MainContent = ({
  currentPage,
  products, // This is now all products from Firestore
  loadingProducts,
  cartItems,
  onAddToCart,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate,
  db,
  storage,
  userId,
  userRole,
  clearCart,
  aiSearchResults, // New prop for AI search results
  isAISearching // New prop for AI search loading state
}) => {
  const contentStyle = currentPage === 'home' ? '' : 'pt-20';

  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleViewProduct = (product) => {
    setSelectedProduct(product);
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={onNavigate} />;
      case 'products':
        return (
          <ProductList
            products={products}
            loadingProducts={loadingProducts}
            onAddToCart={onAddToCart}
            onViewProduct={handleViewProduct}
            aiSearchResults={aiSearchResults} // Pass AI results
            isAISearching={isAISearching} // Pass AI loading state
          />
        );
      case 'cart':
        return <CartPage
          cartItems={cartItems}
          onUpdateQuantity={onUpdateQuantity}
          onRemoveItem={onRemoveItem}
          onContinueShopping={() => onNavigate('products')}
          onCheckoutSuccess={() => onNavigate('checkoutSuccess')}
          clearCart={clearCart}
        />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactUs />;
      case 'add-product':
        return <AddProductPage db={db} storage={storage} userId={userId} onProductAdded={() => onNavigate('products')} userRole={userRole} />;
      case 'checkoutSuccess':
        return <CheckoutSuccessPage onContinueShopping={() => onNavigate('products')} />;
      default:
        return <HomePage onNavigate={onNavigate} />;
    }
  };

  return (
    <main className={`flex-grow ${contentStyle}`}>
      {renderPage()}

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={handleCloseModal}
          onAddToCart={onAddToCart}
        />
      )}
    </main>
  );
};
