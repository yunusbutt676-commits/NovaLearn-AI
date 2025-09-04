"use client";

import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../redux/store";
import { setCourses } from "../redux/slices/courseSlice";
import api from "../api/axios";
import { toast } from "react-hot-toast";
import CourseCard from "../components/CourseCard";
import Navbar from "../components/Navbar";

interface CourseFormState {
  _id?: string;
  title: string;
  description: string;
  price: number;
  published: boolean;
}

export default function AdminCourses() {
  const courses = useSelector((state: RootState) => state.course.courses) || [];
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<CourseFormState>({
    title: "",
    description: "",
    price: 0,
    published: true,
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const { data } = await api.get("/courses");
        dispatch(setCourses(Array.isArray(data) ? data : data.courses || []));
      } catch (err) {
        console.error(err);
        toast.error("Failed to load courses");
      }
    };
    fetchCourses();
  }, [dispatch]);

  const openModalForAdd = () => {
    setForm({ title: "", description: "", price: 0, published: true });
    setEditingId(null);
    setModalOpen(true);
  };

  const openModalForEdit = (course: CourseFormState & { _id: string }) => {
    setForm({
      title: course.title,
      description: course.description,
      price: course.price,
      published: course.published,
    });
    setEditingId(course._id);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/courses/${editingId}`, form);
        toast.success("Course updated");
      } else {
        await api.post("/courses", form);
        toast.success("Course added");
      }
      setModalOpen(false);
      const { data } = await api.get("/courses");
      dispatch(setCourses(Array.isArray(data) ? data : data.courses || []));
    } catch (err) {
      console.error(err);
      toast.error("Failed to save course");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    try {
      await api.delete(`/courses/${id}`);
      toast.success("Course deleted");
      dispatch(setCourses(courses.filter((c) => c._id !== id)));
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete course");
    }
  };

  return (
    <>
      <Navbar />

      <div className="p-8 max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Admin Courses</h1>
          {user?.role === "admin" && (
            <button
              onClick={openModalForAdd}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
            >
              Add Course
            </button>
          )}
        </div>

        {/* Courses Grid */}
        {courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((course) => (
              <div key={course._id} className="border p-4 rounded shadow">
                <CourseCard course={course} />
                {user?.role === "admin" && (
                  <div className="flex justify-between mt-4">
                    <button
                      onClick={() => openModalForEdit(course)}
                      className="bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(course._id)}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 transition"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No courses found. Add a course to get started.</p>
        )}

        {/* Modal */}
        {modalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white p-6 rounded shadow max-w-lg w-full relative">
              <h2 className="text-xl font-bold mb-4">
                {editingId ? "Edit Course" : "Add Course"}
              </h2>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="Title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="border p-2 rounded"
                  required
                />
                <textarea
                  placeholder="Description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="border p-2 rounded"
                  required
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="border p-2 rounded"
                  required
                />
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  />
                  Published
                </label>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                  >
                    {editingId ? "Update" : "Add"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
