import { useState } from "react";
import api from "@/servicios/api";
import { guardarToken } from "@/storage/storage";
import {router} from "expo-router"
import { View, TextInput, Button, Alert, StyleSheet } from "react-native";


export default function Login() { 
    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("");
    const login = async () => {
        try {
            const response = await api.post("/login", { email: correo, password });
            await guardarToken(response.data.token);
            router.replace("/galeria");//push
        } catch (error: any) {
            const message = error?.response?.data?.message ?? error?.message ?? "Credenciales incorrectas";
            Alert.alert("Error", message);
            console.log("Login error:", error);
        }
    };

    return (
        <View style={styles.container}>
            <TextInput
                placeholder="Correo"
                placeholderTextColor="#666"
                keyboardAppearance="light"
                selectionColor="#000"
                value={correo}
                onChangeText={setCorreo}
                style={styles.input}
            />
            <TextInput
                placeholder="Contraseña"
                placeholderTextColor="#666"
                keyboardAppearance="light"
                selectionColor="#000"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                style={styles.input}
            />
            <Button title="Iniciar Sesión" onPress={login} />
        </View>
    );

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
        padding: 20,
    backgroundColor: "#fff"
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 15,
      padding: 10,
    backgroundColor: "#fff"
  }
});