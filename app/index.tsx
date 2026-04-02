import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ImageBackground } from "react-native";
import { useRouter } from "expo-router";

export default function LandingPage() {
  const router = useRouter();

  return (
    <ImageBackground
      source={require("../assets/images/pink-bg.jpg")}   
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <View style={styles.center}>
          <Text style={styles.title}>Study Planner</Text>
          <Text style={styles.subtitle}>
            Organize your tasks.{'\n'}Stay focused. Be productive.
          </Text>
        </View>

        <View style={styles.bottom}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push("/login")}
          >
            <Text style={styles.primaryText}>Log In</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push("/register")}
          >
            <Text style={styles.secondaryText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(255, 240, 245, 0.50)", 
    padding: 24,
    justifyContent: "space-between",
  },
  center: {
    alignItems: "center",
    marginTop: 100,
  },
  title: {
    fontSize: 38,
    fontWeight: "800",
    color: "#c0266e",
    marginTop: 100,
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16.5,
    color: "#831843",
    textAlign: "center",
    lineHeight: 24,
    maxWidth: "85%",
  },
  bottom: {
    marginBottom: 50,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: "#db2777",
    paddingVertical: 16,
    borderRadius: 18,
  },
  primaryText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16.5,
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingVertical: 16,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#fce7f3",
  },
  secondaryText: {
    color: "#db2777",
    textAlign: "center",
    fontSize: 16.5,
    fontWeight: "700",
  },
});