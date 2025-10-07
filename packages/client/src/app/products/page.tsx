'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Product {
  id: number
  name: string
  description: string
  price: number
  image_url: string
  stock_quantity: number
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch products from API
    // For now, using mock data
    setTimeout(() => {
      setProducts([
        {
          id: 1,
          name: 'Laptop Pro 15"',
          description: 'High-performance laptop with 16GB RAM and 512GB SSD',
          price: 1299.99,
          image_url: 'https://via.placeholder.com/300',
          stock_quantity: 50,
        },
        {
          id: 2,
          name: 'Wireless Mouse',
          description: 'Ergonomic wireless mouse with precision tracking',
          price: 29.99,
          image_url: 'https://via.placeholder.com/300',
          stock_quantity: 200,
        },
        {
          id: 3,
          name: 'USB-C Hub',
          description: '7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader',
          price: 49.99,
          image_url: 'https://via.placeholder.com/300',
          stock_quantity: 150,
        },
        {
          id: 4,
          name: 'Mechanical Keyboard',
          description: 'RGB mechanical keyboard with blue switches',
          price: 89.99,
          image_url: 'https://via.placeholder.com/300',
          stock_quantity: 75,
        },
      ])
      setLoading(false)
    }, 500)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-gray-600">Loading products...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="text-primary-600 hover:text-primary-700">
            ← Back to Home
          </Link>
        </div>

        <h1 className="text-4xl font-bold text-gray-900 mb-8">Our Products</h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow"
            >
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {product.name}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {product.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-primary-600">
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="text-sm text-gray-500">
                    Stock: {product.stock_quantity}
                  </span>
                </div>
                <button className="w-full mt-4 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded transition-colors">
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
