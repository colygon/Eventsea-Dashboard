import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Plus, User, Mail, Globe, Linkedin, Twitter } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import SpeakerForm from "@/components/speakers/speaker-form";
import type { Speaker } from "@shared/schema";

export default function Speakers() {
  const [match, params] = useRoute("/events/:id/speakers");
  const eventId = params?.id;
  const [showSpeakerForm, setShowSpeakerForm] = useState(false);

  const { data: speakers, isLoading } = useQuery<Speaker[]>({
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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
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
            <h1 className="text-2xl font-bold text-gray-900" data-testid="text-speakers-title">
              Speakers
            </h1>
            <p className="text-sm text-gray-500">Manage event speakers and sessions</p>
          </div>
        </div>
        
        <Dialog open={showSpeakerForm} onOpenChange={setShowSpeakerForm}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-speaker">
              <Plus className="w-4 h-4 mr-2" />
              Add Speaker
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Speaker</DialogTitle>
            </DialogHeader>
            <SpeakerForm 
              eventId={eventId}
              onSuccess={() => setShowSpeakerForm(false)}
              onCancel={() => setShowSpeakerForm(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Speakers Grid */}
      {speakers && speakers.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {speakers.map((speaker) => (
            <Card key={speaker.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  {speaker.photoUrl ? (
                    <img 
                      src={speaker.photoUrl} 
                      alt={speaker.name}
                      className="w-20 h-20 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-10 h-10 text-gray-400" />
                  )}
                </div>
                <CardTitle className="text-lg" data-testid={`text-speaker-name-${speaker.id}`}>
                  {speaker.name}
                </CardTitle>
                {speaker.title && speaker.company && (
                  <p className="text-sm text-gray-500">
                    {speaker.title} at {speaker.company}
                  </p>
                )}
              </CardHeader>
              
              <CardContent className="space-y-4">
                {speaker.bio && (
                  <p className="text-sm text-gray-600 line-clamp-3">
                    {speaker.bio}
                  </p>
                )}
                
                <div className="space-y-2">
                  {speaker.email && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Mail className="w-4 h-4 mr-2" />
                      <span className="truncate">{speaker.email}</span>
                    </div>
                  )}
                  
                  {speaker.website && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Globe className="w-4 h-4 mr-2" />
                      <a 
                        href={speaker.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-700 truncate"
                      >
                        Website
                      </a>
                    </div>
                  )}
                </div>
                
                {(speaker.linkedin || speaker.twitter) && (
                  <div className="flex space-x-2 pt-2 border-t">
                    {speaker.linkedin && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        asChild
                      >
                        <a 
                          href={speaker.linkedin} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          data-testid={`button-linkedin-${speaker.id}`}
                        >
                          <Linkedin className="w-4 h-4 mr-1" />
                          LinkedIn
                        </a>
                      </Button>
                    )}
                    {speaker.twitter && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        asChild
                      >
                        <a 
                          href={speaker.twitter} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          data-testid={`button-twitter-${speaker.id}`}
                        >
                          <Twitter className="w-4 h-4 mr-1" />
                          Twitter
                        </a>
                      </Button>
                    )}
                  </div>
                )}
                
                <div className="pt-2 border-t">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    data-testid={`button-edit-speaker-${speaker.id}`}
                  >
                    Edit Speaker
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No speakers yet</h3>
            <p className="text-gray-500 mb-6">Get started by adding your first speaker.</p>
            <Dialog open={showSpeakerForm} onOpenChange={setShowSpeakerForm}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-first-speaker">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Speaker
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Speaker</DialogTitle>
                </DialogHeader>
                <SpeakerForm 
                  eventId={eventId}
                  onSuccess={() => setShowSpeakerForm(false)}
                  onCancel={() => setShowSpeakerForm(false)}
                />
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
