import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, MapPin, Users, Clock, ExternalLink } from "lucide-react";
import type { Event, Speaker, Attendee } from "@shared/schema";

export default function PublicEvent() {
  const [match, params] = useRoute("/event/:id");
  const eventId = params?.id;

  const { data: event, isLoading: eventLoading } = useQuery<Event>({
    queryKey: ["/api/events", eventId],
    enabled: !!eventId,
    retry: false,
  });

  const { data: speakers, isLoading: speakersLoading } = useQuery<Speaker[]>({
    queryKey: ["/api/events", eventId, "speakers"],
    enabled: !!eventId,
    retry: false,
  });

  const { data: attendees, isLoading: attendeesLoading } = useQuery<Attendee[]>({
    queryKey: ["/api/events", eventId, "attendees"],
    enabled: !!eventId,
    retry: false,
  });

  if (!match || !eventId) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Event Not Found</h1>
          <p className="text-gray-600">The event you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  if (eventLoading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="relative">
          <Skeleton className="w-full h-96" />
          <div className="absolute inset-0 bg-gray-900 bg-opacity-60" />
          <div className="relative max-w-7xl mx-auto py-24 px-4 sm:py-32 sm:px-6 lg:px-8">
            <Skeleton className="h-12 w-3/4 mb-6" />
            <Skeleton className="h-6 w-1/2 mb-10" />
            <Skeleton className="h-12 w-32" />
          </div>
        </div>
        
        <div className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-8">
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-48 w-full" />
              </div>
              <div className="lg:col-span-1 space-y-6">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-48 w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Event Not Found</h1>
          <p className="text-gray-600">The event you're looking for doesn't exist or has been removed.</p>
        </div>
      </div>
    );
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      live: "bg-green-100 text-green-800",
      planning: "bg-yellow-100 text-yellow-800", 
      draft: "bg-red-100 text-red-800",
      completed: "bg-gray-100 text-gray-800"
    };
    return variants[status as keyof typeof variants] || variants.draft;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative">
        <div className="absolute inset-0">
          <div className="w-full h-96 bg-gradient-to-r from-primary-600 to-primary-800" />
          <div className="absolute inset-0 bg-gray-900 bg-opacity-40" />
        </div>
        <div className="relative max-w-7xl mx-auto py-24 px-4 sm:py-32 sm:px-6 lg:px-8">
          <div className="flex items-center mb-4">
            <Badge className={getStatusBadge(event.status || 'draft')}>
              {event.status}
            </Badge>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl" data-testid="text-event-title">
            {event.title}
          </h1>
          <p className="mt-6 text-xl text-gray-300 max-w-3xl" data-testid="text-event-description">
            {event.description || 'Join us for an amazing event experience.'}
          </p>
          <div className="mt-10">
            <Button 
              size="lg" 
              className="px-8 py-3 text-lg"
              data-testid="button-register-hero"
            >
              Register Now
            </Button>
          </div>
        </div>
      </div>

      {/* Event Details */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
            {/* Event Info */}
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Event Details</h2>
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <Calendar className="w-5 h-5 text-primary-600 mr-3" />
                      <div>
                        <span className="text-gray-700 font-medium" data-testid="text-event-date">
                          {event.startDate && formatDate(event.startDate)}
                        </span>
                        {event.endDate && event.startDate !== event.endDate && (
                          <span className="text-gray-500"> - {formatDate(event.endDate)}</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <Clock className="w-5 h-5 text-primary-600 mr-3" />
                      <span className="text-gray-700">
                        {event.startDate && formatTime(event.startDate)}
                        {event.endDate && ` - ${formatTime(event.endDate)}`}
                      </span>
                    </div>
                    
                    {event.location && (
                      <div className="flex items-center">
                        <MapPin className="w-5 h-5 text-primary-600 mr-3" />
                        <span className="text-gray-700" data-testid="text-event-location">
                          {event.location}
                        </span>
                      </div>
                    )}
                    
                    <div className="flex items-center">
                      <Users className="w-5 h-5 text-primary-600 mr-3" />
                      <span className="text-gray-700">
                        <span data-testid="text-attendee-count">{event.registeredCount || 0}</span> attendees
                        {event.capacity && ` (${event.capacity} max)`}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Speakers Section */}
              {speakers && speakers.length > 0 && (
                <Card className="mt-8">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Featured Speakers</h3>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      {speakers.map((speaker) => (
                        <div key={speaker.id} className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                            {speaker.photoUrl ? (
                              <img 
                                src={speaker.photoUrl} 
                                alt={speaker.name}
                                className="w-12 h-12 rounded-full object-cover"
                              />
                            ) : (
                              <span className="text-gray-600 font-medium">
                                {speaker.name.charAt(0)}
                              </span>
                            )}
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900" data-testid={`text-speaker-name-${speaker.id}`}>
                              {speaker.name}
                            </h4>
                            <p className="text-sm text-gray-500">
                              {speaker.title && speaker.company 
                                ? `${speaker.title}, ${speaker.company}`
                                : speaker.title || speaker.company || 'Speaker'
                              }
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Registration Sidebar */}
            <div className="lg:col-span-1">
              <Card className="sticky top-6">
                <CardContent className="p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Register for Event</h3>
                  <div className="space-y-4">
                    <div className="bg-green-50 border border-green-200 rounded p-3">
                      <div className="flex items-center">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                        <span className="text-sm text-green-800">
                          {event.capacity && event.registeredCount 
                            ? `${event.capacity - event.registeredCount} spots available`
                            : 'Registration open'
                          }
                        </span>
                      </div>
                    </div>
                    
                    <Button 
                      className="w-full" 
                      size="lg"
                      data-testid="button-register-main"
                    >
                      Register Now - Free
                    </Button>
                    
                    <p className="text-xs text-gray-500 text-center">
                      Registration closes 24 hours before the event
                    </p>
                  </div>
                  
                  {/* Event Stats */}
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Event Stats</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Registered</span>
                        <span className="font-medium text-gray-900" data-testid="text-registered-count">
                          {event.registeredCount || 0}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Waitlist</span>
                        <span className="font-medium text-gray-900" data-testid="text-waitlist-count">
                          {event.waitlistCount || 0}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Speakers</span>
                        <span className="font-medium text-gray-900">
                          {speakers?.length || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
