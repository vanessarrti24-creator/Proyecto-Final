//Para conectar con la base de datos
import mongoose from "mongoose"

async function conectarBD(){
	try{
		const conexion = await mongoose.connect("mongodb+srv://vanessarrti24userdb:g3ZO0lcU3ns0ilYc@cluster0.wjpc5lj.mongodb.net/?retryWrites=true&w=majority&appName=vuelos")
		//const conexion = moongose.connect("mongodb://localhost:27017/backend1")
		console.log("Conexion establecida con Mongo Atlas")
	}
	catch(err){
		console.log("Error "+err)
	}
}

export default conectarBD