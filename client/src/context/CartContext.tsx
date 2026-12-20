import {
  createContext,
  ReactNode,
  use,
  useContext,
  useEffect,
  useState,
} from "react";
import { Product } from "../../constants/types";
import { useAuth } from "@clerk/expo";
import api from "../../constants/api";
import Toast from "react-native-toast-message";
export type CartItem = {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  size: string;
  price: number;
};

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (product: Product, size: string) => Promise<void>;
  removeFromCart: (itemId: string, size: string) => Promise<void>;
  updateQuantity: (
    itemId: string,
    quantity: number,
    size: string,
  ) => Promise<void>;
  clearCart: () => Promise<void>;
  cartTotal: number;
  itemCount: number;
  isLoading: boolean;
};
const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { getToken, isSignedIn } = useAuth();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, SetIsLoading] = useState(false);
  const [cartTotal, setCartTotal] = useState(0);
  const fetchCart = async () => {
    try {
      SetIsLoading(true);
      const token = await getToken();
      const { data } = await api.get("/cart", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (data.success && data.data) {
        const serverCart = data.data;
        const mappedItems: CartItem[] = serverCart.items.map((item: any) => ({
          id: item.product_id,
          productId: item.product_id,
          product: item.product,
          quantity: item.quantity,
          size: item?.size || "M",
          price: item.price,
        }));
        setCartItems(mappedItems);
        setCartTotal(serverCart.totalAmount);
      }
    } catch (error: any) {
      console.error("Failed to fetch cart", error);
    } finally {
      SetIsLoading(false);
    }
  };
  const addToCart = async (product: Product, size: string) => {
    if (!isSignedIn) {
      return Toast.show({
        text1: "Please login to add to cart",
        type: "error",
      });
    }
    try {
      SetIsLoading(true);
      const token = await getToken();
      const { data } = await api.post(
        "/cart/add",
        {
          productId: product._id,
          quantity: 1,
          size,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (data.success) {
        await fetchCart();
      }
    } catch (error: any) {
      console.error("Failed to add to cart", error);
      Toast.show({
        type: "error",
        text1: "Failed to Load orders",
        text2: error.response?.data.message || "something went wrong",
      });
    } finally {
      SetIsLoading(false);
    }
  };
  const removeFromCart = async (productId: string, size: string) => {
    if (!isSignedIn) return;
    try {
      SetIsLoading(true);
      const token = await getToken();
      const { data } = await api.delete(
        `/cart/item/${productId}?size=${size}`,

        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (data.success) {
        await fetchCart();
      }
    } catch (error: any) {
      console.error("Failed to remove from cart", error);
      Toast.show({
        type: "error",
        text1: "Failed to Load orders",
        text2: error.response?.data.message || "something went wrong",
      });
    } finally {
      SetIsLoading(false);
    }
  };
  const updateQuantity = async (
    productId: string,
    quantity: number,
    size: string = "M",
  ) => {
    if (!isSignedIn) return;
    if (quantity < 1) return;
    try {
      SetIsLoading(true);
      const token = await getToken();
      const { data } = await api.put(
        `/cart/item/${productId}`,
        {
          quantity,
          size,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (data.success) {
        await fetchCart();
      }
    } catch (error: any) {
      console.error("Failed to update quantity", error);
      Toast.show({
        type: "error",
        text1: "Failed to Load orders",
        text2: error.response?.data.message || "something went wrong",
      });
    } finally {
      SetIsLoading(false);
    }
  };
  const clearCart = async () => {
    if (!isSignedIn) return;
    try {
      SetIsLoading(true);
      const token = await getToken();
      const { data } = await api.delete(`/cart`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (data.success) {
        await fetchCart();
      }
    } catch (error: any) {
      console.error("Failed to clear the cart", error);
      Toast.show({
        type: "error",
        text1: "Failed to Load orders",
        text2: error.response?.data.message || "something went wrong",
      });
    } finally {
      SetIsLoading(false);
    }
  };
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  useEffect(() => {
    if (isSignedIn) {
      fetchCart();
    } else {
      setCartItems([]);
      setCartTotal(0);
    }
  }, [isSignedIn]);
  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        itemCount,
        isLoading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("Cart Context must be used within a Wishlist Provider");
  }
  return context;
}
