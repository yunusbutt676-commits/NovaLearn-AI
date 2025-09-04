import { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";

export default function CourseForm() {
  const navigate = useNavigate();
  const { id: editId } = useParams(); // useParams for edit

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number>(0);
  const [published, setPublished] = useState(true);

  // Fetch course for edit
  useEffect(() => {
    if (!editId) return;
    const fetchCourse = async () => {
      try {
        const { data } = await api.get(`/courses/${editId}`);
        setTitle(data.title);
        setDescription(data.description);
        setPrice(data.price);
        setPublished(data.published);
      } catch (err) {
        console.error("Failed to fetch course:", err);
        toast.error("Failed to load course for editing");
      }
    };
    fetchCourse();
  }, [editId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/courses/${editId}`, { title, description, price, published });
        toast.success("Course updated successfully");
      } else {
        await api.post("/courses", { title, description, price, published });
        toast.success("Course added successfully");
      }
      navigate("/admin/courses"); // redirect back to admin courses
    } catch (err) {
      console.error("Failed to save course:", err);
      toast.error("Failed to save course");
    }
  };

  return (
    <div className="p-8 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-4">{editId ? "Edit Course" : "Add Course"}</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border p-2 rounded"
          required
        />
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border p-2 rounded"
          required
        />
        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          className="border p-2 rounded"
          required
        />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          Published
        </label>
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          {editId ? "Update Course" : "Add Course"}
        </button>
      </form>
    </div>
  );
}
