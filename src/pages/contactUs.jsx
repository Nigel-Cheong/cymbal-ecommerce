// --- src/pages/contactUs.jsx ---
export const ContactUs = () => {
  return (
    <section className="container mx-auto py-12 px-4 flex-grow bg-gray-900 text-gray-100 rounded-lg shadow-xl my-8">
      <h2 className="text-4xl font-extrabold text-amber-400 mb-8 text-center">Contact Us</h2>
      <div className="max-w-xl mx-auto text-lg space-y-6">
        <p>
          Have a question about our cymbals or need assistance with your order? We&apos;re here to help!
          Please feel free to reach out to us using the contact information below or by filling out the form.
        </p>
        <div className="space-y-2">
          <p><strong>Email:</strong> <a href="mailto:support@cymbalboutique.com" className="text-blue-400 hover:underline">support@cymbalboutique.com</a></p>
          <p><strong>Phone:</strong> (123) 456-7890</p>
          <p><strong>Address:</strong> 123 Music Lane, Harmony City, HM 98765</p>
        </div>
        <form className="bg-gray-800 p-6 rounded-lg shadow-md space-y-4">
          <div>
            <label htmlFor="name" className="block text-gray-300 text-sm font-bold mb-2">Name:</label>
            <input
              type="text"
              id="name"
              name="name"
              className="shadow appearance-none border border-gray-700 rounded w-full py-2 px-3 text-gray-100 leading-tight focus:outline-none focus:shadow-outline bg-gray-700"
              placeholder="Your Name"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-gray-300 text-sm font-bold mb-2">Email:</label>
            <input
              type="email"
              id="email"
              name="email"
              className="shadow appearance-none border border-gray-700 rounded w-full py-2 px-3 text-gray-100 leading-tight focus:outline-none focus:shadow-outline bg-gray-700"
              placeholder="your@example.com"
            />
          </div>
          <div>
            <label htmlFor="message" className="block text-gray-300 text-sm font-bold mb-2">Message:</label>
            <textarea
              id="message"
              name="message"
              rows="5"
              className="shadow appearance-none border border-gray-700 rounded w-full py-2 px-3 text-gray-100 leading-tight focus:outline-none focus:shadow-outline bg-gray-700"
              placeholder="Your message..."
            ></textarea>
          </div>
          <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-gray-900 font-bold py-2 px-4 rounded-md focus:outline-none focus:shadow-outline transition duration-300">
            Send Message
          </button>
        </form>
      </div>
    </section>
  );
};