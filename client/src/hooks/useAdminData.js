import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../services/api";

/** Fetch + cache a single admin resource with loading/error state */
function useResource(fetcher) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetcher();
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetch(); }, [fetch]);

  return { data, loading, error, refetch: fetch };
}

export function useAdminStats()    { return useResource(() => adminApi.getStats()); }
export function useAdminSessions() { return useResource(() => adminApi.getAllSessions()); }
export function useAdminUsers()    { return useResource(() => adminApi.getAllUsers()); }
