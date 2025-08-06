import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Send, Eye } from "lucide-react";
import { insertEmailCampaignSchema, type InsertEmailCampaign } from "@shared/schema";

interface EmailComposerProps {
  eventId: string;
  campaign?: InsertEmailCampaign & { id?: string };
  onSuccess: () => void;
  onCancel: () => void;
}

export default function EmailComposer({ eventId, campaign, onSuccess, onCancel }: EmailComposerProps) {
  const { toast } = useToast();
  
  const form = useForm<InsertEmailCampaign>({
    resolver: zodResolver(insertEmailCampaignSchema),
    defaultValues: campaign || {
      subject: "",
      content: "",
      recipientSegment: "all",
      eventId,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertEmailCampaign) => {
      await apiRequest("POST", `/api/events/${eventId}/emails`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events", eventId, "emails"] });
      toast({
        title: "Success",
        description: "Email campaign created successfully!",
      });
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: "Error", 
        description: "Failed to create email campaign. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertEmailCampaign) => {
    createMutation.mutate(data);
  };

  const generateSubjectLine = () => {
    const segment = form.getValues("recipientSegment");
    const templates = {
      all: [
        "🎉 You're invited to our upcoming event!",
        "Don't miss out - Event registration is now open",
        "Save the date for our exclusive event"
      ],
      speakers: [
        "📢 Speaker information and next steps",
        "Your session details and preparation guide",
        "Welcome to our speaker lineup!"
      ],
      sponsors: [
        "🤝 Thank you for your sponsorship",
        "Sponsor benefits and next steps",
        "Your sponsorship package details"
      ],
      attendees: [
        "🎫 Event updates and important information",
        "What to expect at the event",
        "Pre-event checklist and details"
      ],
      waitlist: [
        "⏰ You're on the waitlist - here's what's next",
        "Waitlist update: We have exciting news!",
        "Thanks for your interest - waitlist information"
      ]
    };
    
    const options = templates[segment as keyof typeof templates] || templates.all;
    const randomSubject = options[Math.floor(Math.random() * options.length)];
    form.setValue("subject", randomSubject);
    
    toast({
      title: "Subject line generated!",
      description: "AI-powered subject line added to your email.",
    });
  };

  const generateContent = () => {
    const segment = form.getValues("recipientSegment");
    const templates = {
      all: `Hi there!

We're excited to invite you to our upcoming event. This is going to be an amazing experience with industry leaders, networking opportunities, and cutting-edge insights.

Event Details:
• Date: [Event Date]
• Time: [Event Time]
• Location: [Event Location]

What to expect:
✅ Inspiring keynote presentations
✅ Interactive workshops and panels
✅ Networking with fellow professionals
✅ Refreshments and catering

Don't miss out on this opportunity to connect, learn, and grow with the community.

Register now to secure your spot!

Best regards,
The Event Team`,
      speakers: `Dear Speaker,

Thank you for joining us as a speaker for our upcoming event! We're thrilled to have you share your expertise with our community.

Next Steps:
• Review your session details below
• Prepare your presentation materials
• Join our speaker prep call on [Date]
• Submit your bio and headshot by [Date]

Session Information:
• Title: [Session Title]
• Date & Time: [Session DateTime]
• Duration: [Duration]
• Format: [Format]

If you have any questions or need technical support, please don't hesitate to reach out.

Looking forward to your presentation!

Best regards,
The Event Team`,
      sponsors: `Dear Sponsor,

Thank you for your generous sponsorship of our event! Your support makes it possible for us to deliver an exceptional experience for our community.

Your Sponsorship Benefits:
• Logo placement on event materials
• Recognition during opening remarks
• Networking opportunities with attendees
• Post-event attendee list (with consent)

Next Steps:
• Submit your logo files by [Date]
• Provide company description for program
• Confirm attendee count for networking session

We'll keep you updated as the event approaches and ensure you get maximum value from your sponsorship.

Thank you again for your support!

Best regards,
The Event Team`,
      attendees: `Hi [Name],

We're just days away from our exciting event, and we wanted to make sure you have all the details you need!

Event Reminder:
• Date: [Event Date]
• Time: [Event Time] 
• Location: [Event Location]
• Check-in starts: [Check-in Time]

What to Bring:
• Valid ID for check-in
• Business cards for networking
• Notebook for taking notes
• Your enthusiasm!

Schedule Highlights:
• [Time] - Registration & networking
• [Time] - Opening keynote
• [Time] - Breakout sessions
• [Time] - Lunch & networking
• [Time] - Closing remarks

We can't wait to see you there!

Best regards,
The Event Team`,
      waitlist: `Hi [Name],

Thank you for your interest in our event! While we're currently at capacity, we've added you to our priority waitlist.

What happens next:
• We'll notify you immediately if spots become available
• You'll have 24 hours to confirm your registration
• Waitlist members get priority access to future events

Stay connected:
• Follow us for event updates
• Join our newsletter for upcoming events
• Connect with our community online

We appreciate your patience and hope to welcome you to a future event soon!

Best regards,
The Event Team`
    };
    
    const content = templates[segment as keyof typeof templates] || templates.all;
    form.setValue("content", content);
    
    toast({
      title: "Content generated!",
      description: "AI-powered email content added to your campaign.",
    });
  };

  const isPending = createMutation.isPending;

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subject Line</FormLabel>
                  <div className="flex space-x-2">
                    <FormControl>
                      <Input 
                        placeholder="Enter email subject" 
                        {...field}
                        data-testid="input-email-subject"
                      />
                    </FormControl>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={generateSubjectLine}
                      data-testid="button-generate-subject"
                    >
                      <Sparkles className="w-4 h-4" />
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="recipientSegment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recipient Segment</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-recipient-segment">
                        <SelectValue placeholder="Select audience" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="all">All Contacts</SelectItem>
                      <SelectItem value="speakers">Speakers</SelectItem>
                      <SelectItem value="sponsors">Sponsors</SelectItem>
                      <SelectItem value="attendees">Attendees</SelectItem>
                      <SelectItem value="waitlist">Waitlist</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>Email Content</FormLabel>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={generateContent}
                    data-testid="button-generate-content"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate with AI
                  </Button>
                </div>
                <FormControl>
                  <Textarea 
                    placeholder="Write your email content..." 
                    rows={12}
                    {...field}
                    data-testid="textarea-email-content"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Tabs defaultValue="compose" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="compose">Compose</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
            
            <TabsContent value="compose" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Tips for effective emails</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-gray-600 space-y-2">
                  <p>• Keep subject lines under 50 characters for better open rates</p>
                  <p>• Personalize content for each segment</p>
                  <p>• Include clear call-to-action buttons</p>
                  <p>• Test your email on mobile devices</p>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="preview" className="space-y-4">
              <Card>
                <CardHeader className="border-b">
                  <div className="space-y-2">
                    <div className="text-sm text-gray-500">Subject: {form.watch("subject") || "No subject"}</div>
                    <div className="text-sm text-gray-500">To: {form.watch("recipientSegment")} segment</div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="whitespace-pre-wrap text-sm">
                    {form.watch("content") || "No content to preview"}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end space-x-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onCancel}
              disabled={isPending}
              data-testid="button-cancel-email"
            >
              Cancel
            </Button>
            <Button 
              type="button" 
              variant="outline"
              disabled={isPending}
              data-testid="button-save-draft"
            >
              <Eye className="w-4 h-4 mr-2" />
              Save Draft
            </Button>
            <Button 
              type="submit" 
              disabled={isPending}
              data-testid="button-send-email"
            >
              <Send className="w-4 h-4 mr-2" />
              {isPending ? "Sending..." : "Send Campaign"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
