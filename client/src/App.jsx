import React, { useEffect, useRef, useState } from 'react';
import { Header } from './components/Header/Header';
import { Footer } from './components/Footer/Footer';
import { CartDrawer } from './components/CartDrawer/CartDrawer';
import { HomePage } from './pages/HomePage/HomePage';
import { ServicesPage } from './pages/ServicesPage/ServicesPage';
import { AboutPage } from './pages/AboutPage/AboutPage';
import { NewsPage } from './pages/NewsPage/NewsPage';
import { ContactsPage } from './pages/ContactsPage/ContactsPage';
import { AdminLoginModal } from './components/AdminLoginModal';
import { ShopPage } from './pages/ShopPage/ShopPage';
import { AdminOrdersPage } from './pages/AdminPage/AdminOrdersPage';
import './components/Header/Header.css';

const ADMIN_TOKEN_KEY = 'boho_admin_token';
const CART_STORAGE_KEY = 'boho_cart_items';

export function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(() => Boolean(localStorage.getItem(ADMIN_TOKEN_KEY)));
  const [toastMessage, setToastMessage] = useState('');

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const tapsRef = useRef([]);
  const toastTimerRef = useRef(null);

  const showToast = (message) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 3200);
  };

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
    }
  }, [cartItems]);

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === ADMIN_TOKEN_KEY) {
        setIsAdmin(Boolean(e.newValue));
      }
      if (e.key === CART_STORAGE_KEY) {
        try {
          setCartItems(e.newValue ? JSON.parse(e.newValue) : []);
        } catch {
          setCartItems([]);
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleNavigate = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSecretTap = () => {
    const now = Date.now();
    tapsRef.current = tapsRef.current.filter((timestamp) => now - timestamp <= 2000);
    tapsRef.current.push(now);

    if (tapsRef.current.length >= 5) {
      tapsRef.current = [];
      if (isAdmin) {
        showToast('Режим администратора уже активен');
      } else {
        setIsLoginOpen(true);
      }
    }
  };

  const handleLoginSuccess = (data) => {
    if (data?.token) {
      localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
    }
    setIsAdmin(true);
    const name = data?.admin?.username ? ` (${data.admin.username})` : '';
    showToast(`Вход выполнен${name}`);
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setIsAdmin(false);
    if (currentPage === 'admin-orders') {
      setCurrentPage('home');
    }
    showToast('Вы вышли из режима администратора');
  };

  const handleAddToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: (item.quantity || 1) + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const handleIncreaseQty = (id) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: (item.quantity || 1) + 1 } : item
      )
    );
  };

  const handleDecreaseQty = (id) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: (item.quantity || 1) - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const totalCartCount = cartItems.reduce(
    (sum, item) => sum + Number(item.quantity || 1),
    0
  );

  return (
    <div className="page">
      <Header
        activePage={currentPage}
        onNavigate={handleNavigate}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        isAdmin={isAdmin}
        onLogout={handleLogout}
      />

      <main className="main">
        {currentPage === 'home' && (
          <HomePage
            onOpenPriceList={() => handleNavigate('services')}
            onOpenDreadTypes={() => handleNavigate('about')}
            onOpenNews={() => handleNavigate('news')}
            onOpenShop={() => handleNavigate('shop')}
            isAdmin={isAdmin}
            onLogout={handleLogout}
          />
        )}
        {currentPage === 'services' && (
          <ServicesPage isAdmin={isAdmin} onLogout={handleLogout} />
        )}
        {currentPage === 'about' && (
          <AboutPage isAdmin={isAdmin} onLogout={handleLogout} />
        )}
        {currentPage === 'news' && (
          <NewsPage isAdmin={isAdmin} onLogout={handleLogout} />
        )}
        {currentPage === 'contacts' && (
          <ContactsPage isAdmin={isAdmin} onLogout={handleLogout} />
        )}
        {currentPage === 'shop' && (
          <ShopPage
            onAddToCart={handleAddToCart}
            isAdmin={isAdmin}
            onNotify={showToast}
          />
        )}
        {currentPage === 'admin-orders' && isAdmin && (
          <AdminOrdersPage
            onBackToShop={() => handleNavigate('shop')}
            onLogout={handleLogout}
            onNotify={showToast}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} onSecretTap={handleSecretTap} />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onIncrease={handleIncreaseQty}
        onDecrease={handleDecreaseQty}
        onRemove={handleRemoveFromCart}
        onClearCart={() => setCartItems([])}
        onGoToShop={() => handleNavigate('shop')}
        onNotify={showToast}
      />

      <AdminLoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {toastMessage && (
        <div className="admin-toast" role="status" aria-live="polite">
          <span className="admin-toast__dot" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
