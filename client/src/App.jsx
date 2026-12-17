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
const CURRENT_PAGE_KEY = 'boho_current_page';
const VALID_PAGES = new Set([
  'home',
  'services',
  'about',
  'news',
  'contacts',
  'shop',
  'admin-orders',
]);

function normalizePage(page, isAdmin) {
  const safePage = page && VALID_PAGES.has(page) ? page : 'home';
  if (safePage === 'admin-orders' && !isAdmin) return 'home';
  return safePage;
}

function getPageFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('page');
    if (fromQuery && VALID_PAGES.has(fromQuery)) return fromQuery;

    const fromHash = window.location.hash.replace(/^#/, '');
    if (fromHash && VALID_PAGES.has(fromHash)) return fromHash;
  } catch {
  }
  return null;
}

function getInitialPage(isAdmin) {
  const fromUrl = getPageFromUrl();
  if (fromUrl) return normalizePage(fromUrl, isAdmin);

  try {
    const saved = localStorage.getItem(CURRENT_PAGE_KEY);
    if (saved && VALID_PAGES.has(saved)) {
      return normalizePage(saved, isAdmin);
    }
  } catch {
  }
  return 'home';
}

function writePageToUrl(page, replace = false) {
  try {
    const url = new URL(window.location.href);
    if (page === 'home') {
      url.searchParams.delete('page');
    } else {
      url.searchParams.set('page', page);
    }
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    if (replace) {
      window.history.replaceState({ page }, '', nextUrl);
    } else {
      window.history.pushState({ page }, '', nextUrl);
    }
  } catch {
  }
}

export function App() {
  const [isAdmin, setIsAdmin] = useState(() => Boolean(localStorage.getItem(ADMIN_TOKEN_KEY)));
  const [currentPage, setCurrentPage] = useState(() =>
    getInitialPage(Boolean(localStorage.getItem(ADMIN_TOKEN_KEY)))
  );
  const [isLoginOpen, setIsLoginOpen] = useState(false);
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
    writePageToUrl(currentPage, true);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENT_PAGE_KEY, currentPage);
    } catch {
    }
  }, [currentPage]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
    }
  }, [cartItems]);

  useEffect(() => {
    const handlePopState = (event) => {
      const adminActive = Boolean(localStorage.getItem(ADMIN_TOKEN_KEY));
      const rawPage = event.state?.page || getPageFromUrl() || 'home';
      setCurrentPage(normalizePage(rawPage, adminActive));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === ADMIN_TOKEN_KEY) {
        const nextAdmin = Boolean(e.newValue);
        setIsAdmin(nextAdmin);
        if (!nextAdmin && currentPage === 'admin-orders') {
          setCurrentPage('home');
          writePageToUrl('home', true);
        }
      }
      if (e.key === CURRENT_PAGE_KEY && e.newValue && VALID_PAGES.has(e.newValue)) {
        const adminActive = Boolean(localStorage.getItem(ADMIN_TOKEN_KEY));
        const safePage = normalizePage(e.newValue, adminActive);
        setCurrentPage(safePage);
        writePageToUrl(safePage, true);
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
  }, [currentPage]);

  const handleNavigate = (page) => {
    const nextPage = normalizePage(page, isAdmin);
    if (nextPage === currentPage) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setCurrentPage(nextPage);
    writePageToUrl(nextPage, false);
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
      writePageToUrl('home', true);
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
