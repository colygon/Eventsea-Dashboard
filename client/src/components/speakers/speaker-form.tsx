import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { insertSpeakerSchema, type InsertSpeaker } from "@shared/schema";

interface SpeakerFormProps {
  eventId: string;
  speaker?: InsertSpeaker & { id?: string };
  onSuccess: () => void;
  onCancel: () => void;
}

export default function SpeakerForm({ eventId, speaker, onSuccess, onCancel }: SpeakerFormProps) {
  const { toast } = useToast();
  
  const form = useForm<InsertSpeaker>({
    resolver: zodResolver(insertSpeakerSchema),
    defaultValues: speaker || {
      name: "",
      email: "",
      bio: "",
      title: "",
      company: "",
      photoUrl: "",
      linkedin: "",
      twitter: "",
      website: "",
      eventId,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertSpeaker) => {
      await apiRequest("POST", `/api/events/${eventId}/speakers`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events", eventId, "speakers"] });
      toast({
        title: "Success",
        description: "Speaker added successfully!",
      });
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: "Error", 
        description: "Failed to add speaker. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: InsertSpeaker) => {
      await apiRequest("PATCH", `/api/speakers/${speaker?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events", eventId, "speakers"] });
      toast({
        title: "Success",
        description: "Speaker updated successfully!",
      });
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update speaker. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertSpeaker) => {
    if (speaker?.id) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter speaker name" 
                    {...field}
                    data-testid="input-speaker-name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input 
                    type="email"
                    placeholder="speaker@example.com" 
                    {...field}
                    data-testid="input-speaker-email"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Job Title</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g. Senior Developer" 
                    {...field}
                    data-testid="input-speaker-title"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Company</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Company name" 
                    {...field}
                    data-testid="input-speaker-company"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Biography</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Tell us about the speaker..." 
                  rows={4}
                  {...field}
                  data-testid="textarea-speaker-bio"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="photoUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Photo URL</FormLabel>
              <FormControl>
                <Input 
                  placeholder="https://example.com/photo.jpg" 
                  {...field}
                  data-testid="input-speaker-photo"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <FormField
            control={form.control}
            name="website"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Website</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="https://website.com" 
                    {...field}
                    data-testid="input-speaker-website"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="linkedin"
            render={({ field }) => (
              <FormItem>
                <FormLabel>LinkedIn</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="https://linkedin.com/in/username" 
                    {...field}
                    data-testid="input-speaker-linkedin"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="twitter"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Twitter</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="https://twitter.com/username" 
                    {...field}
                    data-testid="input-speaker-twitter"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end space-x-3">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
            disabled={isPending}
            data-testid="button-cancel-speaker"
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isPending}
            data-testid="button-save-speaker"
          >
            {isPending ? "Saving..." : speaker?.id ? "Update Speaker" : "Add Speaker"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
