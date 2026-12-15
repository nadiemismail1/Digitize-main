import express from "express";
import {
  createBazaar,
  editBazaar,
  getBazaar,
  getAllBazaars
} from "../controllers/bazaarController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = express.Router();

// ✅ Only event office/admin can create or edit bazaars
router.post("/", requireAuth, requireRole("eventOffice", "admin"), createBazaar);
router.put("/:id", requireAuth, requireRole("eventOffice", "admin"), editBazaar);

// ✅ Public routes to view bazaars
router.get("/", getAllBazaars);
router.get("/:id", getBazaar);

export default router;
