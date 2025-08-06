import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Plus, DollarSign, FileText, CreditCard } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import SponsorForm from "@/components/sponsors/sponsor-form";
import type { Sponsor } from "@shared/schema";

export default function Sponsors() {
  const [match, params] = useRoute("/events/:id/sponsors");
  const eventId = params?.id;
  const [showSponsorForm, setShowSponsorForm] = useState(false);

  const { data: sponsors, isLoading } = useQuery<Sponsor[]>({
    queryKey: ["/api/events", eventId, "sponsors"],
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

  const getTierBadge = (tier: string) => {
    const variants = {
      gold: "bg-yellow-100 text-yellow-800",
      silver: "bg-gray-100 text-gray-800",
      bronze: "bg-orange-100 text-orange-800",
      custom: "bg-purple-100 text-purple-800",
    };
    return variants[tier as keyof typeof variants] || variants.custom;
  };

  const getPaymentStatusBadge = (status: string) => {
    const variants = {
      paid: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      failed: "bg-red-100 text-red-800",
      refunded: "bg-gray-100 text-gray-800",
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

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
                <Skeleton className="h-32 w-full" />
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
            <h1 className="text-2xl font-bold text-gray-900" data-testid="text-sponsors-title">
              Sponsors
            </h1>
            <p className="text-sm text-gray-500">Manage event sponsors and partnerships</p>
          </div>
        </div>
        
        <Dialog open={showSponsorForm} onOpenChange={setShowSponsorForm}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-sponsor">
              <Plus className="w-4 h-4 mr-2" />
              Add Sponsor
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Sponsor</DialogTitle>
            </DialogHeader>
            <SponsorForm 
              eventId={eventId}
              onSuccess={() => setShowSponsorForm(false)}
              onCancel={() => setShowSponsorForm(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Sponsors Grid */}
      {sponsors && sponsors.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sponsors.map((sponsor) => (
            <Card key={sponsor.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg" data-testid={`text-sponsor-name-${sponsor.id}`}>
                    {sponsor.name}
                  </CardTitle>
                  <Badge className={getTierBadge(sponsor.tier)}>
                    {sponsor.tier}
                  </Badge>
                </div>
                {sponsor.company && (
                  <p className="text-sm text-gray-500">{sponsor.company}</p>
                )}
              </CardHeader>
              
              <CardContent className="space-y-4">
                {sponsor.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {sponsor.description}
                  </p>
                )}
                
                <div className="space-y-2">
                  {sponsor.email && (
                    <div className="text-sm">
                      <span className="text-gray-500">Email: </span>
                      <span className="text-gray-900">{sponsor.email}</span>
                    </div>
                  )}
                  
                  {sponsor.amount && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Amount:</span>
                      <div className="flex items-center">
                        <DollarSign className="w-4 h-4 text-green-600 mr-1" />
                        <span className="font-medium text-gray-900">
                          {parseFloat(sponsor.amount).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Payment:</span>
                    <Badge className={getPaymentStatusBadge(sponsor.paymentStatus || 'pending')}>
                      {sponsor.paymentStatus}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Contract:</span>
                    <Badge variant={sponsor.contractSigned ? "default" : "secondary"}>
                      {sponsor.contractSigned ? "Signed" : "Pending"}
                    </Badge>
                  </div>
                </div>
                
                <div className="flex space-x-2 pt-2 border-t">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    data-testid={`button-generate-proposal-${sponsor.id}`}
                  >
                    <FileText className="w-4 h-4 mr-1" />
                    Proposal
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    data-testid={`button-payment-${sponsor.id}`}
                  >
                    <CreditCard className="w-4 h-4 mr-1" />
                    Payment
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
              <DollarSign className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No sponsors yet</h3>
            <p className="text-gray-500 mb-6">Get started by adding your first sponsor.</p>
            <Dialog open={showSponsorForm} onOpenChange={setShowSponsorForm}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-first-sponsor">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Sponsor
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Sponsor</DialogTitle>
                </DialogHeader>
                <SponsorForm 
                  eventId={eventId}
                  onSuccess={() => setShowSponsorForm(false)}
                  onCancel={() => setShowSponsorForm(false)}
                />
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
