import { Router } from "express";
import bcrypt from "bcrypt";
import Usuario from "../models/modelUsuario.js";
import { requireLogin } from "../middlewares/auth.js";
import { upload } from "../middlewares/uploads.js";

const router = Router();

// Página inicial
router.get("/inicio", (req, res) => {
  res.render("inicio");
});

// Selección de rol
router.get("/seleccion-rol", (req, res) => {
  const { accion } = req.query;
  res.render("seleccion_rol", { accion });
});

// Login GET
router.get("/login", (req, res) => {
  const { rol } = req.query || "pasajero";
  res.render("login", { titulo: "Login", rol, error: null });
});

// Registro GET
router.get("/registro", (req, res) => {
  const { rol } = req.query || "pasajero";
  res.render("registro", { titulo: "Registro", rol, error: null });
});

// Registro POST
router.post("/registro", async (req, res) => {
  const { nombre, email, password, rol } = req.body;

  const hashed = await bcrypt.hash(password, 10);

  const existente = await Usuario.findOne({ email });
  if (existente) {
    return res.render("registro", {
      titulo: "Registro",
      rol,
      error: "Este correo ya está registrado"
    });
  }

  // Crear usuario
  const nuevoUsuario = await Usuario.create({
    nombre,
    email,
    password: hashed,
    rol,
    foto: "default.jpg" // por si no sube imagen
  });

  // Guardar en sesión solo lo necesario
  req.session.usuario = {
    _id: nuevoUsuario._id,
    nombre: nuevoUsuario.nombre,
    email: nuevoUsuario.email,
    rol: nuevoUsuario.rol,
    foto: nuevoUsuario.foto
  };

  // Redirigir según rol
  if (rol === "admin") {
    res.redirect("/login?rol=admin");
  } else {
    res.redirect("/reservaciones/mis_reservaciones");
  }
});

// Login POST
router.post("/login", async (req, res) => {
  const { email, password, rol } = req.body;

  const usuario = await Usuario.findOne({ email });

  if (!usuario)
    return res.render("login", {
      titulo: "Login",
      rol,
      error: "Usuario no encontrado"
    });

  const valido = await bcrypt.compare(password, usuario.password);
  if (!valido)
    return res.render("login", {
      titulo: "Login",
      rol,
      error: "Contraseña incorrecta"
    });

  // Verificar rol
  if (rol === "admin" && usuario.rol !== "admin") {
    return res.redirect("/seleccion-rol?accion=login");
  }

  // Guardar datos en sesión
  req.session.usuario = {
    _id: usuario._id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
    foto: usuario.foto
  };

  if (usuario.rol === "admin") {
    res.redirect("/vuelos");
  } else {
    res.redirect("/reservaciones/mis_reservaciones");
  }
});

// Mi Perfil GET
router.get("/MiPerfil", requireLogin, async (req, res) => {
  const usuario = await Usuario.findById(req.session.usuario._id);

  res.render("MiPerfil", {
    usuario,
    titulo: "Mi Perfil"
  });
});

// Mi Perfil POST (actualizar)
router.post(
  "/MiPerfil",
  requireLogin,
  upload.single("foto"),
  async (req, res) => {
    const { nombre, password } = req.body;
    const idUsuario = req.session.usuario._id;

    const updateData = {};

    if (nombre) updateData.nombre = nombre;

    if (password && password.trim() !== "") {
      updateData.password = await bcrypt.hash(password, 10);
    }

    if (req.file) {
      updateData.foto = req.file.filename;
    }

    const usuarioActualizado = await Usuario.findByIdAndUpdate(
      idUsuario,
      updateData,
      { new: true }
    );

    // Actualizar sesión
    req.session.usuario.nombre = usuarioActualizado.nombre;
    req.session.usuario.foto = usuarioActualizado.foto;

    res.redirect("/MiPerfil");
  }
);

export default router;

