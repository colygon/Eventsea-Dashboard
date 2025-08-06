import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Users, Settings, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import type { Event } from "@shared/schema";

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  const getStatusBadge = (status: string) => {
    const variants = {
      live: "bg-green-100 text-green-800",
      planning: "bg-yellow-100 text-yellow-800", 
      draft: "bg-red-100 text-red-800",
      completed: "bg-gray-100 text-gray-800",
      cancelled: "bg-red-100 text-red-800"
    };
    return variants[status as keyof typeof variants] || variants.draft;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg line-clamp-2" data-testid={`text-event-title-${event.id}`}>
            {event.title}
          </CardTitle>
          <Link href={`/events/${event.id}`}>
            <Button variant="ghost" size="sm" data-testid={`button-manage-event-${event.id}`}>
              <Settings className="w-4 h-4" />
            </Button>
          </Link>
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
            <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
            <span>
              {event.startDate 
                ? formatDate(event.startDate)
                : 'Date TBD'
              }
            </span>
          </div>
          
          {event.location && (
            <div className="flex items-center text-sm text-gray-500">
              <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
              <span className="truncate">{event.location}</span>
            </div>
          )}
          
          <div className="flex items-center text-sm text-gray-500">
            <Users className="w-4 h-4 mr-2 flex-shrink-0" />
            <span>
              <span data-testid={`text-attendee-count-${event.id}`}>
                {event.registeredCount || 0}
              </span> attendees
              {event.capacity && (
                <span className="text-gray-400"> / {event.capacity}</span>
              )}
            </span>
          </div>
        </div>
        
        <div className="flex space-x-2 pt-3 border-t">
          <Link href={`/event/${event.id}`} className="flex-1">
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full" 
              data-testid={`button-view-public-${event.id}`}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              View Public
            </Button>
          </Link>
          <Link href={`/events/${event.id}`} className="flex-1">
            <Button 
              size="sm" 
              className="w-full"
              data-testid={`button-manage-${event.id}`}
            >
              Manage
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
