import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { auth } from "@/config/firebase";
import { colors } from "@/constants/theme";

export default function Index() {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.text}>Firebase підключено: {auth?.app.options.projectId}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    color: colors.text,
  },
});
