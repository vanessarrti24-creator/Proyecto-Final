import { Router } from "express";
import Usuario from "../models/modelUsuario.js";
import { requireLogin } from "../middlewares/auth.js";
import { mostrarReservaciones, buscarReservacionPorId, editarReservacion, cancelarReservacion} from "../BD/contactoBDreserva.js";
import { nuevoVuelo } from "../BD/contactoBD.js";
import { mostrarVuelos } from "../BD/contactoBD.js";

const router = Router();

// Middleware para verificar rol admin
function requireAdmin(req,res,next){
  if(!req.session.usuario || req.session.usuario.rol !== "admin"){
    return res.redirect("/login");
  }
  next();
}

// Ver todos los usuarios (para cambiar roles)
router.get("/usuarios", requireLogin, requireAdmin, async (req,res)=>{
  const usuarios = await Usuario.find();
  res.render("admin_usuarios", { titulo:"Usuarios", usuarios, usuario:req.session.usuario });
});

// Cambiar rol de pasajero a admin
router.post("/usuarios/:id/upgrade", requireLogin, requireAdmin, async (req,res)=>{
  await Usuario.findByIdAndUpdate(req.params.id, { rol:"admin" });
  res.redirect("/admin/usuarios");
});

router.post("/usuarios/:id/downgrade", requireLogin, requireAdmin, async (req,res)=>{
  await Usuario.findByIdAndUpdate(req.params.id, { rol:"pasajero" });
  res.redirect("/admin/usuarios");
});

// Agregar vuelo
router.get("/vuelos/nuevo", requireLogin, requireAdmin, (req,res)=>{
  res.render("nuevo_vuelo", { titulo:"Agregar vuelo", usuario:req.session.usuario });
});

router.post("/vuelos/nuevo", requireLogin, requireAdmin, async (req,res)=>{
  const { codigo, origen, destino, fecha_hora, asientos } = req.body;
  await nuevoVuelo({ codigo, origen, destino, fecha_hora, asientos });
  res.redirect("/vuelos");
});

// Ver todas las reservaciones
router.get("/reservaciones", requireLogin, requireAdmin, async (req,res)=>{
  const reservations = await mostrarReservaciones();
  res.render("admin_reservaciones", { titulo:"Todas las reservaciones", reservations, usuario:req.session.usuario });
});

// Editar reservación (admin)
router.get("/reservaciones/editar/:id", requireLogin, requireAdmin, async (req,res)=>{
  const reservation = await buscarReservacionPorId(req.params.id);
  if(!reservation) return res.redirect("/admin/reservaciones");

  const flights = await mostrarVuelos(); // para que el admin pueda cambiar vuelo
  res.render("editar_reservacion", { titulo:"Editar Reservación", reservation, flights, usuario:req.session.usuario });
});

router.post("/reservaciones/editar/:id", requireLogin, requireAdmin, async (req,res)=>{
  await editarReservacion(req.params.id, req.body);
  res.redirect("/admin/reservaciones");
});

// Borrar reservación (admin)
router.get("/reservaciones/borrar/:id", requireLogin, requireAdmin, async (req,res)=>{
  await cancelarReservacion(req.params.id);
  res.redirect("/admin/reservaciones");
});

router.get("/reservaciones/cancelar/:id", requireLogin, requireAdmin, async (req,res)=>{
  const reservacion = await buscarReservacionPorId(req.params.id);
  if(!reservacion) return res.redirect("/admin/reservaciones");

  await cancelarReservacion(req.params.id);
  res.redirect("/admin/reservaciones");
});

router.get("/MiPerfil", function (req, res){
  res.render("MiPerfil.ejs")
}) 


export default router;
