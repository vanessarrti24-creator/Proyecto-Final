// Todas las transacciones (insertar, editar, etc)
import Vuelo from "../models/modelContacto.js";

// Crear nuevo vuelo
export async function nuevoVuelo({ codigo, origen, destino, fecha_hora, asientost }) {
  try {
    const vuelo = new Vuelo({ codigo, origen, destino, fecha_hora, asientost });
    const respuestaMongo = await vuelo.save();
    return respuestaMongo;
  } catch (error) {
    console.error("Error al crear vuelo:", error);
    throw error;
  }
}

// Mostrar todos los vuelos
export async function mostrarVuelos() {
  try {
    const vuelosBD = await Vuelo.find();
    return vuelosBD;
  } catch (error) {
    console.error("Error al mostrar vuelos:", error);
    throw error;
  }
}

// Buscar vuelo por ID
export async function buscarVueloPorId(id) {
  try {
    const vueloBD = await Vuelo.findById(id);
    return vueloBD;
  } catch (error) {
    console.error("Error al buscar vuelo por ID:", error);
    throw error;
  }
}

// Editar vuelo
export async function editarVuelo({ id, codigo, origen, destino, fecha_hora, asientost }) {
  try {
    const respuestaMongo = await Vuelo.findByIdAndUpdate(
      id,
      { codigo, origen, destino, fecha_hora, asientost },
      { new: true, runValidators: true }
    );
    return respuestaMongo;
  } catch (error) {
    console.error("Error al editar vuelo:", error);
    throw error;
  }
}

// Borrar vuelo
export async function borrarVuelo(id) {
  try {
    const respuestaMongo = await Vuelo.findByIdAndDelete(id);
    return respuestaMongo;
  } catch (error) {
    console.error("Error al borrar vuelo:", error);
    throw error;
  }
}

// Buscar vuelo por código (búsqueda exacta)
export async function buscarVueloPorCodigo(codigo) {
  try {
    const vuelosBD = await Vuelo.find({ codigo });
    return vuelosBD;
  } catch (error) {
    console.error("Error al buscar vuelo por código:", error);
    throw error;
  }
}
