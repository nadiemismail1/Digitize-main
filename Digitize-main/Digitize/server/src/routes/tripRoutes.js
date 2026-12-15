import express from "express";
import {
  createTrip,
  editTrip,
  getTrip,
  getAllTrips
} from "../controllers/TripController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.post("/", requireAuth, requireRole("eventOffice", "admin"), createTrip);
router.put("/:id", requireAuth, requireRole("eventOffice", "admin"), editTrip);
router.get("/", getAllTrips);
router.get("/:id", getTrip);

export default router;