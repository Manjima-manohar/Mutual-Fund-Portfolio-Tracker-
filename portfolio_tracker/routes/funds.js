// routes/funds.js
import express from "express";
import Fund from "../models/Fund.js";
import FundLatestNav from "../models/FundLatestNav.js";
import FundNavHistory from "../models/FundNavHistory.js";

const router = express.Router();

// GET /api/funds?search=bluechip&page=1&limit=20
router.get("/", async (req, res) => {
  try {
    const { search = "", page = 1, limit = 20 } = req.query;
    const query = search
      ? { schemeName: { $regex: search, $options: "i" } } // case-insensitive search
      : {};

    const funds = await Fund.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const totalFunds = await Fund.countDocuments(query);
    const totalPages = Math.ceil(totalFunds / limit);

    res.json({
      success: true,
      data: {
        funds,
        pagination: {
          currentPage: Number(page),
          totalPages,
          totalFunds,
          hasNext: Number(page) < totalPages,
          hasPrev: Number(page) > 1
        }
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get("/:schemeCode/nav", async (req, res) => {
  try {
    const { schemeCode } = req.params;

    // Find the fund
    const fund = await Fund.findOne({ schemeCode });
    if (!fund) {
      return res.status(404).json({ success: false, message: "Fund not found" });
    }

    // Get latest NAV
    const latestNav = await FundLatestNav.findOne({ schemeCode });

    // Get last 30 days NAV history
    const history = await FundNavHistory.find({ schemeCode })
      .sort({ date: -1 })
      .limit(30);

    res.json({
      success: true,
      data: {
        schemeCode: fund.schemeCode,
        schemeName: fund.schemeName,
        currentNav: latestNav?.nav || null,
        asOn: latestNav?.date || null,
        history: history.map(h => ({
          date: h.date,
          nav: h.nav
        }))
      }
    });
  } catch (err) {
    console.error("❌ NAV Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
