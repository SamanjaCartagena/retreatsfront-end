import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("rounded-xl border border-[#4b6f27] bg-white p-3 text-[#4b6f27]", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-sm font-semibold text-[#4b6f27]",
        nav: "space-x-1 flex items-center",
        nav_button:
          "inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#4b6f27] bg-white p-0 text-[#4b6f27] transition-colors hover:bg-[#4b6f27] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4b6f27] disabled:opacity-40",
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell: "text-[#4b6f27] opacity-70 rounded-md w-9 font-medium text-[0.8rem]",
        row: "flex w-full mt-2",
        cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected])]:bg-[#4b6f27]/10 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day: "inline-flex h-9 w-9 items-center justify-center rounded-md bg-white p-0 text-sm font-normal text-[#4b6f27] transition-colors hover:bg-[#4b6f27]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4b6f27] aria-selected:opacity-100",
        day_range_end: "day-range-end",
        day_selected:
          "!bg-[#4b6f27] !text-white hover:!bg-[#4b6f27] hover:!text-white focus:!bg-[#4b6f27] focus:!text-white",
        day_today: "border border-[#4b6f27] font-semibold",
        day_outside: "day-outside opacity-40",
        day_disabled: "opacity-30 hover:bg-white cursor-not-allowed",
        day_range_middle:
          "aria-selected:!bg-[#4b6f27]/10 aria-selected:!text-[#4b6f27] aria-selected:hover:!bg-[#4b6f27]/10 aria-selected:hover:!text-[#4b6f27]",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ ..._props }) => <ChevronLeft className="h-4 w-4" />,
        IconRight: ({ ..._props }) => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };