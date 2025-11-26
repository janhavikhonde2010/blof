import { useMemo, useState } from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { addDays, endOfMonth, endOfQuarter, format, startOfMonth, startOfQuarter, subDays } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { formatDateForAPI, formatDateForDisplay } from "@/lib/date-utils";

export interface DateRange {
  from?: Date;
  to?: Date;
}

interface DateRangePickerProps {
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  onApply?: (range: DateRange) => void;
  placeholder?: string;
  className?: string;
}

const presets = [
  { key: "today", label: "Today", get: () => ({ from: new Date(), to: new Date() }) },
  { key: "yesterday", label: "Yesterday", get: () => { const d = subDays(new Date(), 1); return { from: d, to: d }; } },
  { key: "last7", label: "Last 7 days", get: () => ({ from: subDays(new Date(), 6), to: new Date() }) },
  { key: "last14", label: "Last 14 days", get: () => ({ from: subDays(new Date(), 13), to: new Date() }) },
  { key: "last28", label: "Last 28 days", get: () => ({ from: subDays(new Date(), 27), to: new Date() }) },
  { key: "month", label: "This month", get: () => { const now = new Date(); return { from: startOfMonth(now), to: endOfMonth(now) }; } },
  { key: "quarter", label: "This quarter", get: () => { const now = new Date(); return { from: startOfQuarter(now), to: endOfQuarter(now) }; } },
  { key: "custom", label: "Custom", get: () => ({}) },
] as const;

export function DateRangePicker({ value, onChange, onApply, placeholder = "Select a date range", className }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [temp, setTemp] = useState<DateRange>(value ?? {});
  const [activePreset, setActivePreset] = useState<string>("custom");

  const label = useMemo(() => {
    if (value?.from && value?.to) {
      return `${formatDateForDisplay(value.from)} - ${formatDateForDisplay(value.to)}`;
    }
    return placeholder;
  }, [value, placeholder]);

  const applyPreset = (key: string) => {
    setActivePreset(key);
    const preset = presets.find(p => p.key === key)!;
    const range = preset.get();
    setTemp(range);
    onChange?.(range);
  };

  const handleApply = () => {
    onApply?.(temp);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-auto self-stretch justify-start text-left font-semibold transition-all duration-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-indigo-50 border-indigo-100 text-blue-600",
            !value?.from && !value?.to && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 text-blue-600" />
          <div className="flex flex-col">
            <span>{label}</span>
            {value?.from && value?.to && (
              <span className="text-xs text-muted-foreground">
                Sheet format: {formatDateForAPI(value.from)} - {formatDateForAPI(value.to)}
              </span>
            )}
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="flex">
          <div className="w-48 border-r p-3 space-y-2">
            {presets.map(p => (
              <button
                key={p.key}
                type="button"
                className={cn("w-full text-left px-2 py-1 rounded", activePreset === p.key ? "bg-orange-100 text-orange-800" : "hover:bg-muted")}
                onClick={() => applyPreset(p.key)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="p-3">
            <Calendar
              mode="range"
              numberOfMonths={2}
              selected={temp as any}
              onSelect={(range) => { setActivePreset("custom"); setTemp(range ?? {}); onChange?.(range ?? {}); }}
              showOutsideDays
            />
            <div className="flex items-center justify-end gap-2 p-2">
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={handleApply}>Update</Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
