import { FlightCard } from "@/components/ui/flight-card-1"; // Adjust the import path

export default function FlightCardDemo() {
  const flightData = {
    imageUrl: "https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/Untitled%20Design%20-%202026-12-05T190435.519.png?alt=media&token=d92f153c-d70a-4f0c-8f7a-1bbb6e1ac28c",
    airline: "Lion Air",
    flightCode: "JT 880",
    flightClass: "Economy",
    departureCode: "SUB",
    departureCity: "Surabaya",
    departureTime: "08:45 PM",
    arrivalCode: "SIN",
    arrivalCity: "Singapore",
    arrivalTime: "12:10 AM",
    duration: "3 Hours 25 Minutes",
  };

  return (
    <div className="flex min-h-[500px] w-full items-center justify-center bg-transparent p-4">
      <FlightCard {...flightData} />
    </div>
  );
}