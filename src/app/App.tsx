import { motion } from 'motion/react'
import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'

import { BranchPrompt } from './components/BranchPrompt'
import { CartDrawer } from './components/CartDrawer'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { CartProvider } from './lib/cart'
import { CurrencyProvider } from './lib/currency'
import { CountyProvider } from '../lib/county'
import { ProductsProvider } from '../lib/productsContext'
import { About } from './pages/About'
import { Checkout, OrderConfirmed } from './pages/Checkout'
import { Home } from './pages/Home'
import { Product } from './pages/Product'
import { Shop } from './pages/Shop'

// Staff-only, so customers never download it (it carries the Supabase client).
const StaffPrices = lazy(() => import('./pages/StaffPrices').then((m) => ({ default: m.StaffPrices })))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

function Pages() {
  const location = useLocation()
  return (
    // keyed remount per route: the new page mounts immediately, so a slow or
    // stalled exit animation can never leave the screen blank
    <motion.main
      key={location.pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-[70vh]"
    >
      <Routes location={location}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="product/:slug" element={<Product />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="order/:reference" element={<OrderConfirmed />} />
          <Route path="about" element={<About />} />
          <Route path="staff/prices" element={<Suspense fallback={null}><StaffPrices /></Suspense>} />
          <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </motion.main>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <CurrencyProvider>
        <CountyProvider>
        <ProductsProvider>
          <CartProvider>
          <ScrollToTop />
          <Nav />
          <Pages />
          <Footer />
          <CartDrawer />
          <BranchPrompt />
        </CartProvider>
        </ProductsProvider>
        </CountyProvider>
      </CurrencyProvider>
    </BrowserRouter>
  )
}
