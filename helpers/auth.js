export function requireLogin(req,res,next){
  if(!req.session.user){
    return res.redirect("/login");
  }
  next();
}

export function requireRole(role){
  return (req,res,next)=>{
    if(!req.session.user) return res.redirect("/login");
    if(req.session.role !== role) return res.render("error", { message: "Acceso denegado" });
    next();
  };
}
