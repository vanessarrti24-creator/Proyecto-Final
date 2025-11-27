import mongoose from "mongoose";

const reservacionSchema = new mongoose.Schema({
  flight_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Vuelo", // referencia al modelo de vuelos
    required: true
  },
  passenger_name: { type: String, required: true },
  passenger_email: { type: String, required: true }
});

const Reservacion = mongoose.model("Reservacion", reservacionSchema);

export default Reservacion;
