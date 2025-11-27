import { Router } from "express";
const router = Router();

router.get("/", (req,res)=>{
  res.render("inicio", { titulo: "Bienvenida" });
});

router.get("/MiPerfil", (req, res) => {
    res.render("MiPerfil");
});
/*router.get("/", (req,res)=>{
  if(req.session.usuario){
    // Si está logueado, redirige según el rol
    if(req.session.usuario.rol === "admin"){
      return res.redirect("/vuelos"); // o /reservaciones si prefieres
    } else {
      return res.redirect("/reservaciones/nueva");
    }
  }
  // Si no está logueado, muestra el login
  res.redirect("/login");
});*/

export default router;
