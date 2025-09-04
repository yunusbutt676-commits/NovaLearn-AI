import { Router } from "express";
import {
  createCourse,
  updateCourse,
  deleteCourse,
  getPublishedCourses,
  getCourse,
  enrollCourse,
  enrolledCourses,
} from "../controllers/course.controller";
import { requireAdmin, requireAuth } from "../middlewares/auth";

const router = Router();

// ================== Public ==================
router.get("/", getPublishedCourses);

// ================== Student ==================
router.get("/enrolled", requireAuth, enrolledCourses);   // ✅ put before /:id
router.post("/enroll/:id", requireAuth, enrollCourse);

// ================== Public ==================
router.get("/:id", getCourse);

// ================== Admin ==================
router.post("/", requireAuth, requireAdmin, createCourse);
router.put("/:id", requireAuth, requireAdmin, updateCourse);
router.delete("/:id", requireAuth, requireAdmin, deleteCourse);

export default router;
