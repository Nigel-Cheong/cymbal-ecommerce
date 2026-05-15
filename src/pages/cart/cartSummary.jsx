// --- CartSummary Component ---
// src/pages/cart/cartSummary.jsx
export const CartSummary = ({ cartItems, onContinueShopping, onCheckoutSuccess, clearCart }) => {
  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const handleCheckout = () => {
    // In a real application, this would trigger a payment flow or a complex modal.
    console.log('Proceed to Checkout (simulated success)');
    if (typeof clearCart === 'function') {
      clearCart(); // Clear the cart
    } else {
      console.error('Error: clearCart is not a function. It might be undefined or null.', clearCart);
    }
    onCheckoutSuccess(); // Navigate to the success page
  };

  return (
    <>
      <div className="flex justify-end items-center mt-8 pt-4 border-t border-gray-800">
        <span className="text-3xl font-bold text-amber-400 mr-6">Total: ${calculateTotal().toFixed(2)}</span>
        <button
          onClick={handleCheckout}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-full transition duration-300 ease-in-out shadow-lg hover:shadow-xl"
        >
          Proceed to Checkout
        </button>
      </div>
      <div className="flex justify-center mt-6">
        <button
          onClick={onContinueShopping}
          className="text-gray-400 hover:text-amber-300 font-semibold py-2 px-4 rounded-full transition duration-300 ease-in-out"
        >
          &larr; Continue Shopping
        </button>
      </div>
    </>
  );
};