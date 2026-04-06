import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Calendar, MapPin, Clock, Tag } from "lucide-react";
import { Link } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { useEffect } from "react";

export default function CreateEvent() {
  const navigate = useNavigate();
  const { user, isProfessor, loading: authLoading } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [type, setType] = useState("other");
  const [maxCapacity, setMaxCapacity] = useState("");
  const [rsvpRequired, setRsvpRequired] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Wait for auth to finish loading before checking role
    if (!authLoading && !isProfessor) {
      toast.error("Only professors can organize events.");
      navigate("/events");
    }
  }, [authLoading, isProfessor, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title.trim() || !date) return;

    setLoading(true);

    const { data, error } = await supabase.from("events").insert({
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      event_date: date,
      start_time: startTime || null,
      end_time: endTime || null,
      event_type: type as any,
      created_by: user.id,
      max_capacity: maxCapacity ? parseInt(maxCapacity) : null,
      rsvp_required: rsvpRequired,
    }).select().single();

    if (error) {
      toast.error("Failed to organize event");
      console.error(error);
    } else {
      toast.success("Event organized successfully!");
      navigate("/events");
    }
    setLoading(false);
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto p-4 md:p-0">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Link>

        <Card className="border-none shadow-xl overflow-hidden">
          <div className="h-2 bg-accent" />
          <CardHeader className="bg-gradient-to-br from-card to-accent/5">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-accent/10 rounded-lg text-accent-foreground">
                <Calendar className="h-6 w-6 text-accent" />
              </div>
              <CardTitle className="text-2xl font-bold">Organize an Event</CardTitle>
            </div>
            <p className="text-muted-foreground">
              Host workshops, sports meets, or cultural festivals for the campus.
            </p>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium flex items-center gap-2 text-foreground/80">
                    Event Title
                  </label>
                  <Input
                    placeholder="Enter a catchy title..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2 text-foreground/80">
                    <Calendar className="h-4 w-4" />
                    Date
                  </label>
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2 text-foreground/80">
                    <Tag className="h-4 w-4" />
                    Event Type
                  </label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="academic">Academic</SelectItem>
                      <SelectItem value="sports">Sports</SelectItem>
                      <SelectItem value="cultural">Cultural</SelectItem>
                      <SelectItem value="official">Official</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2 text-foreground/80">
                    <Clock className="h-4 w-4" />
                    Start Time
                  </label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2 text-foreground/80">
                    <Clock className="h-4 w-4" />
                    End Time
                  </label>
                  <Input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="h-11"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium flex items-center gap-2 text-foreground/80">
                    <MapPin className="h-4 w-4" />
                    Location
                  </label>
                  <Input
                    placeholder="Where is it happening?"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2 text-foreground/80">
                    Max Capacity (Optional)
                  </label>
                  <Input
                    type="number"
                    min="1"
                    placeholder="E.g. 50"
                    value={maxCapacity}
                    onChange={(e) => setMaxCapacity(e.target.value)}
                    className="h-11"
                  />
                </div>

                <div className="space-y-2 flex items-center gap-2 md:col-span-2">
                  <input
                    type="checkbox"
                    id="rsvp"
                    checked={rsvpRequired}
                    onChange={(e) => setRsvpRequired(e.target.checked)}
                    className="w-4 h-4 cursor-pointer"
                  />
                  <label htmlFor="rsvp" className="text-sm font-medium text-foreground/80 cursor-pointer">
                    Require RSVP for this event
                  </label>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-foreground/80">Description</label>
                  <Textarea
                    placeholder="Tell us more about the event..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="resize-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <Button 
                  type="button" 
                  variant="outline" 
                   className="flex-1 h-12"
                   onClick={() => navigate(-1)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-[2] h-12 text-lg shadow-lg hover:shadow-xl transition-all" 
                  disabled={loading || !title.trim() || !date}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Organizing...
                    </>
                  ) : (
                    "Publish Event"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
