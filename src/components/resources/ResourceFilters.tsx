import { Input } from "@/components/ui/input";
import { Search, Filter, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface ResourceFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  department: string;
  onDepartmentChange: (value: string) => void;
  year: string;
  onYearChange: (value: string) => void;
}

const departments = [
  { value: "all", label: "All Departments" },
  { value: "civil", label: "Civil Engineering" },
  { value: "comp", label: "Computer Engineering" },
  { value: "mba", label: "MBA" },
  { value: "mech", label: "Mechanical Engineering" },
  { value: "entc", label: "E&TC Engineering" },
];

const years = [
  { value: "all", label: "All Years" },
  { value: "FE", label: "First Year (FE)" },
  { value: "SE", label: "Second Year (SE)" },
  { value: "TE", label: "Third Year (TE)" },
  { value: "BE", label: "Fourth Year (BE)" },
  { value: "MBA-1", label: "MBA - 1st Year" },
  { value: "MBA-2", label: "MBA - 2nd Year" },
];

export const ResourceFilters = ({
  searchQuery,
  onSearchChange,
  department,
  onDepartmentChange,
  year,
  onYearChange,
}: ResourceFiltersProps) => {
  const hasActiveFilters = department !== "all" || year !== "all" || searchQuery !== "";

  const clearFilters = () => {
    onSearchChange("");
    onDepartmentChange("all");
    onYearChange("all");
  };

  return (
    <div className="flex flex-col gap-4 p-5 rounded-2xl bg-card border shadow-sm backdrop-blur-md bg-white/40 dark:bg-black/40 ring-1 ring-white/20 dark:ring-white/5 transition-all">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search Bar */}
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input
            placeholder="Search by title, subject, or keywords..."
            className="pl-10 h-11 bg-background/50 border-none ring-1 ring-border focus-visible:ring-primary/40 transition-all rounded-xl shadow-inner-sm"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap md:flex-nowrap gap-3">
          <Select value={department} onValueChange={onDepartmentChange}>
            <SelectTrigger className="w-full md:w-[200px] h-11 bg-background/50 border-none ring-1 ring-border focus:ring-primary/40 rounded-xl">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-none shadow-2xl backdrop-blur-xl bg-white/95 dark:bg-slate-900/95">
              {departments.map((dept) => (
                <SelectItem key={dept.value} value={dept.value} className="rounded-lg">
                  {dept.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={year} onValueChange={onYearChange}>
            <SelectTrigger className="w-full md:w-[160px] h-11 bg-background/50 border-none ring-1 ring-border focus:ring-primary/40 rounded-xl">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-none shadow-2xl backdrop-blur-xl bg-white/95 dark:bg-slate-900/95">
              {years.map((y) => (
                <SelectItem key={y.value} value={y.value} className="rounded-lg">
                  {y.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:flex h-11 w-11 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
              onClick={clearFilters}
              title="Clear all filters"
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>
      </div>
      
      {/* Mobile Clear Filters */}
      {hasActiveFilters && (
        <Button
          variant="secondary"
          className="md:hidden w-full gap-2 rounded-xl text-sm font-semibold h-10 bg-secondary/80"
          onClick={clearFilters}
        >
          <X className="h-4 w-4" />
          Clear All Filters
        </Button>
      )}
    </div>
  );
};
