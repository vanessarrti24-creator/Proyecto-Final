import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import methodOverride from "method-override";
import bodyParser from "body-parser";
import conectarBD from "./BD/bd.js";
import session from "express-session";
import MongoStore from "connect-mongo";
import loginRegistroRouter from "./routes/login_registro.js";
console.log("login_registroRouter importado:", loginRegistroRouter);

import indexRouter from "./routes/index.js";
import vuelosRouter from "./routes/vuelos.js";
import reservacionesRouter from "./routes/reservaciones.js";
import Usuario from "./models/modelUsuario.js";
import bcrypt from "bcrypt";
import adminRouter from "./routes/admin.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

(async () => {
  await conectarBD();

  // Verificar si ya existe un admin
  const existeAdmin = await Usuario.findOne({ rol: "admin" });
  if (!existeAdmin) {
    const hashed = await bcrypt.hash("admin123", 10); // contraseña inicial
    await Usuario.create({
      nombre: "Administrador",
      email: "admin@vuelo.com",
      password: hashed,
      rol: "admin"
    });
    console.log("Primer administrador creado: admin@vuelo.com / admin123");
  }
  })();

app.use(bodyParser.urlencoded({ extended: true }));
// Sesión antes de las rutas
app.use(session({
  secret: "clave-secreta", // cámbiala por algo seguro
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: "mongodb+srv://vanessarrti24userdb:g3ZO0lcU3ns0ilYc@cluster0.wjpc5lj.mongodb.net/?retryWrites=true&w=majority&appName=vuelos" })
}));
app.use("/admin", adminRouter);
app.use("/reservaciones", reservacionesRouter);

// Middleware global para usuario
app.use((req, res, next) => {
  res.locals.usuario = req.session?.usuario || null;
  next();
});

// Rutas
app.use("/", loginRegistroRouter);
app.use("/", indexRouter);
app.use("/vuelos", vuelosRouter);
app.use("/reservaciones", reservacionesRouter);

app.use(express.static("public"));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));

app.use(methodOverride("_method"));

const PORT = process.env.PORT || 3000;
(async () => {
  await conectarBD();
  app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
})();

app.use(express.static(path.join(__dirname, "public")));
