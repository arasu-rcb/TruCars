import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CART_STORAGE_KEY = 'trucars_cart';

const CartContext = createContext(null);

const readStoredCart = () => {
  if (typeof window === 'undefined') return [];

  try {
    const rawCart = localStorage.getItem(CART_STORAGE_KEY);
    if (!rawCart) return [];

    const parsedCart = JSON.parse(rawCart);
    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch (error) {
    console.error('Failed to read cart from storage', error);
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(readStoredCart);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (car) => {
    if (!car?.id) return false;

    let added = false;

    setCartItems((prev) => {
      if (prev.some((item) => item.id === car.id)) {
        return prev;
      }

      added = true;

      return [
        ...prev,
        {
          id: car.id,
          brand: car.brand,
          model: car.model,
          year: car.year,
          price: car.price,
          location: car.location,
          mileage: car.mileage,
          fuelType: car.fuelType,
          transmission: car.transmission,
          image: car.image,
        },
      ];
    });

    return added;
  };

  const removeFromCart = (carId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== carId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const isInCart = (carId) => cartItems.some((item) => item.id === carId);

  const value = useMemo(
    () => ({
      cartItems,
      cartCount: cartItems.length,
      addToCart,
      removeFromCart,
      clearCart,
      isInCart,
    }),
    [cartItems],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }

  return context;
};

