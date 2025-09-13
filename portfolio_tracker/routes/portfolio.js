import express from "express";
import Portfolio from "../models/Portfolio.js";
import Fund from "../models/Fund.js";
import { authMiddleware } from "../middleware/auth.js";
import FundNavHistory from "../models/FundNavHistory.js";
import FundLatestNav from "../models/FundLatestNav.js";


const router = express.Router();
router.post("/add", authMiddleware, async (req, res) => {
  try {
    const { schemeCode, units } = req.body;

    const fund = await Fund.findOne({ schemeCode });
    if (!fund) return res.status(404).json({ success: false, message: "Fund not found" });

    const fundNav = await FundLatestNav.findOne({ schemeCode });
    const purchaseNav = fundNav ? fundNav.nav : 0;  // use latest NAV

    const portfolioItem = new Portfolio({
      userId: req.user.id,
      schemeCode,
      units,
      purchaseNav
    });

    await portfolioItem.save();

    res.json({
      success: true,
      message: "Fund added to portfolio successfully",
      portfolio: {
        id: portfolioItem._id,
        schemeCode,
        schemeName: fund.schemeName,
        units,
        purchaseNav,
        addedAt: portfolioItem.createdAt
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});
router.get("/value", authMiddleware, async (req, res) => {
  try {
    const holdings = await Portfolio.find({ userId: req.user.id });
    let totalInvestment = 0;
    let currentValue = 0;

    const detailedHoldings = await Promise.all(
      holdings.map(async (item) => {
        const fund = await Fund.findOne({ schemeCode: item.schemeCode });

        // ✅ Fetch the latest NAV from FundLatestNav
        const latestNavData = await FundLatestNav.findOne({ schemeCode: item.schemeCode });
        const currentNav = latestNavData ? latestNavData.nav : 0; 

        // Make sure purchaseNav is stored in Portfolio
        const investedValue = item.units * item.purchaseNav; 
        const value = item.units * currentNav;

        totalInvestment += investedValue;
        currentValue += value;

        return {
          schemeCode: item.schemeCode,
          schemeName: fund.schemeName,
          units: item.units,
          currentNav,
          currentValue: value,
          investedValue,
          profitLoss: value - investedValue
        };
      })
    );

    res.json({
      success: true,
      data: {
        totalInvestment,
        currentValue,
        profitLoss: currentValue - totalInvestment,
        profitLossPercent: ((currentValue - totalInvestment) / totalInvestment) * 100,
        holdings: detailedHoldings
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get("/list", authMiddleware, async (req, res) => {
  const holdings = await Portfolio.find({ userId: req.user.id });
  res.json({ success: true, data: { totalHoldings: holdings.length, holdings } });
});

router.delete("/remove/:schemeCode", authMiddleware, async (req, res) => {
  const { schemeCode } = req.params;
  await Portfolio.findOneAndDelete({ userId: req.user.id, schemeCode });
  res.json({ success: true, message: "Fund removed from portfolio successfully" });
});

router.get("/history", authMiddleware, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Default: last 30 days
    const fromDate = startDate
      ? new Date(startDate)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const toDate = endDate ? new Date(endDate) : new Date();

    const history = await FundNavHistory.find({
      date: { $gte: fromDate.toISOString().split("T")[0], $lte: toDate.toISOString().split("T")[0] }
    }).sort({ date: 1 });

    res.json({
      success: true,
      data: history.map((h) => ({
        date: h.date,
        totalValue: h.nav, // later replace with user’s portfolio value calculation
        profitLoss: 0 // calculate if needed
      }))
    });
  } catch (err) {
    console.error("❌ Error fetching history:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});
export default router;
