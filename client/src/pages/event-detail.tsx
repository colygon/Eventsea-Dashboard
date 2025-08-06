import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, ExternalLink, Settings, Users, Handshake, Mic, Mail, List } from "lucide-react";
import type { Event } from "@shared/schema";

export default function EventDetail() {
  const [match, params] = useRoute("/events/:id");
  const eventId = params?.id;

  const { data: event, isLoading } = useQuery<Event>({
    queryKey: ["/api/events", eventId],
    enabled: !!eventId,
    retry: false,
  });

  if (!match || !eventId) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Event Not Found</h1>
        <Link href="/events">
          <Button>Back to Events</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-8 w-48" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Event Not Found</h1>
        <p className="text-gray-600 mb-6">The event you're looking for doesn't exist.</p>
        <Link href="/events">
          <Button>Back to Events</Button>
        </Link>
      </div>
    );
  }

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/events">
            <Button variant="ghost" size="sm" data-testid="button-back-to-events">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Events
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900" data-testid="text-event-title">
              {event.title}
            </h1>
            <div className="flex items-center space-x-2 mt-1">
              <Badge className={getStatusBadge(event.status || 'draft')}>
                {event.status}
              </Badge>
              {event.startDate && (
                <span className="text-sm text-gray-500">
                  {new Date(event.startDate).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Link href={`/event/${eventId}`}>
            <Button variant="outline" size="sm" data-testid="button-view-public">
              <ExternalLink className="w-4 h-4 mr-2" />
              View Public Page
            </Button>
          </Link>
          <Button variant="outline" size="sm" data-testid="button-edit-event">
            <Settings className="w-4 h-4 mr-2" />
            Edit Event
          </Button>
        </div>
      </div>

      {/* Event Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Event Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{event.registeredCount || 0}</div>
              <div className="text-sm text-gray-500">Registered</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{event.waitlistCount || 0}</div>
              <div className="text-sm text-gray-500">Waitlisted</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{event.capacity || 'Unlimited'}</div>
              <div className="text-sm text-gray-500">Capacity</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">
                {event.capacity && event.registeredCount 
                  ? Math.max(0, event.capacity - event.registeredCount)
                  : 'N/A'
                }
              </div>
              <div className="text-sm text-gray-500">Available</div>
            </div>
          </div>
          
          {event.description && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-2">Description</h4>
              <p className="text-gray-600">{event.description}</p>
            </div>
          )}
          
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {event.location && (
              <div>
                <h4 className="font-medium text-gray-900 mb-1">Location</h4>
                <p className="text-gray-600">{event.location}</p>
              </div>
            )}
            <div>
              <h4 className="font-medium text-gray-900 mb-1">Date & Time</h4>
              <p className="text-gray-600">
                {event.startDate && new Date(event.startDate).toLocaleString()}
                {event.endDate && ` - ${new Date(event.endDate).toLocaleString()}`}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Management Tabs */}
      <Tabs defaultValue="attendees" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="attendees" data-testid="tab-attendees">
            <Users className="w-4 h-4 mr-2" />
            Attendees
          </TabsTrigger>
          <TabsTrigger value="sponsors" data-testid="tab-sponsors">
            <Handshake className="w-4 h-4 mr-2" />
            Sponsors
          </TabsTrigger>
          <TabsTrigger value="speakers" data-testid="tab-speakers">
            <Mic className="w-4 h-4 mr-2" />
            Speakers
          </TabsTrigger>
          <TabsTrigger value="emails" data-testid="tab-emails">
            <Mail className="w-4 h-4 mr-2" />
            Emails
          </TabsTrigger>
          <TabsTrigger value="schedule" data-testid="tab-schedule">
            <List className="w-4 h-4 mr-2" />
            Schedule
          </TabsTrigger>
        </TabsList>

        <TabsContent value="attendees">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Attendees</CardTitle>
              <Button size="sm" data-testid="button-export-attendees">
                Export List
              </Button>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No attendees registered yet.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sponsors">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Sponsors</CardTitle>
              <Link href={`/events/${eventId}/sponsors`}>
                <Button size="sm" data-testid="button-manage-sponsors">
                  Manage Sponsors
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <Handshake className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No sponsors added yet.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="speakers">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Speakers</CardTitle>
              <Link href={`/events/${eventId}/speakers`}>
                <Button size="sm" data-testid="button-manage-speakers">
                  Manage Speakers
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <Mic className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No speakers added yet.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="emails">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Email Campaigns</CardTitle>
              <Link href={`/events/${eventId}/emails`}>
                <Button size="sm" data-testid="button-manage-emails">
                  Create Campaign
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <Mail className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No email campaigns created yet.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Run of Show</CardTitle>
              <Link href={`/events/${eventId}/run-of-show`}>
                <Button size="sm" data-testid="button-manage-schedule">
                  Build Schedule
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <List className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No schedule created yet.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
