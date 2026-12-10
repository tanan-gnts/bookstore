import { useEffect, useState } from "react";
import { getCourses, getCourseBooks, type Course } from "../api";
import { formatPrice } from "../utils/formatPrice";
import type { Book } from "../types";

type Props = {
    onSelectBook: (id: number) => void;
};

export default function CourseTextbooks({ onSelectBook }: Props) {
    const [courses, setCourses] = useState<Course[]>([]);
    const [selectedCourse, setSelectedCourse] = useState("");
    const [books, setBooks] = useState<Book[]>([]);
    const [loadingCourses, setLoadingCourses] = useState(true);
    const [loadingBooks, setLoadingBooks] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        getCourses()
            .then(setCourses)
            .catch(() => setError("Unable to load courses."))
            .finally(() => setLoadingCourses(false));
    }, []);

    async function handleCourseChange(courseId: string) {
        setSelectedCourse(courseId);
        setBooks([]);
        setError(null);

        if (!courseId) return;

        setLoadingBooks(true);

        try {
            setBooks(await getCourseBooks(Number(courseId)));
        } catch {
            setError("Unable to load textbooks for this course.");
        } finally {
            setLoadingBooks(false);
        }
    }

    return (
        <section className="course-section">
            <div className="course-heading">
                <p className="eyebrow">UNIVERSITY TEXTBOOK STORE</p>
                <h2>Find textbooks by course</h2>
                <p>Select a course to see its required textbooks.</p>
            </div>

            <label className="course-select-label" htmlFor="course-select">
                Select a course
            </label>

            <select
                id="course-select"
                value={selectedCourse}
                onChange={(event) => handleCourseChange(event.target.value)}
                disabled={loadingCourses}
            >
                <option value="">
                    {loadingCourses ? "Loading courses..." : "Choose a course"}
                </option>
                {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                        {course.code} — {course.name}
                    </option>
                ))}
            </select>

            {error && <p className="course-error">{error}</p>}

            {loadingBooks && <p>Loading textbooks...</p>}

            {selectedCourse && !loadingBooks && !error && books.length === 0 && (
                <p>No textbooks are linked to this course yet.</p>
            )}

            {books.length > 0 && (
                <div className="course-book-list">
                    {books.map((book) => (
                        <button
                            type="button"
                            className="course-book-item"
                            key={book.id}
                            onClick={() => onSelectBook(book.id)}
                        >
                            <span>
                                <strong>{book.title}</strong>
                                <small>{book.author} · {book.category}</small>
                            </span>
                            <span className="course-book-price">
                                {formatPrice(book.priceCents)}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
}

