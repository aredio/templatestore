import Link from 'next/link'

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="text-primary-600 hover:text-primary-700">
            ← Back to Home
          </Link>
        </div>

        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">About Us</h1>
          
          <div className="prose prose-lg">
            <p className="text-gray-700 mb-4">
              Welcome to our E-commerce Store! We are dedicated to providing you with the best
              products and shopping experience possible.
            </p>

            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Our Mission</h2>
            <p className="text-gray-700 mb-4">
              Our mission is to make online shopping easy, secure, and enjoyable for everyone.
              We carefully curate our product selection to ensure quality and value.
            </p>

            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Why Choose Us?</h2>
            <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
              <li>Wide selection of high-quality products</li>
              <li>Competitive prices and regular discounts</li>
              <li>Fast and reliable shipping</li>
              <li>Secure payment processing</li>
              <li>Excellent customer service</li>
              <li>Easy returns and refunds</li>
            </ul>

            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Contact Us</h2>
            <p className="text-gray-700 mb-2">
              Have questions? We'd love to hear from you!
            </p>
            <p className="text-gray-700">
              Email: <a href="mailto:support@ecommerce.com" className="text-primary-600 hover:text-primary-700">support@ecommerce.com</a>
            </p>
            <p className="text-gray-700">
              Phone: <a href="tel:+1234567890" className="text-primary-600 hover:text-primary-700">+1 (234) 567-890</a>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
