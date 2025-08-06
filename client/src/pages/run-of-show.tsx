import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Plus, Clock, User, Coffee, Presentation } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Session, Speaker } from "@shared/schema";

export default function RunOfShow() {
  const [match, params] = useRoute("/events/:id/run-of-show");
  const eventId = params?.id;
  const [showSessionForm, setShowSessionForm] = useState(false);

  const { data: sessions, isLoading: sessionsLoading } = useQuery<Session[]>({
    queryKey: ["/api/events", eventId, "sessions"],
    enabled: !!eventId,
    retry: false,
  });

  const { data: speakers, isLoading: speakersLoading } = useQuery<Speaker[]>({
    queryKey: ["/api/events", eventId, "speakers"],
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

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDuration = (startTime: Date, endTime: Date) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diff = end.getTime() - start.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${remainingMinutes}m`;
    }
    return `${minutes}m`;
  };

  const getSessionIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'talk':
      case 'presentation':
        return <Presentation className="w-4 h-4" />;
      case 'break':
      case 'coffee':
        return <Coffee className="w-4 h-4" />;
      case 'panel':
        return <User className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'talk':
      case 'presentation':
        return 'bg-blue-100 text-blue-800';
      case 'break':
      case 'coffee':
        return 'bg-green-100 text-green-800';
      case 'panel':
        return 'bg-purple-100 text-purple-800';
      case 'networking':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSpeakerName = (speakerId: string) => {
    const speaker = speakers?.find(s => s.id === speakerId);
    return speaker?.name || 'TBD';
  };

  if (sessionsLoading || speakersLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Sort sessions by start time
  const sortedSessions = sessions?.sort((a, b) => 
    new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  ) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href={`/events/${eventId}`}>
            <Button variant="ghost" size="sm" data-testid="button-back-to-event">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Event
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900" data-testid="text-schedule-title">
              Run of Show
            </h1>
            <p className="text-sm text-gray-500">Build and manage your event timeline</p>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" data-testid="button-export-schedule">
            Export PDF
          </Button>
          <Dialog open={showSessionForm} onOpenChange={setShowSessionForm}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-session">
                <Plus className="w-4 h-4 mr-2" />
                Add Session
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Session</DialogTitle>
              </DialogHeader>
              <div className="p-6">
                <p className="text-gray-500 text-center">Session form component would go here</p>
                <div className="flex justify-end space-x-2 mt-4">
                  <Button variant="outline" onClick={() => setShowSessionForm(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => setShowSessionForm(false)}>
                    Add Session
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Timeline */}
      {sortedSessions.length > 0 ? (
        <div className="space-y-4">
          {sortedSessions.map((session, index) => (
            <Card key={session.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  {/* Time Column */}
                  <div className="flex-shrink-0 text-center">
                    <div className="text-lg font-semibold text-gray-900">
                      {formatTime(session.startTime)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {getDuration(session.startTime, session.endTime)}
                    </div>
                    {/* Timeline connector */}
                    {index < sortedSessions.length - 1 && (
                      <div className="w-px h-8 bg-gray-200 mx-auto mt-4" />
                    )}
                  </div>
                  
                  {/* Session Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-medium text-gray-900" data-testid={`text-session-title-${session.id}`}>
                        {session.title}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <Badge className={getTypeColor(session.type || '')}>
                          <span className="flex items-center">
                            {getSessionIcon(session.type || '')}
                            <span className="ml-1 capitalize">{session.type || 'Session'}</span>
                          </span>
                        </Badge>
                        <Button variant="ghost" size="sm" data-testid={`button-edit-session-${session.id}`}>
                          Edit
                        </Button>
                      </div>
                    </div>
                    
                    {session.description && (
                      <p className="text-gray-600 mb-3">{session.description}</p>
                    )}
                    
                    {session.speakerId && (
                      <div className="flex items-center text-sm text-gray-500">
                        <User className="w-4 h-4 mr-1" />
                        <span>Speaker: {getSpeakerName(session.speakerId)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions scheduled</h3>
            <p className="text-gray-500 mb-6">Start building your event timeline by adding sessions.</p>
            <Dialog open={showSessionForm} onOpenChange={setShowSessionForm}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-first-session">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Session
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Session</DialogTitle>
                </DialogHeader>
                <div className="p-6">
                  <p className="text-gray-500 text-center">Session form component would go here</p>
                  <div className="flex justify-end space-x-2 mt-4">
                    <Button variant="outline" onClick={() => setShowSessionForm(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => setShowSessionForm(false)}>
                      Add Session
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
