import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

interface CartState {
  count: number;
  /** увеличивается на каждое добавление — по нему запускаем анимацию бейджа */
  pulse: number;
  add: () => void;
}

const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(2);
  const [pulse, setPulse] = useState(0);
  const add = useCallback(() => {
    setCount((c) => c + 1);
    setPulse((p) => p + 1);
  }, []);
  const value = useMemo(() => ({ count, pulse, add }), [count, pulse, add]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
