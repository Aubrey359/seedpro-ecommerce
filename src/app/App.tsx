import { motion } from 'motion/react'
import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'

import { BranchPrompt } from './components/BranchPrompt'
import { CartDrawer } from './components/CartDrawer'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { PageTitle } from './components/PageTitle'
import { finishBoot } from './lib/boot'
import { useCountViews } from './lib/visits'
import { CartProvider } from './lib/cart'
import { CurrencyProvider } from './lib/currency'
import { LanguageProvider } from '../i18n'
import { CountyProvider } from '../lib/county'
import { ProductsProvider } from '../lib/productsContext'
import { About } from './pages/About'
import { Blog, BlogPost } from './pages/Blog'
import { Checkout, OrderConfirmed } from './pages/Checkout'
import { Guide } from './pages/Guide'
import { Home } from './pages/Home'
import { Product } from './pages/Product'
import { Shop } from './pages/Shop'
import { Track } from './pages/Track'

// Only the owner opens this one.
const Stats = lazy(() => import('./pages/Stats').then((m) => ({ default: m.Stats })))

function ScrollToTop() {
  const { pathname } = useLocation()
  useCountViews()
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
          <Route path="guide" element={<Guide />} />
          <Route path="track" element={<Track />} />
          <Route path="stats" element={<Suspense><Stats /></Suspense>} />
          <Route path="about" element={<About />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </motion.main>
  )
}

export function App() {
  useEffect(() => void finishBoot(), [])
  return (
    <BrowserRouter>
      <CurrencyProvider>
        <LanguageProvider>
        <CountyProvider>
        <ProductsProvider>
          <CartProvider>
          <ScrollToTop />
          <PageTitle />
          <Nav />
          <Pages />
          <Footer />
          <CartDrawer />
          <BranchPrompt />
        </CartProvider>
        </ProductsProvider>
        </CountyProvider>
        </LanguageProvider>
      </CurrencyProvider>
    </BrowserRouter>
  )
}
