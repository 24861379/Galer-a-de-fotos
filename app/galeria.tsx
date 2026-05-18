import { useState, useRef, useEffect } from "react";
import { View, Button, Image, FlatList, StyleSheet, Text, TouchableOpacity } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as FileSystem from "expo-file-system/legacy";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@galeria_fotos";

export default function Galeria() {
  const [permission, requestPermission] = useCameraPermissions();
  const [fotos, setfotos] = useState<string[]>([]);
  const [cameraVisible, setCameraVisible] = useState(false);
  const cameraRef = useRef<any>(null);

  useEffect(() => {
    cargarFotos();
  }, []);

  const cargarFotos = async () => {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (json) {
        setfotos(JSON.parse(json));
      }
    } catch (error) {
      console.warn("Error cargando fotos guardadas:", error);
    }
  };

  const guardarFotos = async (newfotos: string[]) => {
    setfotos(newfotos);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newfotos));
    } catch (error) {
      console.warn("Error guardando fotos:", error);
    }
  };

  if (!permission) return <View />;

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Button
          title="Permitir cámara"
          onPress={requestPermission}
        />
      </View>
    );
  }

  const tomarFoto = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();

      if (photo?.uri) {
        try {
          if (!FileSystem.documentDirectory) {
            throw new Error("No se encontró documentDirectory");
          }

          const photoFolder = FileSystem.documentDirectory + "photos/";

          await FileSystem.makeDirectoryAsync(photoFolder, {
            intermediates: true
          });

          const filename = `${Date.now()}.jpg`;
          const destino = photoFolder + filename;

          await FileSystem.copyAsync({
            from: photo.uri,
            to: destino
          });

          await guardarFotos([destino, ...fotos]);
          console.log("Foto guardada en:", destino);
          setCameraVisible(false);
        } catch (error) {
          console.warn("Error guardando la foto localmente:", error);
        }
      }
    }
  };

  if (cameraVisible) {
    return (
      <View style={{ flex: 1 }}>
        <CameraView
          ref={cameraRef}
          style={{ flex: 1 }}
        />

        <View style={styles.cameraControls}>
          <Button
          title="Cancelar"
          onPress={() => setCameraVisible(false)}/>
          <View style={styles.captureOuter}>
            <View
              style={styles.captureInner}
              onTouchEnd={tomarFoto}
            />
          </View>
        </View>
      </View>
    );
  }

  return (
    
    <View style={styles.container}>
      <FlatList
        data={fotos}
        numColumns={2}
        columnWrapperStyle={{
          justifyContent: "center"
      }}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <Image source={{ uri: item }} style={styles.image} />
        )}
      />

      <TouchableOpacity
        style={styles.captureButton}
        onPress={() => setCameraVisible(true)}> 
          <Text style={styles.captureButtonText}>
            Tomar Foto
          </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
    justifyContent:"space-between"
  },
  image: {
    width: "47%",
    height: 160,
    margin: "1%",
    borderRadius: 10
  },
  cameraControls: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    alignItems: "center"
  },
  captureOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 5,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center"
  },
  captureInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fff"
  },
  captureButton: {
    alignSelf: "center",
    backgroundColor: "#007AFF",
    paddingVertical: 16,
    paddingHorizontal: 40,
    marginTop: 15,
    borderRadius: 30,
    elevation: 6
  },
  captureButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold"
  }
});

