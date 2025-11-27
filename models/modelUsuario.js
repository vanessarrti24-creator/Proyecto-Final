import mongoose from "mongoose";

const usuarioSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // se guardará encriptada
  rol: { type: String, enum: ["pasajero", "admin"], default: "pasajero" },
  foto: { type: String, default: "default.jpg" }
});

const Usuario = mongoose.model("Usuario", usuarioSchema);
export default Usuario;
