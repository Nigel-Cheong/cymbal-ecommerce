// --- src/components/footer.jsx ---
export const Footer = ({ currentPage }) => {
  return (
    // Updated: Background to match the noir theme, text colors adjusted.
    <footer className={`bg-gray-900 text-white p-6 rounded-t-lg ${currentPage === 'home' ? '' : 'mt-12'}`}>
      <div className="container mx-auto text-center text-gray-400 text-sm">
        <p>&copy; {new Date().getFullYear()} Cymbal Boutique Clone. All rights reserved.</p>
        <p className="mt-2">Designed for demonstration purposes.</p>
      </div>
    </footer>
  );
};