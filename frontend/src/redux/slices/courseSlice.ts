import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface Course {
  _id: string;
  title: string;
  description: string;
  price: number;
  published: boolean;
}

interface CourseState {
  courses: Course[];
}

const initialState: CourseState = { courses: [] };

const courseSlice = createSlice({
  name: "course",
  initialState,
  reducers: {
    setCourses: (state, action: PayloadAction<Course[]>) => {
      state.courses = action.payload;
    },
    addCourse: (state, action: PayloadAction<Course>) => {
      state.courses.push(action.payload);
    },
    updateCourse: (state, action: PayloadAction<Course>) => {
      state.courses = state.courses.map((c) =>
        c._id === action.payload._id ? action.payload : c
      );
    },
    deleteCourse: (state, action: PayloadAction<string>) => {
      state.courses = state.courses.filter((c) => c._id !== action.payload);
    },
  },
});

export const { setCourses, addCourse, updateCourse, deleteCourse } =
  courseSlice.actions;
export default courseSlice.reducer;
