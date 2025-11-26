import * as React from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { formatDateForDisplay, formatDateForAPI } from "@/lib/date-utils";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerProps {
  date?: Date;
  onSelect?: (date: Date | undefined) => void;
  placeholder?: string;
  className?: string;
  minDate?: Date;
  maxDate?: Date;
}

export function DatePicker({
  date,
  onSelect,
  placeholder = "Pick a date",
  className,
  minDate,
  maxDate,
}: DatePickerProps) {
  return (
    <Popover>
      {/* Trigger Button */}
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal transition-all duration-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500",
            !date && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? (
            <div className="flex flex-col">
              <span>{formatDateForDisplay(date)}</span>
              <span className="text-xs text-muted-foreground">
                Sheet format: {formatDateForAPI(date)}
              </span>
            </div>
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>

      {/* Popover Calendar */}
      <PopoverContent
        align="start"
        className="w-auto rounded-lg border bg-white p-2 shadow-lg"
      >
        <Calendar
          mode="single"
          selected={date}
          onSelect={onSelect}
          initialFocus
          showOutsideDays
          disabled={[
            ...(minDate ? [{ before: new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate()) }] : []),
            ...(maxDate ? [{ after: new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate()) }] : []),
          ]}
          className="rounded-md"
          classNames={{
            months: "flex flex-col space-y-4",
            month: "space-y-4",
            caption:
              "flex justify-center items-center text-sm font-medium text-gray-700 relative",
            caption_label: "text-base font-semibold",
            nav: "flex items-center space-x-1 absolute left-2",
            nav_button:
              "h-7 w-7 p-0 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-md",
            table: "w-full border-collapse",
            head_row:
              "grid grid-cols-7 text-gray-500 text-xs font-semibold uppercase",
            head_cell: "flex items-center justify-center h-8",
            row: "grid grid-cols-7 gap-1",
            cell: "text-center text-sm relative",
            day: "h-9 w-9 p-0 font-normal text-gray-900 hover:bg-gray-100 rounded-full",
            day_selected:
              "bg-orange-500 text-white hover:bg-orange-600 focus:bg-orange-600 rounded-full",
            day_today:
              "border border-orange-500 text-orange-600 font-bold rounded-full",
            day_outside: "text-gray-400 opacity-50",
            day_disabled: "text-gray-300 opacity-50",
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
