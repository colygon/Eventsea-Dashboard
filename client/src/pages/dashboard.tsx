import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Users, DollarSign, Handshake, Plus, Mic, Mail, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Event } from "@shared/schema";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/events/stats"],
    retry: false,
  });

  const { data: events, isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
    retry: false,
  });

  if (isLoading || statsLoading || eventsLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">Overview of your events and recent activity</p>
        </div>
        
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        </div>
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
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900" data-testid="text-dashboard-title">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Overview of your events and recent activity</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-primary-600" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Active Events</dt>
                  <dd className="text-lg font-medium text-gray-900" data-testid="text-active-events">
                    {stats?.activeEvents || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-green-600" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Attendees</dt>
                  <dd className="text-lg font-medium text-gray-900" data-testid="text-total-attendees">
                    {stats?.totalAttendees || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Handshake className="w-4 h-4 text-yellow-600" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Sponsors</dt>
                  <dd className="text-lg font-medium text-gray-900" data-testid="text-sponsors">
                    {stats?.totalSponsors || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-purple-600" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Revenue</dt>
                  <dd className="text-lg font-medium text-gray-900" data-testid="text-revenue">
                    ${stats?.totalRevenue || "0"}
                  </dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Recent Events */}
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Recent Events</h3>
              <Link href="/events">
                <Button variant="ghost" size="sm" data-testid="button-view-all-events">
                  View all
                </Button>
              </Link>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {events && events.length > 0 ? (
              events.slice(0, 3).map((event) => (
                <div key={event.id} className="px-6 py-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900" data-testid={`text-event-name-${event.id}`}>
                        {event.title}
                      </h4>
                      <p className="text-sm text-gray-500 mt-1">
                        {event.startDate ? new Date(event.startDate).toLocaleDateString() : 'No date set'}
                      </p>
                      <div className="mt-2 flex items-center space-x-4">
                        <Badge className="bg-green-100 text-green-800">
                          {event.registeredCount || 0} attendees
                        </Badge>
                        <Badge className={getStatusBadge(event.status || 'draft')}>
                          {event.status}
                        </Badge>
                      </div>
                    </div>
                    <Link href={`/events/${event.id}`}>
                      <Button variant="ghost" size="sm" data-testid={`button-view-event-${event.id}`}>
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-8 text-center text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No events yet. Create your first event to get started!</p>
              </div>
            )}
          </div>
        </Card>

        {/* Quick Actions */}
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Link href="/events">
                <Button
                  variant="outline"
                  className="h-auto p-4 border-2 border-dashed hover:border-primary-400 hover:bg-primary-50"
                  data-testid="button-create-event"
                >
                  <div className="text-center">
                    <Plus className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <span className="block text-sm font-medium">Create Event</span>
                  </div>
                </Button>
              </Link>

              <Button
                variant="outline"
                className="h-auto p-4 border-2 border-dashed hover:border-primary-400 hover:bg-primary-50"
                data-testid="button-invite-speakers"
              >
                <div className="text-center">
                  <Mic className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <span className="block text-sm font-medium">Invite Speakers</span>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-auto p-4 border-2 border-dashed hover:border-primary-400 hover:bg-primary-50"
                data-testid="button-add-sponsors"
              >
                <div className="text-center">
                  <Handshake className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <span className="block text-sm font-medium">Add Sponsors</span>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-auto p-4 border-2 border-dashed hover:border-primary-400 hover:bg-primary-50"
                data-testid="button-send-campaign"
              >
                <div className="text-center">
                  <Mail className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <span className="block text-sm font-medium">Send Campaign</span>
                </div>
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
