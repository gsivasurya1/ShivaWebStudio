export interface Course {
  id: string;
  name: string;
  description: string;
  thumbnailUrl: string;
  createdAt: string;
  videoCount?: number;
  pdfCount?: number;
}

export interface Video {
  id: string;
  courseId: string;
  title: string;
  thumbnailUrl: string;
  videoUrl: string;
  createdAt: string;
}

export interface Pdf {
  id: string;
  courseId: string;
  title: string;
  pdfUrl: string;
  createdAt: string;
}

export interface CourseDetail {
  course: Course;
  videos: Video[];
  pdfs: Pdf[];
}

export interface Stats {
  totalCourses: number;
  totalVideos: number;
  totalPdfs: number;
  dbType?: string;
  dbStatus?: string;
  mongoUriProvided?: boolean;
}
