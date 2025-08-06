import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Plus, Mail, Users, TrendingUp, Clock } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import EmailComposer from "@/components/emails/email-composer";
import type { EmailCampaign } from "@shared/schema";

export default function Emails() {
  const [match, params] = useRoute("/events/:id/emails");
  const eventId = params?.id;
  const [showEmailComposer, setShowEmailComposer] = useState(false);

  const { data: campaigns, isLoading } = useQuery<EmailCampaign[]>({
    queryKey: ["/api/events", eventId, "emails"],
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

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getSegmentBadge = (segment: string) => {
    const variants = {
      all: "bg-blue-100 text-blue-800",
      speakers: "bg-purple-100 text-purple-800",
      sponsors: "bg-yellow-100 text-yellow-800",
      attendees: "bg-green-100 text-green-800",
      waitlist: "bg-orange-100 text-orange-800",
    };
    return variants[segment as keyof typeof variants] || variants.all;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-24 w-full" />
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
            <h1 className="text-2xl font-bold text-gray-900" data-testid="text-emails-title">
              Email Campaigns
            </h1>
            <p className="text-sm text-gray-500">Send targeted campaigns to your audience</p>
          </div>
        </div>
        
        <Dialog open={showEmailComposer} onOpenChange={setShowEmailComposer}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-campaign">
              <Plus className="w-4 h-4 mr-2" />
              Create Campaign
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>Create Email Campaign</DialogTitle>
            </DialogHeader>
            <EmailComposer 
              eventId={eventId}
              onSuccess={() => setShowEmailComposer(false)}
              onCancel={() => setShowEmailComposer(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Campaigns List */}
      {campaigns && campaigns.length > 0 ? (
        <div className="space-y-4">
          {campaigns.map((campaign) => (
            <Card key={campaign.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg" data-testid={`text-campaign-subject-${campaign.id}`}>
                      {campaign.subject}
                    </CardTitle>
                    <div className="flex items-center space-x-4 mt-2">
                      <Badge className={getSegmentBadge(campaign.recipientSegment || 'all')}>
                        {campaign.recipientSegment || 'All'}
                      </Badge>
                      {campaign.sentAt ? (
                        <div className="flex items-center text-sm text-gray-500">
                          <Clock className="w-4 h-4 mr-1" />
                          Sent {formatDate(campaign.sentAt)}
                        </div>
                      ) : (
                        <Badge variant="secondary">Draft</Badge>
                      )}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" data-testid={`button-view-campaign-${campaign.id}`}>
                    View Details
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-center mb-1">
                      <Users className="w-4 h-4 text-gray-600 mr-1" />
                      <span className="text-sm font-medium text-gray-600">Recipients</span>
                    </div>
                    <div className="text-lg font-bold text-gray-900">
                      {campaign.sentCount || 0}
                    </div>
                  </div>
                  
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-center mb-1">
                      <Mail className="w-4 h-4 text-gray-600 mr-1" />
                      <span className="text-sm font-medium text-gray-600">Open Rate</span>
                    </div>
                    <div className="text-lg font-bold text-gray-900">
                      {campaign.openRate ? `${parseFloat(campaign.openRate).toFixed(1)}%` : 'N/A'}
                    </div>
                  </div>
                  
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-center mb-1">
                      <TrendingUp className="w-4 h-4 text-gray-600 mr-1" />
                      <span className="text-sm font-medium text-gray-600">Click Rate</span>
                    </div>
                    <div className="text-lg font-bold text-gray-900">
                      {campaign.clickRate ? `${parseFloat(campaign.clickRate).toFixed(1)}%` : 'N/A'}
                    </div>
                  </div>
                </div>
                
                {campaign.content && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {campaign.content.replace(/<[^>]*>/g, '').substring(0, 200)}...
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No campaigns yet</h3>
            <p className="text-gray-500 mb-6">Create your first email campaign to engage your audience.</p>
            <Dialog open={showEmailComposer} onOpenChange={setShowEmailComposer}>
              <DialogTrigger asChild>
                <Button data-testid="button-create-first-campaign">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Campaign
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-4xl">
                <DialogHeader>
                  <DialogTitle>Create Email Campaign</DialogTitle>
                </DialogHeader>
                <EmailComposer 
                  eventId={eventId}
                  onSuccess={() => setShowEmailComposer(false)}
                  onCancel={() => setShowEmailComposer(false)}
                />
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
