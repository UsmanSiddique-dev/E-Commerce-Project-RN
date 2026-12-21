import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import axios from "axios";
import type { Product, WishlistContextType } from "../../constants/types";
import { useAuth } from "@clerk/expo";
import api from "../../constants/api";
import Toast from "react-native-toast-message";

type WishlistResponse = {
  success: boolean;
  data: Product[];
  message?: string;
};

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  return error instanceof Error ? error.message : "Something went wrong";
};

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined,
);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { getToken, isSignedIn } = useAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getTokenRef.current();
      const { data } = await api.get<WishlistResponse>("/wishlist", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!data.success || !Array.isArray(data.data)) {
        throw new Error(data.message || "Invalid wishlist response");
      }
      setWishlist(data.data);
    } catch (error: unknown) {
      console.error("Failed to fetch wishlist", error);
      Toast.show({
        type: "error",
        text1: "Failed to load wishlist",
        text2: getErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleWishlist = async (product: Product) => {
    if (!isSignedIn) {
      Toast.show({
        type: "error",
        text1: "Please login to update your wishlist",
      });
      return;
    }

    const alreadySaved = wishlist.some((item) => item._id === product._id);
    setLoading(true);
    try {
      const token = await getToken();
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };
      const { data } = alreadySaved
        ? await api.delete<WishlistResponse>(`/wishlist/${product._id}`, config)
        : await api.post<WishlistResponse>(
            "/wishlist/add",
            { productId: product._id },
            config,
          );

      if (!data.success || !Array.isArray(data.data)) {
        throw new Error(data.message || "Invalid wishlist response");
      }
      setWishlist(data.data);
    } catch (error: unknown) {
      console.error("Failed to update wishlist", error);
      Toast.show({
        type: "error",
        text1: "Failed to update wishlist",
        text2: getErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some((p) => p._id === productId);
  };

  useEffect(() => {
    if (!isSignedIn) {
      setLoading(false);
      setWishlist([]);
      return;
    }
    void fetchWishlist();
  }, [isSignedIn, fetchWishlist]);

  return (
    <WishlistContext.Provider
      value={{ wishlist, loading, isInWishlist, toggleWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error("useWishlist must be used within a Wishlist Provider");
  }
  return context;
}
