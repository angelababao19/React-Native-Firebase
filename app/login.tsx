// login.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
} from "react-native";
import { useRouter } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../src/config/firebase";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      return Alert.alert("Error", "Please fill all fields");
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace("/home");
    } catch (e: any) {
      Alert.alert("Login Error", e.message);
    }
  };

  return (
    <ImageBackground
      source={require("../assets/images/pink-bg.jpg")}   
      style={styles.background}
      resizeMode="cover"
    >
        <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
        >
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.replace("/")}
            >
                <Text style={styles.back}>← Back</Text>
            </TouchableOpacity>

            <View style={styles.content}>
                <Text style={styles.title}>Welcome Back</Text>
                <Text style={styles.subtitle}>
                Log in to continue organizing your day
                </Text>

                <TextInput
                placeholder="Email address"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                />

                <TextInput
                placeholder="Password"
                secureTextEntry
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                />

                <TouchableOpacity style={styles.button} onPress={handleLogin}>
                <Text style={styles.buttonText}>Log In</Text>
                </TouchableOpacity>

                <Text style={styles.bottomText}>
                Don’t have an account? {" "}
                <Text
                    style={styles.link}
                    onPress={() => router.push("/register")}
                >
                     Sign Up
                </Text>
                </Text>
            </View>
        </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "rgba(255, 240, 245, 0.50)",
    padding: 24,
  },
  backButton: {
    marginTop: 50,
    marginBottom: 20,
  },
  back: {
    fontSize: 17,
    color: "#db2777",
    fontWeight: "600",
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#c0266e",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#9f1239",
    marginBottom: 40,
  },
  input: {
    backgroundColor: "#ffffff",
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 16,
    marginBottom: 14,
    fontSize: 16,
    color: "#831843",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  button: {
    backgroundColor: "#db2777",
    paddingVertical: 16,
    borderRadius: 18,
    marginTop: 10,
    shadowColor: "#831843",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16.5,
    fontWeight: "700",
  },
  bottomText: {
    textAlign: "center",
    marginTop: 30,
    color: "#9f1239",
    fontSize: 15,
  },
  link: {
    color: "#db2777",
    fontWeight: "700",
  },
});