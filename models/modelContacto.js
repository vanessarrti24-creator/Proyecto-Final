import mongoose from "mongoose";

const contactoSchema = new mongoose.Schema({
  codigo: { 
    type: String,
    required: true,
    trim: true, 
    unique: false 
  },
  origen: {
    type: String,
    required: true, 
    trim: true,
    unique: false
  },
  destino: { 
    type: String,
    required: false,
    trim: true,
    unique: false
  },
  fecha_hora: { 
    type: Date,
    required: false,
    trim: true,
    unique: false
  },
  asientost: { 
    type: Number,
    required: false, 
    trim: true,
    unique: false
  }
});

export default mongoose.model("Vuelo", contactoSchema);
