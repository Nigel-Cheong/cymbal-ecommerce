// --- src/pages/homePage.jsx ---
export const HomePage = ({ onNavigate }) => {
  return (
    // Adjusted min-h calculation to move content further down.
    // By reducing the subtracted pixel value even more (from 100px to 50px),
    // the available height for this component increases, effectively pushing
    // the centered content lower on the screen.
    <div className="relative min-h-[calc(100vh+50px)] w-full flex flex-col justify-center items-center text-center p-4">
      {/* Background overlay for visual appeal */}
      {/* Moved background image styles inline for better readability and consistency with Tailwind */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-950 to-indigo-950 opacity-90"></div>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1543883777-628f80459c5d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=cover')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(2px)',
          opacity: 0.2
        }}
      ></div>

      {/* Content div now correctly centered by the parent flex container */}
      {/* Added w-full to ensure it takes available width before max-w-3xl for better responsiveness */}
      <div className="relative z-10 text-white p-6 md:p-8 lg:p-10 rounded-lg max-w-3xl mx-auto w-full">
        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6 drop-shadow-lg text-amber-400">
          Discover Your Signature Style.
        </h1>
        <p className="text-xl md:text-2xl mb-10 opacity-90 leading-relaxed text-gray-200">
          Explore our curated collection of premium apparel and fashion essentials.
          Designed for elegance, crafted for comfort.
        </p>
        <button
          onClick={() => onNavigate('products')}
          className="bg-amber-500 text-gray-900 hover:bg-amber-600 font-bold py-3 px-8 rounded-full shadow-lg hover:shadow-xl transition duration-300 transform hover:scale-105"
        >
          Shop Our Collection
        </button>

        <div className="mt-16 text-gray-300 text-lg opacity-80">
          <p className="font-semibold">Quality Fabrics, Timeless Designs.</p>
          <p className="text-base mt-2">Hand-picked garments for your everyday and special moments.</p>
        </div>
      </div>
    </div>
  );
};
