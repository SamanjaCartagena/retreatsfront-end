// Put this file at src/utils/retreatSlug.js
import { collection, query, where, getDocs, limit, doc, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase'

// "Yoga & Surf Retreat – Tamarindo, Costa Rica!" -> "yoga-and-surf-retreat-tamarindo-costa-rica"
export function slugify(text, maxLength = 60) {
  const slug = String(text || '')
    .normalize('NFKD') // split accented letters: "é" -> "e" + accent
    .replace(/[̀-ͯ]/g, '') // drop the accents
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-') // anything that isn't a letter or number becomes a hyphen
    .replace(/^-+|-+$/g, '') // trim hyphens from both ends
    .slice(0, maxLength)
    .replace(/-+$/g, '') // slicing may leave a trailing hyphen

  return slug || 'retreat'
}

async function slugExists(slug, collectionName) {
  const q = query(collection(db, collectionName), where('slug', '==', slug), limit(1))
  const snapshot = await getDocs(q)
  return !snapshot.empty
}

// Returns a slug no other retreat is using. If "yoga-in-bali" is taken it
// tries "yoga-in-bali-2", "yoga-in-bali-3", and so on.
export async function createUniqueSlug(title, collectionName = 'retreats') {
  const base = slugify(title)
  let candidate = base
  let counter = 2

  while (await slugExists(candidate, collectionName)) {
    candidate = `${base}-${counter}`
    counter += 1
  }

  return candidate
}

// Run ONCE to give every existing retreat a slug. Retreats that already have
// one are left alone. Returns how many retreats were updated.
// The signed-in user needs permission to update every retreat document.
export async function backfillRetreatSlugs(collectionName = 'retreats') {
  const snapshot = await getDocs(collection(db, collectionName))

  const used = new Set()
  snapshot.forEach((d) => {
    if (d.data().slug) used.add(d.data().slug)
  })

  let updated = 0
  for (const d of snapshot.docs) {
    if (d.data().slug) continue

    const base = slugify(d.data().name)
    let candidate = base
    let counter = 2
    while (used.has(candidate)) {
      candidate = `${base}-${counter}`
      counter += 1
    }
    used.add(candidate)

    await updateDoc(doc(db, collectionName, d.id), { slug: candidate })
    updated += 1
  }

  return updated
}