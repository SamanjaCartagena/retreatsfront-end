
"use client"

import { useState, useEffect } from "react"
import { collection, getDocs, query } from "firebase/firestore"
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

  if (loading) {
    return <div className="container mx-auto p-4 sm:p-6">Loading events...</div>
  }

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <EventManager
        events={listOfEvents}
        onEventCreate={(event) => console.log("Created:", event)}
        onEventUpdate={(id, event) => console.log("Updated:", id, event)}
        onEventDelete={(id) => console.log("Deleted:", id)}
        categories={["Meeting", "Task", "Reminder", "Personal"]}
        availableTags={["Important", "Urgent", "Work", "Personal", "Team", "Client"]}
        defaultView="month"
      />
    </div>
  )
}