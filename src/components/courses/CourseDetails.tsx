import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom';
import { doc, getDoc, getDocs, query, where, limit, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import StripeCheckout from 'react-stripe-checkout';
import { db } from "../../firebase.js";
import { Button } from '../ui/button.js';
import {
  STRIPE_KEY,
  PAYMENT_ENDPOINT,
  COURSES_COLLECTION,
  PURCHASES_COLLECTION,
  toCourse,
  fmt,
  primaryButton,
  type Course,
} from './courseShared';

// The extra fields the List a Course page saves. They are read here, straight
// from the Firestore document, so this page works with any version of
// courseShared.ts.
const readExtras = (data: any) => ({
  level: String(data?.courseLevel || ""),
  duration: String(data?.courseDuration || ""),
  lessonCount: Number(data?.lessonCount) || 0,
  pics: (Array.isArray(data?.pics) ? data.pics.filter(Boolean) : []) as string[],
  previewVideo: String(data?.previewVideo || ""),
});

// One course on its own page: /courses/<id>.
// The id in the address is normally the course's Firestore document id; a
// courseId is also accepted.
export default function CourseDetails() {
  // Works whatever the route calls its parameter (:id, :courseId, ...)
  const params = useParams();
  const id = params.id ?? Object.values(params)[0];

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [errorCode, setErrorCode] = useState("");
  const [extras, setExtras] = useState(readExtras({}));

  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const [paidEmail, setPaidEmail] = useState("");

  // Load this course
  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    setLoadError(false);
    setCourse(null);
    setPaidEmail("");
    setPayError("");

    setErrorCode("");
    setExtras(readExtras({}));

    let cancelled = false;
    const show = (docId: string, data: any) => {
      if (cancelled) return;
      setCourse(toCourse(docId, data));
      setExtras(readExtras(data));
    };

    const loadCourse = async () => {
      if (!id) {
        console.warn('CourseDetails: no id in the address. The route should look like <Route path="/courses/:id" element={<CourseDetails />} />');
        if (!cancelled) setLoading(false);
        return;
      }
      try {
        const courses = collection(db, COURSES_COLLECTION);

        // 1. The id in the address is the Firestore document id
        const snapshot = await getDoc(doc(courses, String(id)));
        if (snapshot.exists()) {
          show(snapshot.id, snapshot.data());
          return;
        }

        // 2. Otherwise it may be the course's own courseId or id field
        for (const field of ["courseId", "id"]) {
          const found = await getDocs(query(courses, where(field, "==", String(id)), limit(1)));
          if (!found.empty) {
            show(found.docs[0].id, found.docs[0].data());
            return;
          }
        }
        console.warn(`CourseDetails: nothing in "${COURSES_COLLECTION}" matches "${id}"`);
      } catch (error: any) {
        console.error("Error loading course: ", error);
        if (!cancelled) {
          setLoadError(true);
          setErrorCode(String(error?.code || error?.message || ""));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadCourse();
    return () => { cancelled = true; };
  }, [id]);

  // Stripe has checked the card and handed back a one-time token.
  // Send it to the server, which makes the actual charge.
  const makePayment = async (token: any, course: Course) => {
    setPaying(true);
    setPayError("");
    try {
      // Change this body to match whatever your course payment route expects.
      const response = await fetch(PAYMENT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          product: {
            name: course.title,
            price: course.price,
            courseId: course.id,
          },
        }),
      });
      if (!response.ok) throw new Error(`Payment server answered ${response.status}`);

      // Keep a record so you can see who bought what. The charge has already
      // succeeded, so a failure here must not look like a failed payment.
      try {
        await addDoc(collection(db, PURCHASES_COLLECTION), {
          courseId: course.id,
          courseTitle: course.title,
          hostId: course.hostId,
          amount: course.price,
          buyerEmail: token.email || "",
          buyerUid: getAuth().currentUser?.uid || null,
          stripeTokenId: token.id || "",
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        console.error("Payment succeeded but the purchase record wasn't saved: ", error);
      }

      setPaidEmail(token.email || "your email address");
    } catch (error) {
      console.error("Error taking payment: ", error);
      setPayError(
        "The payment didn't go through. Check your statement before trying again, and contact us if you see a charge."
      );
    } finally {
      setPaying(false);
    }
  };

  const backLink = (
    <Link
      to="/courses"
      className="inline-flex items-center gap-1 text-sm font-semibold text-lime-700 underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-700"
    >
      <span aria-hidden="true">←</span> All courses
    </Link>
  );

  // Loading, error and not-found states
  if (loading || loadError || !course) {
    return (
      <div className="min-h-screen bg-stone-100 pb-20 pt-28">
        <div className="container">
          {backLink}
          {loading ? (
            <p className="mt-16 text-center text-stone-600" role="status">Loading course…</p>
          ) : (
            <div className="mx-auto mt-16 max-w-md text-center" role="alert">
              <h1 className="font-serif text-2xl font-semibold text-lime-900">
                {loadError ? "This course couldn't be loaded" : "This course doesn't exist"}
              </h1>
              <p className="mt-2 text-stone-600">
                {loadError
                  ? errorCode.includes("permission")
                    ? "The site isn't allowed to read this course yet."
                    : "Check your connection and reload the page."
                  : "It may have been removed, or the link may be wrong."}
              </p>
              {loadError && errorCode && (
                <p className="mt-2 text-xs text-stone-400">Error: {errorCode}</p>
              )}
              <Link
                to="/courses"
                className={`${primaryButton} mt-6 inline-flex items-center justify-center py-2.5`}
              >
                See all courses
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 pb-20 pt-28 text-stone-900">
      <div className="container">
        {backLink}

        <div className="mt-6 grid gap-8 lg:grid-cols-3">

          {/* Course content */}
          <div className="min-w-0 lg:col-span-2">
            {/* Main picture: the course's `pic` field */}
            {course.imageUrl ? (
              <img
                src={course.imageUrl}
                alt=""
                className="aspect-[16/9] w-full rounded-3xl object-cover shadow-sm"
              />
            ) : (
              <div className="flex aspect-[16/9] w-full items-center justify-center rounded-3xl bg-lime-900/10 font-serif text-8xl text-lime-900/40">
                {course.title.charAt(0)}
              </div>
            )}

            {course.category && (
              <p className="mt-8 inline-block rounded-full bg-lime-700/10 px-4 py-1 text-sm font-medium text-lime-900">
                {course.category}
              </p>
            )}
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-lime-900 sm:text-5xl">
              {course.title}
            </h1>
            {course.teacher && (
              <p className="mt-3 text-lg text-stone-600">with {course.teacher}</p>
            )}

            {(extras.level || extras.duration || extras.lessonCount > 0) && (
              <ul className="mt-4 flex flex-wrap gap-2 text-sm text-stone-700">
                {extras.level && <li className="rounded-full border border-stone-300 px-3 py-1">{extras.level}</li>}
                {extras.duration && <li className="rounded-full border border-stone-300 px-3 py-1">{extras.duration}</li>}
                {extras.lessonCount > 0 && (
                  <li className="rounded-full border border-stone-300 px-3 py-1">
                    {extras.lessonCount} {extras.lessonCount === 1 ? "lesson" : "lessons"}
                  </li>
                )}
              </ul>
            )}

            {/* Free trailer */}
            {extras.previewVideo && (
              <section className="mt-8">
                <h2 className="mb-4 font-serif text-2xl font-semibold text-lime-900">Preview</h2>
                <video
                  src={extras.previewVideo}
                  controls
                  playsInline
                  preload="metadata"
                  className="max-h-[70vh] w-full rounded-2xl bg-black shadow-sm"
                >
                  Your browser does not support the video tag.
                </video>
              </section>
            )}

            {course.description && (
              <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                <h2 className="font-serif text-2xl font-semibold text-lime-900">About this course</h2>
                <p className="mt-4 max-w-prose whitespace-pre-line leading-relaxed text-stone-700">
                  {course.description}
                </p>
              </section>
            )}

            {/* Extra pictures */}
            {extras.pics.length > 0 && (
              <section className="mt-8">
                <h2 className="mb-4 font-serif text-2xl font-semibold text-lime-900">Pictures</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {extras.pics.map((url, index) => (
                    <img key={index} src={url} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Price and checkout */}
          <aside className="min-w-0">
            <div className="rounded-2xl bg-white p-6 shadow-lg lg:sticky lg:top-24">
              {paidEmail ? (
                /* After a successful payment */
                <div role="status">
                  <h2 className="font-serif text-2xl font-semibold text-lime-900">Payment received</h2>
                  <p className="mt-3 text-stone-700">
                    Thank you for buying <strong>{course.title}</strong>. We'll email{" "}
                    <strong>{paidEmail}</strong> with how to access the course.
                  </p>
                  <Link
                    to="/courses"
                    className={`${primaryButton} mt-6 inline-flex w-full items-center justify-center py-2.5`}
                  >
                    Back to courses
                  </Link>
                </div>
              ) : (
                <>
                  <p className="text-sm text-stone-500">Price</p>
                  <p className="font-serif text-4xl text-stone-900">
                    {course.price > 0 ? `$${fmt(course.price)}` : "On request"}
                  </p>

                  {payError && (
                    <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
                      {payError}
                    </p>
                  )}

                  <div className="mt-6">
                    {course.price > 0 && PAYMENT_ENDPOINT && !paying && (
                      <StripeCheckout
                        stripeKey={STRIPE_KEY}
                        token={(token) => makePayment(token, course)}
                        name='Retreats Around The World'
                        description={course.title}
                        amount={Math.round(course.price * 100)}
                        currency="USD"
                      >
                        <Button className={`w-full py-6 text-base ${primaryButton}`}>
                          Buy course · ${fmt(course.price)}
                        </Button>
                      </StripeCheckout>
                    )}

                    {paying && (
                      <Button disabled className={`w-full py-6 text-base ${primaryButton}`}>
                        Taking payment…
                      </Button>
                    )}

                    {course.price > 0 && !PAYMENT_ENDPOINT && (
                      <Button disabled className={`w-full py-6 text-base ${primaryButton}`}>
                        Buying opens soon
                      </Button>
                    )}
                  </div>

                  <p className="mt-5 border-t border-stone-100 pt-4 text-center text-xs text-stone-500">
                    Secure payment by Stripe. Charged by Retreats Around The World.
                  </p>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}