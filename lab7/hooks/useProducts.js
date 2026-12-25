import { useCallback, useEffect, useRef, useState } from "react";

import { fetchProducts } from "@/services/products";

// status: loading — перша сторінка, refreshing — жест оновлення, loadingMore — наступна сторінка
export function useProducts(filters) {
  const [products, setProducts] = useState([]);
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);
  const lastRequest = useRef(0);

  const loadPage = useCallback(
    async (from, nextStatus) => {
      const requestId = ++lastRequest.current;
      setStatus(nextStatus);
      setError(null);

      const result = await fetchProducts(filters, from);
      // Поки чекали, фільтри змінилися — ця відповідь уже не потрібна
      if (requestId !== lastRequest.current) return;

      setStatus("idle");
      if (result.error) {
        setError(result.error);
        if (from === 0) setProducts([]);
        return;
      }
      setCount(result.count ?? 0);
      setProducts((prev) => (from === 0 ? result.data : [...prev, ...result.data]));
    },
    [filters],
  );

  useEffect(() => {
    loadPage(0, "loading");
  }, [loadPage]);

  const loadMore = () => {
    if (status === "idle" && !error && products.length < count) {
      loadPage(products.length, "loadingMore");
    }
  };

  return {
    products,
    count,
    status,
    error,
    loadMore,
    refresh: () => loadPage(0, "refreshing"),
    retry: () => loadPage(products.length, products.length > 0 ? "loadingMore" : "loading"),
  };
}
