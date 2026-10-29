const mongoose = require("mongoose");

// Generic atomic counter. The invoice serial lives in the document with _id "invoice".
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

module.exports = mongoose.model("Counter", counterSchema);
