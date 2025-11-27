import { Router } from "express";
import { requireLogin } from "../middlewares/auth.js";
import {
  nuevaReservacion,
  mostrarReservaciones,
  buscarReservacionPorId,
  editarReservacion,
  cancelarReservacion
} from "../BD/contactoBDreserva.js";
import { mostrarVuelos } from "../BD/contactoBD.js"; // para listar vuelos

const router = Router();

// Pantalla principal de reservaciones (dashboard pasajero)
router.get("/", requireLogin, async (req,res)=>{
  if(req.session.usuario.rol !== "pasajero"){
    return res.redirect("/login");
  }

  const reservations = await mostrarReservaciones({ passenger_email: req.session.usuario.email });
  res.render("reservaciones", {
    titulo: "Reservaciones",
    reservations,
    usuario: req.session.usuario
  });
});

// Lista detallada de reservaciones del pasajero
router.get("/mis_reservaciones", requireLogin, async (req,res)=>{
  const reservations = await mostrarReservaciones({ passenger_email: req.session.usuario.email });
  res.render("mis_reservaciones", { titulo: "Mis Reservaciones", reservations, usuario: req.session.usuario });
});

router.get("/nueva", requireLogin, async (req,res)=>{
  const flights = await mostrarVuelos();
  res.render("nueva_reservacion", { titulo: "Nueva Reservación", flights, usuario: req.session.usuario });
});

router.post("/nueva", requireLogin, async (req,res)=>{
  const { flight_id } = req.body;
  const { nombre, email } = req.session.usuario; // datos del login
  await nuevaReservacion({ flight_id, passenger_name: nombre, passenger_email: email });
  res.redirect("/reservaciones/mis_reservaciones");
});

router.get("/editar/:id", requireLogin, async (req,res)=>{
  const reservation = await buscarReservacionPorId(req.params.id);
  const flights = await mostrarVuelos();
  if(!reservation) return res.redirect("/reservaciones");
  if(req.session.usuario.rol === "pasajero" && reservation.passenger_email !== req.session.usuario.email){
    return res.render("error", { message: "No puedes editar esta reservación", usuario: req.session.usuario });
  }

  res.render("editar_reservacion", { titulo: "Editar Reservación", reservation, flights, usuario: req.session.usuario });
});

router.post("/editar/:id", requireLogin, async (req,res)=>{
  await editarReservacion(req.params.id, req.body);
  res.redirect("/reservaciones/mis_reservaciones");
});

router.get("/cancelar/:id", requireLogin, async (req,res)=>{
  const reservation = await buscarReservacionPorId(req.params.id);
  if(!reservation) return res.redirect("/reservaciones/mis_reservaciones");

  // Si es pasajero, verifica que la reservación sea suya
  if(req.session.usuario.rol === "pasajero" && reservation.passenger_email !== req.session.usuario.email){
    return res.render("error", { message: "No puedes cancelar esta reservación", usuario: req.session.usuario });
  }

  await cancelarReservacion(req.params.id);
  res.redirect("/reservaciones/mis_reservaciones");
});


export default router;