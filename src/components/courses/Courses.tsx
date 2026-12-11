import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom';
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase.js";
import { Button } from '../ui/button.js';
import { Card, CardContent } from '../ui/card.js';
import {
  COURSES_COLLECTION,
  toCourse,
  fmt,
  fieldClass,
  filterLabelClass,
  primaryButton,
  quietButton,
  type Course,
} from './courseShared';

// The list of all courses. Each card links to that course's own page,
// /courses/<id>, which is CourseDetails.tsx.
export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Load every course once
  useEffect(() => {
    window.scrollTo(0, 0);
    const loadCourses = async () => {
      try {
        const snapshot = await getDocs(collection(db, COURSES_COLLECTION));
        const list: Course[] = [];
        snapshot.forEach((doc) => list.push(toCourse(doc.id, doc.data())));
        // Every document in the collection is shown, whatever its fields are called
        setCourses(list);
      } catch (error) {
        console.error("Error loading courses: ", error);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    };
    loadCourses();
  }, []);

  // Category options come from the courses themselves
  const categories = useMemo(
    () => Array.from(new Set(courses.map((course) => course.category).filter(Boolean))).sort(),
    [courses]
  );

  const visibleCourses = useMemo(() => {
    const search = searchText.trim().toLowerCase();
    return courses.filter((course) => {
      if (selectedCategory && course.category !== selectedCategory) return false;
      if (!search) return true;
      return [course.title, course.description, course.teacher].some((text) =>
        text.toLowerCase().includes(search)
      );
    });
  }, [courses, searchText, selectedCategory]);

  const hasFilters = searchText !== "" || selectedCategory !== "";
  const clearFilters = () => {
    setSearchText("");
    setSelectedCategory("");
  };

  return (
    <div className="min-h-screen bg-stone-100 pb-20">

      {/* Page header */}
      <div className="bg-lime-900 pb-28 pt-28 text-center text-white">
        <div className="container">
          <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Courses</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/85">
            Courses taught by the guides and hosts behind our retreats.
          </p>
        </div>
      </div>

      <div className="container">

        {/* Filters: overlaps the bottom of the header */}
        <div className="relative z-10 mx-auto -mt-12 grid max-w-3xl gap-4 rounded-2xl bg-white p-5 shadow-xl sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor="course-search" className={filterLabelClass}>Search</label>
            <input
              id="course-search"
              type="search"
              placeholder="Course, topic or teacher"
              className={fieldClass}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="course-category" className={filterLabelClass}>Category</label>
            <select
              id="course-category"
              className={`${fieldClass} cursor-pointer`}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              disabled={categories.length === 0}
            >
              <option value="">Any category</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <Button onClick={clearFilters} disabled={!hasFilters} className={quietButton}>
            Clear filters
          </Button>
        </div>

        {/* Loading, error and empty states */}
        {loading && (
          <p className="mt-16 text-center text-stone-600" role="status">Loading courses…</p>
        )}

        {loadError && (
          <div className="mx-auto mt-16 max-w-md text-center" role="alert">
            <h2 className="font-serif text-2xl font-semibold text-lime-900">Courses couldn't be loaded</h2>
            <p className="mt-2 text-stone-600">Check your connection and reload the page.</p>
          </div>
        )}

        {!loading && !loadError && courses.length === 0 && (
          <div className="mx-auto mt-16 max-w-md text-center">
            <h2 className="font-serif text-2xl font-semibold text-lime-900">No courses yet</h2>
            <p className="mt-2 text-stone-600">New courses will appear here as soon as they're listed.</p>
          </div>
        )}

        {!loading && courses.length > 0 && visibleCourses.length === 0 && (
          <div className="mx-auto mt-16 max-w-md text-center">
            <h2 className="font-serif text-2xl font-semibold text-lime-900">No courses match that search</h2>
            <p className="mt-2 text-stone-600">Try different words or clear the filters to see everything.</p>
            <Button onClick={clearFilters} className={`${primaryButton} mt-6`}>Clear filters</Button>
          </div>
        )}

        {/* Course cards */}
        {visibleCourses.length > 0 && (
          <>
            <p className="mt-12 text-sm text-stone-600">
              {visibleCourses.length} {visibleCourses.length === 1 ? "course" : "courses"}
            </p>
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleCourses.map((course) => (
                <Link
                  key={course.docId}
                  to={`/courses/${course.docId}`}
                  className="group block rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-700 focus-visible:ring-offset-2"
                >
                  <Card className="flex h-full flex-col overflow-hidden rounded-2xl border-none shadow-sm transition-shadow duration-300 group-hover:shadow-xl">
                    {/* Main picture: the course's `pic` field */}
                    <div className="aspect-[4/3] overflow-hidden bg-lime-900/10">
                      {course.imageUrl ? (
                        <img
                          src={course.imageUrl}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-serif text-6xl text-lime-900/40">
                          {course.title.charAt(0)}
                        </div>
                      )}
                    </div>

                    <CardContent className="flex flex-1 flex-col p-5">
                      {course.category && (
                        <p className="mb-2 self-start rounded-full bg-lime-700/10 px-3 py-0.5 text-xs font-medium text-lime-900">
                          {course.category}
                        </p>
                      )}
                      <h3 className="line-clamp-2 font-serif text-xl font-semibold text-lime-900">
                        {course.title}
                      </h3>
                      {course.teacher && (
                        <p className="mt-1 text-sm text-stone-600">with {course.teacher}</p>
                      )}
                      {course.description && (
                        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-stone-600">
                          {course.description}
                        </p>
                      )}
                      <div className="mt-auto flex items-center justify-between pt-5">
                        <span className="text-lg font-semibold text-stone-900">
                          {course.price > 0 ? `$${fmt(course.price)}` : "Price on request"}
                        </span>
                        <span className="text-sm font-semibold text-lime-700 underline-offset-4 group-hover:underline">
                          View course
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}