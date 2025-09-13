// jobs/updateNav.js (example file)
import cron from "node-cron";
import Portfolio from "../models/Portfolio.js";
import FundLatestNav from "../models/FundLatestNav.js";
import FundNavHistory from "../models/FundNavHistory.js";

// Dummy fetch function – replace with real API
async function fetchLatestNAV(schemeCode) {
  return {
    nav: parseFloat((Math.random() * 20).toFixed(4)), // random for testing
    date: new Date().toISOString().split("T")[0]       // YYYY-MM-DD
  };
}

async function updateLatestNAV(schemeCode, latestNav) {
  await FundLatestNav.findOneAndUpdate(
    { schemeCode },
    { nav: latestNav.nav, date: latestNav.date, updatedAt: new Date() },
    { upsert: true, new: true }
  );
}

async function addNAVHistory(schemeCode, latestNav) {
  await FundNavHistory.create({
    schemeCode,
    nav: latestNav.nav,
    date: latestNav.date,
    createdAt: new Date()
  });
}

// Cron job: runs every day at midnight
export const updateNavJob = cron.schedule("0 0 * * *", async () => {
  console.log("🔄 Starting daily NAV update...");
  try {
    const portfolioSchemes = await Portfolio.distinct("schemeCode");
    for (const schemeCode of portfolioSchemes) {
      const latestNav = await fetchLatestNAV(schemeCode);
      await updateLatestNAV(schemeCode, latestNav);
      await addNAVHistory(schemeCode, latestNav);
    }
    console.log("✅ NAV update completed successfully");
  } catch (err) {
    console.error("❌ NAV update failed:", err);
  }
}, {
  timezone: "Asia/Kolkata"
});
