import * as SecureStore from "expo-secure-store";

export const guardarToken = async (token: string) => {
    await SecureStore.setItemAsync("token", token);
};

export const obtenerToken = async () => {
    return await SecureStore.getItemAsync("token");
};

export const eliminarToken = async () => {
    await SecureStore.deleteItemAsync("token");
};