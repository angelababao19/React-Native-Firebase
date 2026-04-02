// register.tsx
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
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../src/config/firebase";

export default function RegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const handleRegister = async () => {
    if (!email || !password || !confirm) {
      return Alert.alert("Error", "Please fill all fields");
    }
    if (password !== confirm) {
      return Alert.alert("Error", "Passwords do not match");
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      router.replace("/home");
    } catch (e: any) {
      Alert.alert("Registration Error", e.message);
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
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>
            Start organizing your tasks today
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

            <TextInput
            placeholder="Confirm Password"
            secureTextEntry
            style={styles.input}
            value={confirm}
            onChangeText={setConfirm}
            />

            <TouchableOpacity style={styles.button} onPress={handleRegister}>
            <Text style={styles.buttonText}>Create Account</Text>
            </TouchableOpacity>

            <Text style={styles.bottomText}>
            Already have an account? {" "}
            <Text
                style={styles.link}
                onPress={() => router.push("/login")}
            >
                Log In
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