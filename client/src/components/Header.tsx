import { View, Text, Image } from "react-native";

import { HeaderProps } from "../../constants/types";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../constants";
import { TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useCart } from "@/context/CartContext";

const Header = ({
  title,
  showBack,
  showSearch,
  showCart,
  showMenu,
  showLogo,
}: HeaderProps) => {
  const router = useRouter();
  const { itemCount } = useCart();
  return (
    <View className="flex-row items-center justify-between px-4 py-3 bg-white">
      <View className="flex-row items-center flex-1">
        {showBack && (
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        )}
        {showMenu && (
          <TouchableOpacity onPress={() => router.back()} className="mr-3 mt-3">
            <Ionicons name="menu-outline" size={22} color={COLORS.primary} />
          </TouchableOpacity>
        )}
        {showLogo ? (
          <View className="flex-1">
            <Image
              source={require("@/assets/logo.png")}
              style={{
                width: "100%",
                height: 24,
              }}
              resizeMode="contain"
            />
          </View>
        ) : (
          title && (
            <Text className="text-xl font-bold text-primary text-center flex-1 mr-8">
              {title}
            </Text>
          )
        )}
      </View>
      {!title && !showSearch && <View className="flex-1" />}
      <View className="flex-row items-center gap-4">
        {showSearch && (
          <TouchableOpacity onPress={() => router.back()} className="mr-3 mt-3">
            <Ionicons name="search-outline" size={22} color={COLORS.primary} />
          </TouchableOpacity>
        )}
        {showCart && (
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/cart")}
            className="mr-3 mt-3"
          >
            <View className="relative">
              <Ionicons name="bag-outline" size={22} color={COLORS.primary} />
              <View className="absolute -top-2 -right-3 bg-accent w-4 h-4 rounded-full items-center justify-center ">
                <Text className="text-white text-[10px] font-bold">
                  {itemCount}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default Header;
