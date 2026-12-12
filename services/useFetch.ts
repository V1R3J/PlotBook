import { useEffect, useRef, useState } from "react";

const useFetch = <T>(fetchFunction: () => Promise<T>, autofetch = true) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const requestId = useRef(0); // Counts requests so outdated responses can be ignored

  const fetchData = async () => {
    const id = ++requestId.current; // This request's number
    try {
      setLoading(true);
      setError(null);
      const result = await fetchFunction();
      if (id === requestId.current) setData(result); // Only the latest request may update data
    } catch (err) {
      if (id === requestId.current) {
        setError(err instanceof Error ? err : new Error("An error has occurred"));
      }
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const reset = () => {
    requestId.current++; // Cancels any request still in flight
    setData(null);
    setLoading(false);
    setError(null);
  };

  useEffect(() => {
    if (autofetch) {
      fetchData();
    }
  }, []);

  return { data, loading, error, refetch: fetchData, reset };
};

export default useFetch;