import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, Clock, Loader2, CalendarDays, List, Users, CheckCircle, XCircle, HelpCircle } from "lucide-react";
import { format, parseISO, isSameDay } from "date-fns";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Event = Tables<"events">;

const eventTypeColors: Record<string, string> = {
  official: "bg-event-official",
  sports: "bg-event-sports",
  academic: "bg-event-academic",
  cultural: "bg-event-cultural",
  other: "bg-muted-foreground",
};

export default function Events() {
  const { isProfessor } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [view, setView] = useState<"calendar" | "list">("calendar");

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("event_date", { ascending: true });

    if (error) {
      console.error("Error fetching events:", error);
    } else {
      setEvents(data || []);
    }
    setLoading(false);
  };

  const eventsOnDate = (date: Date) => {
    return events.filter((event) =>
      isSameDay(parseISO(event.event_date), date)
    );
  };

  const hasEvents = (date: Date) => {
    return events.some((event) =>
      isSameDay(parseISO(event.event_date), date)
    );
  };

  const selectedEvents = selectedDate ? eventsOnDate(selectedDate) : [];
  const upcomingEvents = events.filter(
    (event) => parseISO(event.event_date) >= new Date()
  );

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Campus Events</h1>
            <p className="text-muted-foreground">
              Discover and join events happening at Samarth
            </p>
          </div>
          <div className="flex gap-2">
            {isProfessor && (
              <Button asChild size="sm" className="mr-2">
                <Link to="/events/new">
                  Create Event
                </Link>
              </Button>
            )}
            <Button
              variant={view === "calendar" ? "default" : "outline"}
              size="sm"
              onClick={() => setView("calendar")}
            >
              <CalendarDays className="h-4 w-4 mr-2" />
              Calendar
            </Button>
            <Button
              variant={view === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setView("list")}
            >
              <List className="h-4 w-4 mr-2" />
              List
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : view === "calendar" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Calendar */}
            <Card className="lg:col-span-2">
              <CardContent className="p-6">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md"
                  modifiers={{
                    hasEvent: (date) => hasEvents(date),
                  }}
                  modifiersStyles={{
                    hasEvent: {
                      backgroundColor: "hsl(var(--primary) / 0.1)",
                      fontWeight: "bold",
                    },
                  }}
                />
              </CardContent>
            </Card>

            {/* Selected Date Events */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {selectedDate
                    ? format(selectedDate, "EEEE, MMMM d")
                    : "Select a date"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {selectedEvents.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    No events on this date
                  </p>
                ) : (
                  selectedEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="space-y-4">
            {upcomingEvents.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No upcoming events</p>
                </CardContent>
              </Card>
            ) : (
              upcomingEvents.map((event) => (
                <EventCard key={event.id} event={event} expanded />
              ))
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

interface EventCardProps {
  event: Event;
  expanded?: boolean;
}

function EventCard({ event, expanded = false }: EventCardProps) {
  const { user, isProfessor } = useAuth();
  const [rsvps, setRsvps] = useState<any[]>([]);
  const [userRsvp, setUserRsvp] = useState<string | null>(null);

  useEffect(() => {
    if (expanded) {
      fetchRsvps();
    }
  }, [event.id, expanded]);

  const fetchRsvps = async () => {
    const { data } = await supabase.from("event_attendees").select("*, profiles(full_name, department)").eq("event_id", event.id);
    if (data) {
      setRsvps(data);
      if (user) {
        const ur = data.find(r => r.user_id === user.id);
        if (ur) setUserRsvp(ur.rsvp_status);
      }
    }
  };

  const handleRsvp = async (status: string) => {
    if (!user) return;
    try {
      const { error } = await supabase.from("event_attendees").upsert(
        { event_id: event.id, user_id: user.id, rsvp_status: status },
        { onConflict: "event_id,user_id" }
      );
      
      if (error) throw error;
      
      setUserRsvp(status);
      await fetchRsvps();
      toast.success(`RSVP updated to ${status.replace("_", " ")}`);
    } catch (err: any) {
      console.error("RSVP error:", err);
      toast.error(err.message || "Failed to update RSVP");
    }
  };

  const attendingTotal = rsvps.filter(r => r.rsvp_status === 'attending').length;
  const notAttendingTotal = rsvps.filter(r => r.rsvp_status === 'not_attending').length;
  const maybeTotal = rsvps.filter(r => r.rsvp_status === 'maybe').length;

  return (
    <Card className={cn("card-hover", expanded && "")}>
      <CardContent className={cn("p-4", expanded && "p-6")}>
        <div className="flex items-start gap-4">
          {expanded && (
            <div className="flex-shrink-0 w-16 text-center bg-secondary rounded-lg p-2">
              <p className="text-xs font-semibold text-primary">
                {format(parseISO(event.event_date), "MMM").toUpperCase()}
              </p>
              <p className="text-2xl font-bold">
                {format(parseISO(event.event_date), "d")}
              </p>
            </div>
          )}
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className={cn("font-semibold", expanded ? "text-lg" : "text-sm")}>
                {event.title}
              </h3>
              <Badge
                variant="secondary"
                className={cn(
                  "text-[10px] px-2 text-white flex-shrink-0",
                  eventTypeColors[event.event_type]
                )}
              >
                {event.event_type.charAt(0).toUpperCase() + event.event_type.slice(1)}
              </Badge>
            </div>
            {event.description && expanded && (
              <p className="text-muted-foreground text-sm mt-2 line-clamp-2">
                {event.description}
              </p>
            )}
            <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
              {event.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {event.location}
                </span>
              )}
              {event.start_time && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {event.start_time.slice(0, 5)}
                  {event.end_time && ` - ${event.end_time.slice(0, 5)}`}
                </span>
              )}
              {expanded && event.max_capacity && (
                <span className="flex items-center gap-1 text-primary">
                  <Users className="h-3.5 w-3.5" />
                  {attendingTotal} / {event.max_capacity} Attending
                </span>
              )}
            </div>

            {expanded && event.rsvp_required && (
              <div className="mt-4 pt-4 border-t flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">Your RSVP:</p>
                  <Button size="sm" variant={userRsvp === 'attending' ? "default" : "outline"} onClick={() => handleRsvp('attending')} className="gap-1">
                    <CheckCircle className="h-3.5 w-3.5" /> Attending
                  </Button>
                  <Button size="sm" variant={userRsvp === 'maybe' ? "secondary" : "outline"} onClick={() => handleRsvp('maybe')} className="gap-1">
                    <HelpCircle className="h-3.5 w-3.5" /> Maybe
                  </Button>
                  <Button size="sm" variant={userRsvp === 'not_attending' ? "destructive" : "outline"} onClick={() => handleRsvp('not_attending')} className="gap-1">
                    <XCircle className="h-3.5 w-3.5" /> Not Attending
                  </Button>
                </div>

                {isProfessor && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="secondary" size="sm">
                        <Users className="h-4 w-4 mr-2" />
                        View RSVPs
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>RSVP Tracker - {event.title}</DialogTitle>
                      </DialogHeader>
                      <div className="grid grid-cols-3 gap-4 mb-4 mt-2">
                        <div className="p-4 bg-secondary/50 rounded-xl text-center border">
                          <p className="text-3xl font-bold text-primary">{attendingTotal}</p>
                          <p className="text-sm font-medium text-muted-foreground mt-1">Attending</p>
                        </div>
                        <div className="p-4 bg-secondary/50 rounded-xl text-center border">
                          <p className="text-3xl font-bold">{maybeTotal}</p>
                          <p className="text-sm font-medium text-muted-foreground mt-1">Maybe</p>
                        </div>
                        <div className="p-4 bg-secondary/50 rounded-xl text-center border">
                          <p className="text-3xl font-bold text-destructive">{notAttendingTotal}</p>
                          <p className="text-sm font-medium text-muted-foreground mt-1">Not Attending</p>
                        </div>
                      </div>
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Student</TableHead>
                              <TableHead>Department</TableHead>
                              <TableHead>Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {rsvps.map((rsvp) => (
                              <TableRow key={rsvp.id}>
                                <TableCell className="font-medium">{rsvp.profiles?.full_name || 'Unknown'}</TableCell>
                                <TableCell>{(rsvp.profiles as any)?.department?.toUpperCase() || '-'}</TableCell>
                                <TableCell>
                                  <Badge variant={
                                    rsvp.rsvp_status === 'attending' ? 'default' : 
                                    rsvp.rsvp_status === 'maybe' ? 'secondary' : 'destructive'
                                  }>
                                    {rsvp.rsvp_status.replace('_', ' ')}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            ))}
                            {rsvps.length === 0 && (
                              <TableRow>
                                <TableCell colSpan={3} className="text-center py-6 text-muted-foreground">No RSVPs yet</TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
