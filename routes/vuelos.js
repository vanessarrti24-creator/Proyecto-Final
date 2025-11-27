import { Router } from "express";
import { requireAdmin } from "../middlewares/auth.js";
import {
  nuevoVuelo,
  mostrarVuelos,
  buscarVueloPorId,
  editarVuelo,
  borrarVuelo
} from "../BD/contactoBD.js";

const router = Router();

router.get("/", async (req, res) => {
  const flights = await mostrarVuelos();
  res.render("vuelos", { titulo: "Vuelos", flights, usuario: req.session.usuario });
});

router.get("/nuevo", requireAdmin, (req,res)=>{
  res.render("nuevo_vuelo", { titulo: "Nuevo Vuelo", usuario: req.session.usuario });
});

router.post("/nuevo", requireAdmin, async (req,res)=>{
  const { codigo, origen, destino, fecha_hora, asientost } = req.body;
  await nuevoVuelo({ codigo, origen, destino, fecha_hora, asientost });
  res.redirect("/vuelos");
});

router.get("/editar/:id", async (req, res) => {
  const flight = await buscarVueloPorId(req.params.id);
  if (!flight) return res.redirect("/vuelos");
  res.render("editar_vuelo", { titulo: "Editar Vuelo", flight, usuario: req.session.usuario });
});

router.post("/editar/:id", async (req, res) => {
  const { code, origin, destination, departure, seats_total } = req.body;
  await editarVuelo({
    id: req.params.id,
    codigo: code,
    origen: origin,
    destino: destination,
    fecha_hora: departure,
    asientost: seats_total
  });
  res.redirect("/vuelos");
});

router.get("/borrar/:id", async (req, res) => {
  await borrarVuelo(req.params.id);
  res.redirect("/vuelos");
});

export default router;

