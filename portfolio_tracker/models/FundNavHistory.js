import mongoose from "mongoose";

const fundNavHistorySchema = new mongoose.Schema({
  schemeCode: { type: Number, required: true },
  nav: { type: Number, required: true },
  date: { type: String, required: true }, // DD-MM-YYYY format
}, { timestamps: true });

const FundNavHistory = mongoose.model("FundNavHistory", fundNavHistorySchema);
export default FundNavHistory;
