import { Request, Response } from "express";
import { Course } from "../models/Course";
import { z } from "zod";

const courseSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(10),
  price: z.number().nonnegative(),
  published: z.boolean().optional()
});

// ================== Admin ==================

// Create a new course
export const createCourse = async (req: Request, res: Response) => {
  const parse = courseSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ success: false, errors: parse.error.flatten() });

  const course = await Course.create(parse.data);
  res.status(201).json({ success: true, course });
};

// Update a course
export const updateCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const parse = courseSchema.partial().safeParse(req.body);
    if (!parse.success) return res.status(400).json({ success: false, errors: parse.error.flatten() });

    const course = await Course.findByIdAndUpdate(id, parse.data, { new: true });
    if (!course) return res.status(404).json({ success: false, message: "Course not found" });

    res.status(200).json({ success: true, course });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Delete a course
export const deleteCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const course = await Course.findByIdAndDelete(id);
    if (!course) return res.status(404).json({ success: false, message: "Course not found" });

    res.status(200).json({ success: true, message: "Course deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// List all published courses (public)
export const getPublishedCourses = async (_req: Request, res: Response) => {
  try {
    const courses = await Course.find({ published: true })
      .sort({ createdAt: -1 })
      .select("-students"); // remove students array for public listing
    res.status(200).json({ success: true, courses });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get course by ID (public)
export const getCourse = async (req: Request, res: Response) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: "Course not found" });
    res.status(200).json({ success: true, course });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ================== Student ==================

// Enroll in a course by ID
export const enrollCourse = async (req: Request, res: Response) => {
  try {
    const courseId = req.params.id;
    const studentId = (req as any).user.id;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: "Course not found" });

    // ✅ Ensure students array exists
    if (!Array.isArray(course.students)) {
      course.students = [];
    }

    // ✅ Use equals() for ObjectId comparison
    if (!course.students.some((s: any) => s.equals(studentId))) {
      course.students.push(studentId);
      await course.save();
    }

    res.status(200).json({ success: true, message: "Enrolled successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// List all courses the student is enrolled in
export const enrolledCourses = async (req: Request, res: Response) => {
  try {
    const studentId = (req as any).user.id;
    const courses = await Course.find({ students: studentId });
    res.status(200).json({ success: true, courses });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
