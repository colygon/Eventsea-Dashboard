import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Calendar, MapPin, Users, Settings, Edit } from "lucide-react";
import { Link } from "wouter";
import EventForm from "@/components/events/event-form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Event } from "@shared/schema";

export default function Events() {
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  const { data: events, isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
    retry: false,
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      live: "bg-green-100 text-green-800",
      planning: "bg-yellow-100 text-yellow-800", 
      draft: "bg-red-100 text-red-800",
      completed: "bg-gray-100 text-gray-800"
    };
    return variants[status as keyof typeof variants] || variants.draft;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Events</h1>
            <p className="mt-1 text-sm text-gray-500">Manage your events and conferences</p>
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-40 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900" data-testid="text-events-title">Events</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your events and conferences</p>
        </div>
        
        <Dialog open={showEventForm} onOpenChange={setShowEventForm}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-event">
              <Plus className="w-4 h-4 mr-2" />
              Create Event
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Event</DialogTitle>
            </DialogHeader>
            <EventForm 
              onSuccess={() => setShowEventForm(false)}
              onCancel={() => setShowEventForm(false)}
            />
          </DialogContent>
        </Dialog>

        {/* Edit Event Dialog */}
        <Dialog open={!!editingEvent} onOpenChange={() => setEditingEvent(null)}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Event</DialogTitle>
            </DialogHeader>
            {editingEvent && (
              <EventForm 
                event={editingEvent}
                onSuccess={() => setEditingEvent(null)}
                onCancel={() => setEditingEvent(null)}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Events Grid */}
      {events && events.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <Card key={event.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg" data-testid={`text-event-title-${event.id}`}>
                    {event.title}
                  </CardTitle>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setEditingEvent(event)}
                      data-testid={`button-edit-event-${event.id}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Link href={`/events/${event.id}`}>
                      <Button variant="ghost" size="sm" data-testid={`button-manage-event-${event.id}`}>
                        <Settings className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
                <Badge className={getStatusBadge(event.status || 'draft')}>
                  {event.status}
                </Badge>
              </CardHeader>
              
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-600 line-clamp-2">
                  {event.description || 'No description provided'}
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>
                      {event.startDate 
                        ? new Date(event.startDate).toLocaleDateString() 
                        : 'Date TBD'
                      }
                    </span>
                  </div>
                  
                  {event.location && (
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span className="truncate">{event.location}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center text-sm text-gray-500">
                    <Users className="w-4 h-4 mr-2" />
                    <span>{event.registeredCount || 0} attendees</span>
                    {event.capacity && (
                      <span className="text-gray-400"> / {event.capacity}</span>
                    )}
                  </div>
                </div>
                
                <div className="pt-2 border-t">
                  <Link href={`/event/${event.id}`}>
                    <Button variant="outline" size="sm" className="w-full" data-testid={`button-view-public-${event.id}`}>
                      View Public Page
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No events yet</h3>
            <p className="text-gray-500 mb-6">Get started by creating your first event.</p>
            <Dialog open={showEventForm} onOpenChange={setShowEventForm}>
              <DialogTrigger asChild>
                <Button data-testid="button-create-first-event">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Event
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Event</DialogTitle>
                </DialogHeader>
                <EventForm 
                  onSuccess={() => setShowEventForm(false)}
                  onCancel={() => setShowEventForm(false)}
                />
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
