import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "expo-router";
import { Address } from "../../constants/types";
import Toast from "react-native-toast-message";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../constants";
import Header from "@/components/Header";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@clerk/expo";
import api from "../../constants/api";

const Checkout = () => {
  const { cartTotal, clearCart } = useCart();
  const { getToken } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "stripe">("cash");

  const shipping = 2.0;

  const tax = 0;
  const total = cartTotal + shipping + tax;
  const fetchAddress = async () => {
    try {
      const token = await getToken();
      const { data } = await api.get("/addresses", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const addrList = data.data;
      if (addrList.length > 0) {
        const def = addrList.find((a: Address) => a.isDefault) || addrList[0];
        setSelectedAddress(def);
      }
    } catch (error: any) {
      console.error("Failed to fetch the checkout data", error);
      Toast.show({
        type: "error",
        text1: "Failed to Fetch Checkout Information",
        text2: error.response?.data.message || "something went wrong",
      });
    } finally {
      setPageLoading(false);
    }
  };
  const handlePlaceHolder = async () => {
    if (!selectedAddress) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please add a Shipping Address",
      });
      return;
    }
    if (paymentMethod === "stripe") {
      return Toast.show({
        type: "error",
        text1: "Info",
        text2: "Stripre not implemented yet",
      });
    }

    // Cash on delivery
    setLoading(true);
    try {
      const payload = {
        shippingAddress: selectedAddress,
        notes: "Places via app",
        paymentMethod: "cash",
      };
      const token = await getToken();
      const { data } = await api.post("/orders", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (data.success) {
        await clearCart();
        Toast.show({
          type: "success",
          text1: "Order Placed",
          text2: "Your order has been placed successfully",
        });
        router.replace("/orders");
      }
    } catch (error: any) {
      console.error("Failed to placed the order", error);
      Toast.show({
        type: "error",
        text1: "Failed to placed the order",
        text2: error.response?.data.message || "something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchAddress();
  }, []);
  if (pageLoading) {
    return (
      <SafeAreaView className="flex-1 bg-surface  justify-center items-center">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView className="flex-1 bg-surface" edges={["top"]}>
      <Header title="Checkout" showBack />
      <ScrollView className="flex-1 px-4 mt-4">
        {/* Adress section */}
        <Text className="text-lg font-bold text-primary">Shipping Address</Text>
        {selectedAddress ? (
          <View className="bg-white p-4 rounded-xl mb-6 shadow-sm">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-base font-bold">
                {selectedAddress.type}
              </Text>
              <TouchableOpacity onPress={() => router.push("/addresses")}>
                <Text className="text-accent text-sm">Change </Text>
              </TouchableOpacity>
            </View>
            <Text>
              {selectedAddress.street}, {selectedAddress.city}
              {"\n"}
              {selectedAddress.state}, {selectedAddress.zipCode}
              {"\n"}
              {selectedAddress.country}
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            className="bg-white p-6 rounded-xl mb-6 items-center justify-center border-dashed border-2"
            onPress={() => router.push("/addresses")}
          >
            <Text className="text-primary font-bold">Add Address</Text>
          </TouchableOpacity>
        )}
        {/* Payment Section */}
        <Text className="text-lg font-bold text-primary mb-4">
          Payment Method
        </Text>
        {/* Cash on Delivery */}
        <TouchableOpacity
          onPress={() => setPaymentMethod("cash")}
          className={`bg-white p-4 rounded-xl mb-4 shadow-sm flex-row items-center border-2 ${paymentMethod === "cash" ? "border-primary " : "border-transparent"}`}
        >
          <Ionicons
            className="mr-3"
            name="cash-outline"
            size={24}
            color={COLORS.primary}
          />
          <View className="ml-3 flex-1">
            <Text className="text-base font-bold">Cash on Delivery</Text>
            <Text className="text-secondary text-xs mt-1">
              Pay when you recive Order
            </Text>
          </View>
          {paymentMethod === "cash" && (
            <Ionicons
              name="checkmark-circle"
              size={24}
              color={COLORS.primary}
            />
          )}
        </TouchableOpacity>
        {/* Stripe Option */}
        <TouchableOpacity
          onPress={() => setPaymentMethod("stripe")}
          className={`bg-white p-4 rounded-xl mb-4 shadow-sm flex-row items-center border-2 ${paymentMethod === "stripe" ? "border-primary " : "border-transparent"}`}
        >
          <Ionicons
            className="mr-3"
            name="card-outline"
            size={24}
            color={COLORS.primary}
          />
          <View className="ml-3 flex-1">
            <Text className="text-base font-bold">Pay with Card</Text>
            <Text className="text-secondary text-xs mt-1">
              Credit or Debit Card
            </Text>
          </View>
          {paymentMethod === "stripe" && (
            <Ionicons
              name="checkmark-circle"
              size={24}
              color={COLORS.primary}
            />
          )}
        </TouchableOpacity>
      </ScrollView>
      {/* Order Summary */}
      <View className="p-4 bg-white shadow-lg border-t border-gray-100">
        <Text className="text-lg font-bold text-primary mb-4">
          Order Summary
        </Text>
        {/* Subtotal */}
        <View className=" flex-row justify-between mb-2">
          <Text className="text-secondary">SubTotal</Text>
          <Text className="font-bold">{cartTotal.toFixed(2)}</Text>
        </View>
        {/* Tax */}
        <View className=" flex-row justify-between mb-2">
          <Text className="text-secondary">Shipping</Text>
          <Text className="font-bold">{shipping.toFixed(2)}</Text>
        </View>
        {/* Tax */}
        <View className=" flex-row justify-between mb-2">
          <Text className="text-secondary">Tax</Text>
          <Text className="font-bold">{tax.toFixed(2)}</Text>
        </View>
        {/* Total */}
        <View className=" flex-row justify-between mb-6">
          <Text className="text-primary text-xl font-bold">Total</Text>
          <Text className="font-bold text-primary text-xl">
            {total.toFixed(2)}
          </Text>
        </View>
        {/* Place Order Button */}

        <TouchableOpacity
          className={`p-4 rounded-xl items-center ${loading ? "bg-gray-400" : "bg-primary"}`}
          onPress={handlePlaceHolder}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-lg ">Place Order</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default Checkout;
