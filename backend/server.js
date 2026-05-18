const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const SECRET = "mi_clave_super_secreta";

app.get("/", (req, res) => {
    res.send("Servidor backend activo");
});

app.post("/login", (req, res) => {
    console.log("BODY RECIBIDO:", req.body);

    const email = req.body.email || req.body.correo;
    const password = req.body.password;

    console.log("EMAIL:", `"${email}"`);
    console.log("PASSWORD:", `"${password}"`);

    // Credenciales
    if (email === "usuario@test.com" && password === "123456") {
        const token = jwt.sign({ email }, SECRET, { expiresIn: "1h" });

        return res.json({ token });
    }

    res.status(401).json({
        message: "Credenciales inválidas"
    });
});

app.listen(3000, "0.0.0.0", () => {
    console.log("Servidor corriendo en puerto 3000");
});