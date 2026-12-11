// Shared by Courses.tsx (the list) and CourseDetails.tsx (one course).

// ===========================================================================
// SETTINGS: check these before the pages go live
// ===========================================================================

// 1. Stripe publishable key (safe to keep in front-end code).
export const STRIPE_KEY = 'pk_live_51UKjoV7aU9DNgnpHlTFTW847Ns2CVVSrOZ8XXVx5sgXrkZyaMIZdSw9jp3NmCDMWbNK9RMRogwH7lRLAKmHbSgaB009220tPJm';

// 2. The server address that charges the card for a course. While this is
//    empty the Buy button is switched off, so nobody can enter a card that
//    then can't be charged.
export const PAYMENT_ENDPOINT = "";

// 3. Firestore collection that courses are saved in.
export const COURSES_COLLECTION = "courses";

// 4. Firestore collection where each completed purchase is recorded.
export const PURCHASES_COLLECTION = "coursePurchases";

// ---------------------------------------------------------------------------
// Reading a course out of Firestore
// ---------------------------------------------------------------------------

const hasValue = (value: any) => value !== undefined && value !== null && value !== "";

// Returns the first of the named fields that has a value.
const pick = (data: any, ...names: string[]) => {
  for (const name of names) {
    if (hasValue(data[name])) return data[name];
  }
  return "";
};

// Fallback for when none of the exact names exist: the first field whose
// name looks right (matches `looksLike`) and isn't ruled out by `butNot`.
const guess = (data: any, looksLike: RegExp, butNot?: RegExp) => {
  for (const key of Object.keys(data)) {
    if (looksLike.test(key) && !(butNot && butNot.test(key)) && hasValue(data[key])) return data[key];
  }
  return "";
};

const PEOPLE_FIELDS = /host|guide|teacher|instructor|owner|user|first|last|file/i;

// Accepts 49, "49", "$49.00" and so on. Anything unreadable becomes 0.
export function parsePrice(value: any): number {
  const number = Number(String(value).replace(/[^0-9.]/g, ""));
  return Number.isFinite(number) ? number : 0;
}

// Turns one document from the Firestore `courses` collection into a course
// for the pages to show. Only `pic` is a confirmed field name. For the rest,
// the exact names listed are tried first, then any field whose name looks
// right, so a course always shows even if a field is called something else.
// To pin a field down, put its real name first in the matching pick(...) list.
export const toCourse = (docId: string, data: any) => ({
  docId, // the Firestore document id; used in the page address /courses/<docId>
  id: String(pick(data, "courseId", "id") || docId),
  title: String(
    pick(data, "courseName", "courseTitle", "nameOfCourse", "title", "name") ||
    guess(data, /title/i) ||
    guess(data, /name/i, PEOPLE_FIELDS) ||
    "Untitled course"
  ),
  description: String(
    pick(data, "courseDescription", "courseDetails", "aboutCourse", "description", "details") ||
    guess(data, /desc|detail|about|summary|overview/i, PEOPLE_FIELDS)
  ),
  price: parsePrice(
    pick(data, "coursePrice", "priceOfCourse", "price", "cost") ||
    guess(data, /price|cost|fee/i)
  ),
  // The card's main picture comes from the `pic` field.
  imageUrl: String(pick(data, "pic", "courseImageUrl", "coursePicUrl", "imageUrl", "image", "photo")),
  teacher: String(
    pick(data, "courseTeacher", "instructor", "teacher", "hostName") ||
    [pick(data, "hostFirstName", "guideFirstName"), pick(data, "hostLastName", "guideLastName")].filter(Boolean).join(" ") ||
    guess(data, /teacher|instructor|taughtBy/i)
  ),
  category: String(
    pick(data, "courseType", "category", "type", "type1") ||
    guess(data, /categor|topic/i)
  ),
  hostId: String(pick(data, "hostId", "guideId", "ownerId")),
  // Saved by the List a Course page
  level: String(pick(data, "courseLevel")),
  duration: String(pick(data, "courseDuration")),
  lessonCount: Number(pick(data, "lessonCount")) || 0,
  pics: (Array.isArray(data.pics) ? data.pics.filter(Boolean) : []) as string[],
  previewVideo: String(pick(data, "previewVideo")),
});

export type Course = ReturnType<typeof toCourse>;

export const fmt = (amount: number) =>
  amount.toLocaleString("en-US", { minimumFractionDigits: amount % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });

// ---------------------------------------------------------------------------
// Shared styles (same look as the guides and hosts pages)
// ---------------------------------------------------------------------------
export const fieldClass =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 focus:border-lime-700 focus:outline-none focus:ring-2 focus:ring-lime-700/30";
export const filterLabelClass = "mb-1 block text-left text-sm font-medium text-stone-700";
export const primaryButton =
  "rounded-full bg-lime-700 px-6 font-semibold text-white hover:bg-lime-800";
export const quietButton =
  "rounded-full border border-lime-700 bg-transparent px-6 font-semibold text-lime-800 hover:bg-lime-700 hover:text-white";