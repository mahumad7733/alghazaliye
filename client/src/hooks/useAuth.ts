import { useQuery } from "@tanstack/react-query";

interface UserData {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
}

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<UserData>({
    queryKey: ["/api/auth/user"],
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    user,
    isLoading,
    error,
    isAuthenticated: !!user && !error,
    isAdmin: user?.role === 'admin',
  };
}