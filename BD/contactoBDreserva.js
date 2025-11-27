import Reservacion from "../models/modelReservacion.js";

// Crear nueva reservación
export async function nuevaReservacion({ flight_id, passenger_name, passenger_email }) {
  try {
    const reservacion = new Reservacion({ flight_id, passenger_name, passenger_email });
    return await reservacion.save();
  } catch (error) {
    console.error("Error al crear reservación:", error);
    throw error;
  }
}

export async function mostrarReservaciones(filtro = {}) {
  try {
    return await Reservacion.find(filtro).populate("flight_id");
  } catch (error) {
    console.error("Error al mostrar reservaciones:", error);
    throw error;
  }
}

// Buscar por ID
export async function buscarReservacionPorId(id) {
  return await Reservacion.findById(id).populate("flight_id");
}

// Editar reservación
export async function editarReservacion(id, data) {
  return await Reservacion.findByIdAndUpdate(id, data, { new: true, runValidators: true });
}

// Cancelar reservación
export async function cancelarReservacion(id) {
  return await Reservacion.findByIdAndDelete(id);
}
