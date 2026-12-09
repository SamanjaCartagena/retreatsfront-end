"use client"

import { useState, useEffect } from "react"
import { collection, getDocs, query } from "firebase/firestore"
import { Loader2 } from "lucide-react"
import { EventManager, type Event } from "@/components/ui/event-manager"
import { db } from "../../firebase.js"

export default function EventManagerDemo() {
  const [listOfEvents, setListOfEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const q = query(collection(db, "calendarevents"))
        const querySnapshot = await getDocs(q)

        const events: Event[] = querySnapshot.docs.map((doc) => {
          const data = doc.data()
          return {
            id: doc.id,
            title: data.title,
            description: data.description,
            startTime: data.startTime?.toDate ? data.startTime.toDate() : new Date(data.startTime),
            endTime: data.endTime?.toDate ? data.endTime.toDate() : new Date(data.endTime),
            color: data.color,
            attendees: data.attendees,
            category: data.category,
            tags: data.tags,
          }
        })

        setListOfEvents(events)
      } catch (err) {
        console.error("Failed to load events:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // While events load: same band, heading and card shape as the calendar,
  // so the page doesn't jump when it appears.
  if (loading) {
    return (
      <section className="w-full bg-stone-50 px-4 py-14 text-stone-800 sm:px-6" aria-busy="true">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-lime-700">Calendar</p>
            <h2 className="font-serif text-3xl font-semibold text-stone-900 md:text-4xl">Upcoming Events</h2>
          </div>
          <div className="flex h-96 flex-col items-center justify-center gap-3 rounded-2xl border border-stone-200 bg-white shadow-sm">
            <Loader2 className="h-7 w-7 animate-spin text-lime-700" aria-hidden="true" />
            <p className="text-sm text-stone-500">Loading events…</p>
          </div>
        </div>
      </section>
    )
  }

  // EventManager brings its own section background, width and padding.
  return (
    <EventManager
      events={listOfEvents}
      onEventCreate={(event) => console.log("Created:", event)}
      onEventUpdate={(id, event) => console.log("Updated:", id, event)}
      onEventDelete={(id) => console.log("Deleted:", id)}
      categories={["Retreat", "Live Event", "Online Event", "Courses"]}
      availableTags={["Spiritual", "Cultural", "Educational", "Fitness"]}
      defaultView="month"
    />
  )
}