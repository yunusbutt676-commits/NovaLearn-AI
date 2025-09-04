interface CourseProps {
  course: {
    _id: string;
    title: string;
    description: string;
    price: number;
    published: boolean;
  };
}

export default function CourseCard({ course }: CourseProps) {
  return (
    <div className="border rounded p-4 shadow hover:shadow-lg">
      <h2 className="font-bold text-lg">{course.title}</h2>
      <p className="text-gray-600">{course.description}</p>
      <p className="font-semibold">Price: ${course.price}</p>
      <p className={course.published ? "text-green-600" : "text-red-600"}>
        {course.published ? "Published" : "Unpublished"}
      </p>
    </div>
  );
}
