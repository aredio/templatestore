# E-commerce Client

Frontend application for the e-commerce platform built with Next.js 14, React, TypeScript, and Tailwind CSS.

## 🚀 Quick Start

### Install Dependencies

```bash
yarn install
```

### Start Development Server

```bash
yarn dev
```

The application will be available at http://localhost:3000

## 📁 Project Structure

```
client/
├── src/
│   └── app/
│       ├── layout.tsx       # Root layout
│       ├── page.tsx         # Home page
│       ├── globals.css      # Global styles
│       ├── products/
│       │   └── page.tsx     # Products page
│       └── about/
│           └── page.tsx     # About page
├── public/                  # Static assets
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## 🎨 Styling

This project uses **Tailwind CSS** for styling. The configuration is in `tailwind.config.ts`.

### Custom Colors

The primary color palette is defined in the Tailwind config:

```typescript
primary: {
  50: '#f0f9ff',
  100: '#e0f2fe',
  // ... more shades
  900: '#0c4a6e',
}
```

### Global Styles

Global styles are defined in `src/app/globals.css` using Tailwind directives.

## 📄 Pages

### Home Page (`/`)
- Welcome message
- Feature highlights
- Category grid
- Call-to-action buttons

### Products Page (`/products`)
- Product grid
- Product cards with images, descriptions, and prices
- Add to cart functionality (to be implemented)

### About Page (`/about`)
- Company information
- Mission statement
- Contact details

## 🔌 API Integration

The Next.js application is configured to proxy API requests to the backend:

```javascript
// next.config.js
async rewrites() {
  return [
    {
      source: '/api/:path*',
      destination: 'http://localhost:3001/api/:path*',
    },
  ];
}
```

This allows you to make API calls using relative paths:

```typescript
fetch('/api/products')
```

## 🛠️ Development

### Hot Reload

Next.js provides fast refresh during development. Changes to components will update instantly without losing state.

### TypeScript

The project is fully typed with TypeScript. Type checking is performed during development and build.

## 📝 Scripts

- `yarn dev` - Start development server
- `yarn build` - Build for production
- `yarn start` - Start production server
- `yarn lint` - Run ESLint

## 🎯 Features

### Current Features
- ✅ Responsive design
- ✅ Modern UI with Tailwind CSS
- ✅ TypeScript for type safety
- ✅ Next.js App Router
- ✅ Product listing page
- ✅ About page

### Planned Features
- [ ] User authentication
- [ ] Shopping cart
- [ ] Checkout process
- [ ] User profile
- [ ] Order history
- [ ] Product search
- [ ] Product filtering
- [ ] Product details page
- [ ] Reviews and ratings

## 🎨 UI Components

Future component structure:

```
src/
└── components/
    ├── layout/
    │   ├── Header.tsx
    │   ├── Footer.tsx
    │   └── Navigation.tsx
    ├── products/
    │   ├── ProductCard.tsx
    │   ├── ProductGrid.tsx
    │   └── ProductDetails.tsx
    ├── cart/
    │   ├── CartItem.tsx
    │   └── CartSummary.tsx
    └── common/
        ├── Button.tsx
        ├── Input.tsx
        └── Modal.tsx
```

## 📱 Responsive Design

The application is fully responsive and works on:
- 📱 Mobile devices (< 768px)
- 📱 Tablets (768px - 1024px)
- 💻 Desktop (> 1024px)

## 🔐 Environment Variables

Create a `.env.local` file for environment-specific variables:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## 🧪 Testing

Future testing setup:

- Jest for unit tests
- React Testing Library for component tests
- Playwright for E2E tests

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
