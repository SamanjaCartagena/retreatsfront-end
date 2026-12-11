import React, { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom';
import { collection, query, where, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { v4 } from 'uuid';
import { db, storage } from "../../firebase.js";
import { Button } from '../ui/button.js';
import { COURSES_COLLECTION, fieldClass, primaryButton, quietButton } from './courseShared';

// ===========================================================================
// List a course: /adminpage/<host id>/listacourse
//
// Saves one document to the Firestore `courses` collection and uploads the
// pictures and videos to Firebase Storage under /courseFiles/<courseId>/.
//
// What gets saved on the course document:
//   courseId, courseName, courseType, courseLevel, courseDuration,
//   coursePrice, currency, courseDescription,
//   pic            main picture (shown on the course card)
//   pics           extra pictures
//   previewVideo   a free trailer anyone can watch
//   lessonCount, hostId, hostFirstName, hostLastName, hostEmail, createdAt
//
// Lesson videos are the paid content, so they are NOT put on the course
// document (which everyone can read). Each one is saved as its own document
// in courses/<id>/lessons, which your Firestore rules can keep private.
// ===========================================================================

const ADMIN_UID = "YWdPgFJPDHNzTlqZbhqupE4D9j62"; // same admin account as the other pages
const MAX_IMAGE_MB = 10;
const MAX_VIDEO_MB = 500;

const COURSE_TYPES = [
  "Adventure", "Art", "Ayurveda", "Breathwork", "Chakras", "Detox", "Energy Healing",
  "Martial Arts", "Meditation", "Photography", "Plant Medicine", "Shamanic Journey",
  "Sound Healing", "Spiritual", "Surfing", "Vegan", "Yoga", "Writing", "Other",
];
const LEVELS = ["All levels", "Beginner", "Intermediate", "Advanced"];

const labelClass = "mb-1 block text-sm font-medium text-stone-700";
const hintClass = "mt-1 text-xs text-stone-500";
const errorClass = "mt-1 text-sm text-red-700";
const fileClass =
  "block w-full text-sm text-stone-600 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-lime-700 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-lime-800";
const panelClass = "rounded-2xl bg-white p-6 shadow-sm sm:p-8";

interface Lesson {
  key: string;
  file: File;
  title: string;
}

const megabytes = (file: File) => file.size / (1024 * 1024);
const sizeLabel = (file: File) =>
  megabytes(file) >= 1 ? `${megabytes(file).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
const withoutExtension = (name: string) => name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
const safeName = (name: string) => `${v4()}-${name.replace(/[^\w.\-]+/g, "_")}`;

// Uploads one file and resolves with its download address.
const uploadFile = (file: File, path: string, onBytes: (sent: number) => void) =>
  new Promise<string>((resolve, reject) => {
    const task = uploadBytesResumable(ref(storage, path), file, { contentType: file.type });
    task.on(
      "state_changed",
      (snapshot) => onBytes(snapshot.bytesTransferred),
      reject,
      () => getDownloadURL(task.snapshot.ref).then(resolve, reject)
    );
  });

function ListACourse() {
  const { id: hostId } = useParams();

  // Who is signed in, and who the course belongs to
  const [checkingUser, setCheckingUser] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [host, setHost] = useState({ firstName: "", lastName: "", email: "" });

  // The form
  const [courseName, setCourseName] = useState("");
  const [courseType, setCourseType] = useState("");
  const [courseLevel, setCourseLevel] = useState(LEVELS[0]);
  const [courseDuration, setCourseDuration] = useState("");
  const [coursePrice, setCoursePrice] = useState("");
  const [courseDescription, setCourseDescription] = useState("");

  // The files
  const [mainPic, setMainPic] = useState<File | null>(null);
  const [extraPics, setExtraPics] = useState<File[]>([]);
  const [previewVideo, setPreviewVideo] = useState<File | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);

  // Saving
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [saveError, setSaveError] = useState("");
  const [savedDocId, setSavedDocId] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);

    // Only the host themselves (or the admin) may list a course on this page
    const unsubscribe = onAuthStateChanged(getAuth(), (user) => {
      setAllowed(!!user && (user.uid === hostId || user.uid === ADMIN_UID));
      setCheckingUser(false);
    });

    // The host's name and email are copied onto the course
    const loadHost = async () => {
      try {
        const hosts = await getDocs(query(collection(db, "hosts"), where("hostId", "==", hostId)));
        if (!hosts.empty) {
          const data = hosts.docs[0].data();
          setHost({ firstName: data.hostFirstName || "", lastName: data.hostLastName || "", email: data.hostEmail || "" });
          return;
        }
        const guides = await getDocs(query(collection(db, "guides"), where("guideId", "==", hostId)));
        if (!guides.empty) {
          const data = guides.docs[0].data();
          setHost({ firstName: data.guideFirstName || "", lastName: data.guideLastName || "", email: data.guideEmail || "" });
        }
      } catch (error) {
        console.error("Error loading host: ", error);
      }
    };
    loadHost();

    return unsubscribe;
  }, [hostId]);

  // A small preview of the main picture before it's uploaded
  const mainPicPreview = useMemo(() => (mainPic ? URL.createObjectURL(mainPic) : ""), [mainPic]);
  useEffect(() => () => { if (mainPicPreview) URL.revokeObjectURL(mainPicPreview); }, [mainPicPreview]);

  // ------------------------------- Choosing files ------------------------------
  // Each picker checks type and size straight away and says what was left out.
  const [fileNotes, setFileNotes] = useState<Record<string, string>>({});

  const accept = (files: File[], kind: "image" | "video", slot: string) => {
    const limit = kind === "image" ? MAX_IMAGE_MB : MAX_VIDEO_MB;
    const good = files.filter((file) => file.type.startsWith(`${kind}/`) && megabytes(file) <= limit);
    const rejected = files.length - good.length;
    setFileNotes((notes) => ({
      ...notes,
      [slot]: rejected
        ? `${rejected} file${rejected === 1 ? " was" : "s were"} left out: each must be ${kind === "image" ? "a picture" : "a video"} of ${limit} MB or less.`
        : "",
    }));
    return good;
  };

  const pickMainPic = (event: React.ChangeEvent<HTMLInputElement>) => {
    const [file] = accept(Array.from(event.target.files || []), "image", "mainPic");
    setMainPic(file || null);
    if (file) setErrors((current) => ({ ...current, mainPic: "" }));
  };
  const pickExtraPics = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = accept(Array.from(event.target.files || []), "image", "extraPics");
    setExtraPics((current) => [...current, ...files]);
    event.target.value = ""; // so the same file can be chosen again after removing it
  };
  const pickPreviewVideo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const [file] = accept(Array.from(event.target.files || []), "video", "previewVideo");
    setPreviewVideo(file || null);
  };
  const pickLessons = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = accept(Array.from(event.target.files || []), "video", "lessons");
    setLessons((current) => [
      ...current,
      ...files.map((file) => ({ key: v4(), file, title: withoutExtension(file.name) })),
    ]);
    event.target.value = "";
  };

  // ---------------------------------- Saving ----------------------------------
  const validate = () => {
    const found: Record<string, string> = {};
    if (!courseName.trim()) found.courseName = "Give the course a name.";
    if (!courseType) found.courseType = "Choose a category.";
    const price = Number(coursePrice);
    if (coursePrice.trim() === "" || !Number.isFinite(price) || price <= 0) {
      found.coursePrice = "Enter a price above 0, numbers only.";
    }
    if (!courseDescription.trim()) found.courseDescription = "Describe what the course covers.";
    if (!mainPic) found.mainPic = "Choose a main picture.";
    if (lessons.some((lesson) => !lesson.title.trim())) found.lessons = "Give every lesson a title.";
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaveError("");
    if (!validate() || !mainPic) return;

    setSaving(true);
    setProgress(0);
    const courseId = v4();
    const folder = `/courseFiles/${courseId}`;

    // One progress figure across every file
    const allFiles = [mainPic, ...extraPics, ...(previewVideo ? [previewVideo] : []), ...lessons.map((lesson) => lesson.file)];
    const totalBytes = allFiles.reduce((sum, file) => sum + file.size, 0) || 1;
    let finishedBytes = 0;
    const upload = async (file: File, subfolder: string) => {
      const url = await uploadFile(file, `${folder}/${subfolder}/${safeName(file.name)}`, (sent) =>
        setProgress(Math.round(((finishedBytes + sent) / totalBytes) * 100))
      );
      finishedBytes += file.size;
      return url;
    };

    try {
      // 1. Files go to Storage, one after another
      const picUrl = await upload(mainPic, "pic");
      const picUrls: string[] = [];
      for (const file of extraPics) picUrls.push(await upload(file, "pics"));
      const previewUrl = previewVideo ? await upload(previewVideo, "preview") : "";
      const lessonUrls: string[] = [];
      for (const lesson of lessons) lessonUrls.push(await upload(lesson.file, "lessons"));

      // 2. The course itself goes to the `courses` collection
      const courseRef = await addDoc(collection(db, COURSES_COLLECTION), {
        courseId,
        courseName: courseName.trim(),
        courseType,
        courseLevel,
        courseDuration: courseDuration.trim(),
        coursePrice: Number(coursePrice),
        currency: "USD",
        courseDescription: courseDescription.trim(),
        pic: picUrl,
        pics: picUrls,
        previewVideo: previewUrl,
        lessonCount: lessons.length,
        hostId: hostId || "",
        hostFirstName: host.firstName,
        hostLastName: host.lastName,
        hostEmail: host.email,
        createdAt: serverTimestamp(),
      });

      // 3. Each lesson video gets its own document under the course
      for (let index = 0; index < lessons.length; index++) {
        await addDoc(collection(db, COURSES_COLLECTION, courseRef.id, "lessons"), {
          order: index + 1,
          title: lessons[index].title.trim(),
          videoUrl: lessonUrls[index],
          createdAt: serverTimestamp(),
        });
      }

      setSavedDocId(courseRef.id);
      window.scrollTo(0, 0);
    } catch (error: any) {
      console.error("Error listing course: ", error);
      setSaveError(
        error?.code === "storage/unauthorized" || error?.code === "permission-denied"
          ? "Firebase refused the save. Your Storage or Firestore rules don't allow this account to add a course yet."
          : "The course wasn't saved. Check your connection and press “List course” again; your answers are still here."
      );
    } finally {
      setSaving(false);
    }
  };

  const listAnother = () => {
    setCourseName(""); setCourseType(""); setCourseLevel(LEVELS[0]); setCourseDuration("");
    setCoursePrice(""); setCourseDescription("");
    setMainPic(null); setExtraPics([]); setPreviewVideo(null); setLessons([]);
    setErrors({}); setFileNotes({}); setProgress(0); setSavedDocId("");
    window.scrollTo(0, 0);
  };

  // ---------------------------------- Screens ---------------------------------
  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen bg-stone-100 pb-20 pt-28 text-stone-900">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">{children}</div>
    </div>
  );

  if (checkingUser) return shell(<p className="text-center text-stone-600" role="status">Checking your account…</p>);

  if (!allowed) {
    return shell(
      <div className={`${panelClass} text-center`}>
        <h1 className="font-serif text-3xl font-semibold text-lime-900">Sign in to list a course</h1>
        <p className="mt-3 text-stone-600">
          Courses can only be listed from the host's own account. Sign in as this host and open the page again.
        </p>
      </div>
    );
  }

  if (savedDocId) {
    return shell(
      <div className={`${panelClass} text-center`} role="status">
        <h1 className="font-serif text-3xl font-semibold text-lime-900">Course listed</h1>
        <p className="mt-3 text-stone-600">
          <strong>{courseName}</strong> is now on the courses page.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={`/courses/${savedDocId}`} className={`${primaryButton} inline-flex items-center py-2.5`}>
            View the course
          </Link>
          <Button onClick={listAnother} className={quietButton}>List another course</Button>
        </div>
      </div>
    );
  }

  return shell(
    <>
      <h1 className="font-serif text-4xl font-semibold text-lime-900 sm:text-5xl">List a course</h1>
      <p className="mt-3 text-lg text-stone-600">
        {host.firstName ? `${host.firstName}, tell` : "Tell"} people what you teach. Nothing is saved until you press “List course” at the bottom.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">

        {/* About the course */}
        <section className={panelClass}>
          <h2 className="font-serif text-2xl font-semibold text-lime-900">About the course</h2>

          <div className="mt-5 space-y-5">
            <div>
              <label htmlFor="course-name" className={labelClass}>Course name</label>
              <input id="course-name" type="text" className={fieldClass} value={courseName} onChange={(e) => setCourseName(e.target.value)} />
              {errors.courseName && <p className={errorClass}>{errors.courseName}</p>}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="course-type" className={labelClass}>Category</label>
                <select id="course-type" className={`${fieldClass} cursor-pointer`} value={courseType} onChange={(e) => setCourseType(e.target.value)}>
                  <option value="">Choose a category</option>
                  {COURSE_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
                {errors.courseType && <p className={errorClass}>{errors.courseType}</p>}
              </div>
              <div>
                <label htmlFor="course-level" className={labelClass}>Level</label>
                <select id="course-level" className={`${fieldClass} cursor-pointer`} value={courseLevel} onChange={(e) => setCourseLevel(e.target.value)}>
                  {LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="course-price" className={labelClass}>Price in US dollars</label>
                <input id="course-price" type="number" min="0" step="0.01" inputMode="decimal" className={fieldClass} value={coursePrice} onChange={(e) => setCoursePrice(e.target.value)} />
                {errors.coursePrice ? <p className={errorClass}>{errors.coursePrice}</p> : <p className={hintClass}>Numbers only, no $ sign.</p>}
              </div>
              <div>
                <label htmlFor="course-duration" className={labelClass}>Length (optional)</label>
                <input id="course-duration" type="text" placeholder="6 weeks, or 4 hours of video" className={fieldClass} value={courseDuration} onChange={(e) => setCourseDuration(e.target.value)} />
              </div>
            </div>

            <div>
              <label htmlFor="course-description" className={labelClass}>Description</label>
              <textarea id="course-description" rows={7} className={fieldClass} value={courseDescription} onChange={(e) => setCourseDescription(e.target.value)} />
              {errors.courseDescription
                ? <p className={errorClass}>{errors.courseDescription}</p>
                : <p className={hintClass}>What people will learn, who it's for and what they need to start.</p>}
            </div>
          </div>
        </section>

        {/* Pictures */}
        <section className={panelClass}>
          <h2 className="font-serif text-2xl font-semibold text-lime-900">Pictures</h2>

          <div className="mt-5 space-y-6">
            <div>
              <label htmlFor="course-pic" className={labelClass}>Main picture</label>
              <input id="course-pic" type="file" accept="image/*" className={fileClass} onChange={pickMainPic} />
              <p className={hintClass}>Shown on the course card. Up to {MAX_IMAGE_MB} MB.</p>
              {errors.mainPic && <p className={errorClass}>{errors.mainPic}</p>}
              {fileNotes.mainPic && <p className={errorClass}>{fileNotes.mainPic}</p>}
              {mainPicPreview && (
                <img src={mainPicPreview} alt="Main picture preview" className="mt-3 aspect-[4/3] w-56 rounded-xl object-cover" />
              )}
            </div>

            <div>
              <label htmlFor="course-pics" className={labelClass}>More pictures (optional)</label>
              <input id="course-pics" type="file" accept="image/*" multiple className={fileClass} onChange={pickExtraPics} />
              {fileNotes.extraPics && <p className={errorClass}>{fileNotes.extraPics}</p>}
              {extraPics.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {extraPics.map((file, index) => (
                    <li key={`${file.name}-${index}`} className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 px-3 py-2 text-sm">
                      <span className="min-w-0 truncate">{file.name} <span className="text-stone-500">· {sizeLabel(file)}</span></span>
                      <button type="button" onClick={() => setExtraPics((current) => current.filter((_, i) => i !== index))} className="shrink-0 font-semibold text-red-700 hover:underline">
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* Videos */}
        <section className={panelClass}>
          <h2 className="font-serif text-2xl font-semibold text-lime-900">Videos</h2>

          <div className="mt-5 space-y-6">
            <div>
              <label htmlFor="course-preview" className={labelClass}>Preview video (optional)</label>
              <input id="course-preview" type="file" accept="video/*" className={fileClass} onChange={pickPreviewVideo} />
              <p className={hintClass}>A short trailer anyone can watch before buying. Up to {MAX_VIDEO_MB} MB.</p>
              {fileNotes.previewVideo && <p className={errorClass}>{fileNotes.previewVideo}</p>}
              {previewVideo && (
                <p className="mt-2 text-sm">{previewVideo.name} <span className="text-stone-500">· {sizeLabel(previewVideo)}</span></p>
              )}
            </div>

            <div>
              <label htmlFor="course-lessons" className={labelClass}>Lesson videos (optional)</label>
              <input id="course-lessons" type="file" accept="video/*" multiple className={fileClass} onChange={pickLessons} />
              <p className={hintClass}>The course itself, for people who have paid. Up to {MAX_VIDEO_MB} MB each. They play in the order listed.</p>
              {fileNotes.lessons && <p className={errorClass}>{fileNotes.lessons}</p>}
              {errors.lessons && <p className={errorClass}>{errors.lessons}</p>}
              {lessons.length > 0 && (
                <ol className="mt-3 space-y-2">
                  {lessons.map((lesson, index) => (
                    <li key={lesson.key} className="rounded-lg border border-stone-200 p-3">
                      <div className="flex items-center gap-3">
                        <span className="w-6 shrink-0 text-center text-sm font-semibold text-stone-500">{index + 1}</span>
                        <input
                          type="text"
                          aria-label={`Title of lesson ${index + 1}`}
                          className={fieldClass}
                          value={lesson.title}
                          onChange={(e) =>
                            setLessons((current) => current.map((item) => (item.key === lesson.key ? { ...item, title: e.target.value } : item)))
                          }
                        />
                        <button type="button" onClick={() => setLessons((current) => current.filter((item) => item.key !== lesson.key))} className="shrink-0 text-sm font-semibold text-red-700 hover:underline">
                          Remove
                        </button>
                      </div>
                      <p className="ml-9 mt-1 truncate text-xs text-stone-500">{lesson.file.name} · {sizeLabel(lesson.file)}</p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </section>

        {/* Submit */}
        <div>
          {Object.values(errors).some(Boolean) && (
            <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
              Some answers above need fixing before the course can be listed.
            </p>
          )}
          {saveError && (
            <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{saveError}</p>
          )}

          {saving && (
            <div className="mb-4">
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-stone-200"
                role="progressbar"
                aria-label="Upload progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <div className="h-full bg-lime-700 transition-all" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-2 text-sm text-stone-600">Uploading {progress}%. Keep this page open until it finishes.</p>
            </div>
          )}

          <Button type="submit" disabled={saving} className={`${primaryButton} w-full py-6 text-base sm:w-auto sm:px-12`}>
            {saving ? "Listing course…" : "List course"}
          </Button>
        </div>
      </form>
    </>
  );
}

export default ListACourse