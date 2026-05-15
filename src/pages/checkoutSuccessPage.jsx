// --- CheckoutSuccessPage Component ---
// src/pages/checkoutSuccessPage.jsx
export const CheckoutSuccessPage = ({ onContinueShopping }) => {
  return (
    <div className="container mx-auto py-12 px-4 flex-grow flex flex-col items-center justify-center text-center min-h-[calc(100vh-180px)] pt-20">
      <div className="bg-gray-900 rounded-lg shadow-xl p-8 lg:p-12 max-w-lg mx-auto transform transition duration-500 ease-in-out hover:scale-105">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-24 w-24 text-green-500 mx-auto mb-6 drop-shadow-lg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h2 className="text-4xl font-extrabold text-amber-400 mb-4 drop-shadow-md">Order Confirmed!</h2>
        <p className="text-xl text-gray-200 mb-8 leading-relaxed">
          Thank you for your purchase from Cymbal Boutique.
          Your order has been placed successfully and will be processed shortly.
        </p>
        <button
          onClick={onContinueShopping}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-full transition duration-300 ease-in-out shadow-lg hover:shadow-xl transform hover:scale-105"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
};