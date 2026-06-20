import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import { api, confirmMpPayment, getFavorites, addFavorite, removeFavorite } from "../../../api";
import { fetchCartToken } from "../../../utils/orders";
import { toMockBusiness } from "../businessDirectory.types";
import type { BusinessFromAPI, CartItem } from "../businessDirectory.types";
import type { MockBusiness, MockMenuItem } from "../../../data/mockBusinesses";
import { FF_NETLIFY } from "../../../config/features";
import { mockBusinesses } from "../../../data/mockBusinesses";

export function useBusinessDirectory() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();
  const [businesses, setBusinesses] = useState<MockBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());

  /* ---- selectedBusiness DERIVADO de la URL en vez de estado + efecto de sync ---- */
  const slugFromUrl = searchParams.get("slug");
  const selectedBusiness = useMemo(
    () => {
      if (!slugFromUrl || businesses.length === 0) return null;
      return businesses.find((b) => b.slug === slugFromUrl) ?? null;
    },
    [businesses, slugFromUrl],
  );

  /* searchTerm sincronizado con ?q= en la URL */
  const searchTerm = searchParams.get("q") || "";
  const setSearchTerm = useCallback(
    (value: string) => {
      setSearchParams(
        (prev) => {
          if (value) prev.set("q", value);
          else prev.delete("q");
          return prev;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );
  const [selectedCategory, setSelectedCategoryState] = useState<string | null>(
    searchParams.get("categoria") || null,
  );
  const setSelectedCategory = useCallback(
    (value: string | null) => {
      setSelectedCategoryState(value);
      setSearchParams(
        (prev) => {
          if (value) prev.set("categoria", value);
          else prev.delete("categoria");
          return prev;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [selectedMenuItem, setSelectedMenuItem] = useState<MockMenuItem | null>(
    null,
  );
  const [modalQty, setModalQty] = useState(1);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [cartToken, setCartToken] = useState<number>(0);
  const [mpOrderResult, setMpOrderResult] = useState<{ orderId: string; token: string } | null>(null);
  const orderSuccessRef = useRef(false);

  /* ---- Fetch businesses (stale-while-revalidate with sessionStorage) ---- */
  useEffect(() => {
    /* 1. Try loading from cache (skip for FF_NETLIFY — mock data is instant) */
    if (!FF_NETLIFY) {
      try {
        const cached = sessionStorage.getItem("businesses-cache");
        if (cached) {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < 300000) {
            // 5 min TTL — render from cache immediately
            setBusinesses(data);
            setLoading(false);
          }
        }
      } catch {
        // JSON parse error or corrupted cache — ignore, fall through to fetch
      }
    }

    /* 2. FF_NETLIFY shortcut (skip API entirely) */
    if (FF_NETLIFY) {
      setBusinesses(mockBusinesses);
      setLoading(false);
      return;
    }

    /* 3. Always fire API fetch (background refresh) */
    let cancelled = false;
    api
      .getBusinesses()
      .then((data: BusinessFromAPI[]) => {
        if (!cancelled) {
          const mapped = data.map(toMockBusiness);
          setBusinesses(mapped);
          /* Update cache with fresh data */
          try {
            sessionStorage.setItem(
              "businesses-cache",
              JSON.stringify({ data: mapped, timestamp: Date.now() }),
            );
          } catch {
            // sessionStorage full — silently ignore
          }
        }
      })
      .catch(() => {
        if (!cancelled) console.error("API no disponible");
        // On error: if cache was loaded earlier, keep showing cached data
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---- Fetch favoritos ---- */
  useEffect(() => {
    if (FF_NETLIFY || !isAuthenticated) return;
    getFavorites().then((ids) => setFavoriteIds(new Set(ids)));
  }, [isAuthenticated]);

  const toggleFavorite = useCallback((businessId: string, wasFavorited: boolean) => {
    if (wasFavorited) {
      removeFavorite(businessId);
    } else {
      addFavorite(businessId);
    }
  }, []);

  /* ---- Init: restaura comercio post-login O fetch token inicial ---- */
  // Corre una vez cuando businesses se cargan. No reacciona a cambios de URL.
  const initRef = useRef(false);
  useEffect(() => {
    if (businesses.length === 0) return;
    if (initRef.current) return;
    initRef.current = true;

    const redirectSlug = sessionStorage.getItem("returnToBusiness");
    if (redirectSlug) {
      sessionStorage.removeItem("returnToBusiness");
      navigate(`/directorio?slug=${redirectSlug}`, { replace: true });
      fetchCartToken()
        .then((token) => setCartToken(token))
        .catch(() => {});
      return;
    }

    // Slug ya presente en la URL al cargar → fetch del token anti-spam
    if (slugFromUrl) {
      fetchCartToken()
        .then((token) => setCartToken(token))
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businesses]);

  /* ---- Cart reset cuando cambia el slug (browser back/forward, URL directa) ---- */
  // selectBusiness/closeBusiness ya resetean inline; este efecto cubre navegación externa.
  const prevSlugRef = useRef(slugFromUrl);
  useEffect(() => {
    if (prevSlugRef.current === slugFromUrl) return;
    prevSlugRef.current = slugFromUrl;

    resetCart();
    if (slugFromUrl) {
      fetchCartToken()
        .then((token) => setCartToken(token))
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slugFromUrl]);

  /* ---- Derived state ---- */
  const filteredBusinesses = useMemo(
    () =>
      businesses.filter((b) => {
        const matchesSearch =
          b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          b.neighborhood.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory =
          !selectedCategory || b.categories.includes(selectedCategory);
        return matchesSearch && matchesCategory;
      }),
    [businesses, searchTerm, selectedCategory],
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, c) => sum + Number(c.item.price) * c.quantity, 0),
    [cart],
  );

  const categoryCounts = useMemo(
    () =>
      businesses.reduce(
        (acc, b) => {
          b.categories.forEach((cat) => {
            acc[cat] = (acc[cat] || 0) + 1;
          });
          return acc;
        },
        {} as Record<string, number>,
      ),
    [businesses],
  );

  /* ---- Cart handlers ---- */
  const addToCart = useCallback((item: MockMenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c,
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((itemId: string) => {
    setCart((prev) => prev.filter((c) => c.item.id !== itemId));
  }, []);

  const updateQuantity = useCallback(
    (itemId: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(itemId);
      } else {
        setCart((prev) =>
          prev.map((c) => (c.item.id === itemId ? { ...c, quantity } : c)),
        );
      }
    },
    [removeFromCart],
  );

  const resetCart = useCallback(() => {
    setCart([]);
    setShowCart(false);
  }, []);

  /* ---- Menu item modal handlers ---- */
  const openItemModal = useCallback((item: MockMenuItem) => {
    setSelectedMenuItem(item);
    setModalQty(1);
  }, []);

  const closeItemModal = useCallback(() => {
    setSelectedMenuItem(null);
  }, []);

  const addToCartFromModal = useCallback(() => {
    if (!selectedMenuItem) return;
    if (!isAuthenticated) {
      if (selectedBusiness?.slug) {
        sessionStorage.setItem("returnToBusiness", selectedBusiness.slug);
      }
      navigate("/iniciar-sesion?redirect=/directorio");
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === selectedMenuItem.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === selectedMenuItem.id
            ? { ...c, quantity: c.quantity + modalQty }
            : c,
        );
      }
      return [...prev, { item: selectedMenuItem, quantity: modalQty }];
    });
    closeItemModal();
  }, [selectedMenuItem, modalQty, closeItemModal, isAuthenticated, selectedBusiness, navigate]);

  /* ---- Order handler — requiere autenticación ---- */
  const handlePlaceOrder = useCallback(() => {
    if (!selectedBusiness) return;
    if (!user) {
      if (selectedBusiness.slug) {
        sessionStorage.setItem("returnToBusiness", selectedBusiness.slug);
      }
      navigate("/iniciar-sesion?redirect=/");
      return;
    }
    setShowOrderModal(true);
  }, [selectedBusiness, user, navigate]);

  const handleOrderSuccess = useCallback(() => {
    orderSuccessRef.current = true;
    // Solo limpiar el carrito para evitar re-subir los mismos items.
    // No cerrar el modal ni limpiar selectedBusiness — el modal
    // necesita mostrar la confirmación con el link de seguimiento.
    // El cierre lo hace el usuario con el botón "Cerrar" del modal.
    resetCart();
  }, [resetCart]);

  /* ---- Detectar redirect de MP: ?mp=exito&pending=xxx ---- */
  useEffect(() => {
    const mp = searchParams.get("mp");
    const pendingId = searchParams.get("pending");
    if (!mp || !pendingId) return;

    if (mp === "exito") {
      confirmMpPayment(pendingId)
        .then((result) => {
          if (result.orderId && result.token) {
            setMpOrderResult({ orderId: result.orderId, token: result.token });
            setShowOrderModal(true);
          }
        })
        .catch(() => {});
    }

    // Limpiar params MP de la URL
    const newParams = new URLSearchParams(searchParams);
    newParams.delete("mp");
    newParams.delete("pending");
    setSearchParams(newParams, { replace: true });
  }, [searchParams, setSearchParams]);

  /* ---- Navigation ---- */
  const selectBusiness = useCallback(
    (business: MockBusiness) => {
      navigate(`/directorio?slug=${business.slug}`);
      resetCart();
      // fetchCartToken lo maneja el efecto de slug-change si es navegación externa,
      // pero acá también lo pedimos para tener el token cuanto antes.
      fetchCartToken()
        .then((token) => setCartToken(token))
        .catch(() => {});
    },
    [navigate, resetCart],
  );

  const closeBusiness = useCallback(() => {
    navigate("/directorio", { replace: true });
    resetCart();
  }, [navigate, resetCart]);

  return {
    /* state */
    businesses,
    loading,
    favoriteIds,
    selectedBusiness,
    searchTerm,
    selectedCategory,
    cart,
    showCart,
    selectedMenuItem,
    modalQty,
    showOrderModal,
    cartToken,
    mpOrderResult,

    /* derived */
    isAuthenticated,
    filteredBusinesses,
    cartTotal,
    categoryCounts,

    /* actions */
    setSearchTerm,
    setSelectedCategory,
    setShowCart,
    setModalQty,
    setShowOrderModal,

    /* handlers */
    addToCart,
    removeFromCart,
    updateQuantity,
    openItemModal,
    closeItemModal,
    addToCartFromModal,
    handlePlaceOrder,
    handleOrderSuccess,
    selectBusiness,
    closeBusiness,
    toggleFavorite,
  };
}
