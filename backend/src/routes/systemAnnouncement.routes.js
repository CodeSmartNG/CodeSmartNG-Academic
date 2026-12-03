import express from "express";
import { protect, authorize } from "../middleware/auth.js";
import { sendSystemAnnouncement, getSystemAnnouncements } from "../controllers/systemAnnouncement.controller.js";

const router = express.Router();

// Only Super Admin can do this
router.use(protect, authorize("super_admin"));

router.post("/", sendSystemAnnouncement);
router.get("/", getSystemAnnouncements);

export default router;
