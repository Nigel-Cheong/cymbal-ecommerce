// --- src/components/productCard.jsx ---
export const ProductCard = ({ product, onAddToCart, onViewProduct }) => {
  return (
    <div
      className="bg-gray-900 rounded-lg shadow-xl overflow-hidden transform transition-transform duration-300 hover:scale-105 cursor-pointer"
      onClick={() => onViewProduct(product)} // Opens the ProductModal
    >
      <img
        src={product.productImage}
        alt={product.productName}
        className="w-full h-48 object-cover object-center"
        onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/400x300/333333/AAAAAA?text=Image+Error`; }}
      />
      <div className="p-4 flex-grow flex flex-col">
        <h3 className="text-xl font-semibold text-gray-100 mb-2 line-clamp-1">{product.productName}</h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2 flex-grow">{product.description}</p>
        {/* {product.colors && product.colors.length > 0 && (
          <p className="text-gray-400 text-xs mt-1">Colors: {product.colors.join(', ')}</p>
        )} */}
        <div className="flex justify-between items-center mt-auto">
          <span className="text-2xl font-bold text-amber-400">${product.price.toFixed(2)}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product);
            }}
            className="bg-amber-500 hover:bg-amber-600 text-gray-900 font-semibold py-2 px-4 rounded-full transition-colors duration-200 shadow-md"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};