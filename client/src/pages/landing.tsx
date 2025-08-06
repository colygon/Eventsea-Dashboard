import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Users, TrendingUp, Zap } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <h1 className="ml-4 text-3xl font-bold text-gray-900">EventPilot</h1>
          </div>
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            AI-Powered Event Management
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            The ultimate platform for developer conferences, hackathons, and community summits. 
            Manage events, sponsors, speakers, and campaigns all in one place.
          </p>
          <Button 
            size="lg" 
            className="px-8 py-4 text-lg"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-login"
          >
            Get Started for Free
          </Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Event Management</h3>
              <p className="text-gray-600 text-sm">
                Create, edit, and manage events with powerful tools and integrations.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Sponsor CRM</h3>
              <p className="text-gray-600 text-sm">
                Manage sponsors, generate proposals, and track payments seamlessly.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Email Campaigns</h3>
              <p className="text-gray-600 text-sm">
                Send targeted campaigns with AI-generated content and analytics.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Run of Show</h3>
              <p className="text-gray-600 text-sm">
                Build and manage event timelines with drag-and-drop simplicity.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to streamline your events?
          </h3>
          <Button 
            size="lg" 
            variant="outline"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-login-secondary"
          >
            Sign In to Get Started
          </Button>
        </div>
      </div>
    </div>
  );
}
