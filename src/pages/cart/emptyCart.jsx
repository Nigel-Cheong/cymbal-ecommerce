// --- src/pages/cart/emptyCart.jsx ---
export const EmptyCart = ({ onContinueShopping }) => {
  return (
    // Updated: Text color for empty cart message.
    <div className="text-center text-gray-300 text-lg">
      <p className="mb-4">Your cart is empty.</p>
      <button
        onClick={onContinueShopping}
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-full transition duration-300 ease-in-out shadow-lg hover:shadow-xl"
      >
        Continue Shopping
      </button>
    </div>
  );
};