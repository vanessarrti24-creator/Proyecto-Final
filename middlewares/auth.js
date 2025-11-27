export function requireLogin(req,res,next) {
  if(!req.session.usuario) return res.redirect("/login");
  next();
}

export function requireAdmin(req,res,next) {
  if(!req.session.usuario || req.session.usuario.rol !== "admin") {
    return res.render("error", { message: "Acceso restringido" });
  }
  next();
}
