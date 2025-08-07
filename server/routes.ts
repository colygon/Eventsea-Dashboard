import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import { 
  insertEventSchema,
  insertSponsorSchema, 
  insertSpeakerSchema,
  insertSessionSchema,
  insertEmailCampaignSchema,
  insertAttendeeSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Event routes
  app.get("/api/events", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const events = await storage.getEvents(userId);
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.get("/api/events/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getEventStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching event stats:", error);
      res.status(500).json({ message: "Failed to fetch event stats" });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.getEvent(req.params.id);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      console.error("Error fetching event:", error);
      res.status(500).json({ message: "Failed to fetch event" });
    }
  });

  app.post("/api/events", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log("Creating event with data:", JSON.stringify(req.body, null, 2));
      const eventData = insertEventSchema.parse({ ...req.body, organizerId: userId });
      console.log("Parsed event data:", JSON.stringify(eventData, null, 2));
      const event = await storage.createEvent(eventData);
      res.status(201).json(event);
    } catch (error) {
      console.error("Error creating event:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(400).json({ message: "Failed to create event" });
      }
    }
  });

  app.patch("/api/events/:id", isAuthenticated, async (req, res) => {
    try {
      const eventData = insertEventSchema.partial().parse(req.body);
      const event = await storage.updateEvent(req.params.id, eventData);
      res.json(event);
    } catch (error) {
      console.error("Error updating event:", error);
      res.status(400).json({ message: "Failed to update event" });
    }
  });

  app.delete("/api/events/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteEvent(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ message: "Failed to delete event" });
    }
  });

  // Sponsor routes
  app.get("/api/events/:eventId/sponsors", isAuthenticated, async (req, res) => {
    try {
      const sponsors = await storage.getSponsors(req.params.eventId);
      res.json(sponsors);
    } catch (error) {
      console.error("Error fetching sponsors:", error);
      res.status(500).json({ message: "Failed to fetch sponsors" });
    }
  });

  app.post("/api/events/:eventId/sponsors", isAuthenticated, async (req, res) => {
    try {
      const sponsorData = insertSponsorSchema.parse({ ...req.body, eventId: req.params.eventId });
      const sponsor = await storage.createSponsor(sponsorData);
      res.status(201).json(sponsor);
    } catch (error) {
      console.error("Error creating sponsor:", error);
      res.status(400).json({ message: "Failed to create sponsor" });
    }
  });

  app.patch("/api/sponsors/:id", isAuthenticated, async (req, res) => {
    try {
      const sponsorData = insertSponsorSchema.partial().parse(req.body);
      const sponsor = await storage.updateSponsor(req.params.id, sponsorData);
      res.json(sponsor);
    } catch (error) {
      console.error("Error updating sponsor:", error);
      res.status(400).json({ message: "Failed to update sponsor" });
    }
  });

  app.delete("/api/sponsors/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteSponsor(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting sponsor:", error);
      res.status(500).json({ message: "Failed to delete sponsor" });
    }
  });

  // Speaker routes
  app.get("/api/events/:eventId/speakers", isAuthenticated, async (req, res) => {
    try {
      const speakers = await storage.getSpeakers(req.params.eventId);
      res.json(speakers);
    } catch (error) {
      console.error("Error fetching speakers:", error);
      res.status(500).json({ message: "Failed to fetch speakers" });
    }
  });

  app.post("/api/events/:eventId/speakers", isAuthenticated, async (req, res) => {
    try {
      const speakerData = insertSpeakerSchema.parse({ ...req.body, eventId: req.params.eventId });
      const speaker = await storage.createSpeaker(speakerData);
      res.status(201).json(speaker);
    } catch (error) {
      console.error("Error creating speaker:", error);
      res.status(400).json({ message: "Failed to create speaker" });
    }
  });

  app.patch("/api/speakers/:id", isAuthenticated, async (req, res) => {
    try {
      const speakerData = insertSpeakerSchema.partial().parse(req.body);
      const speaker = await storage.updateSpeaker(req.params.id, speakerData);
      res.json(speaker);
    } catch (error) {
      console.error("Error updating speaker:", error);
      res.status(400).json({ message: "Failed to update speaker" });
    }
  });

  app.delete("/api/speakers/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteSpeaker(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting speaker:", error);
      res.status(500).json({ message: "Failed to delete speaker" });
    }
  });

  // Session routes
  app.get("/api/events/:eventId/sessions", isAuthenticated, async (req, res) => {
    try {
      const sessions = await storage.getSessions(req.params.eventId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  app.post("/api/events/:eventId/sessions", isAuthenticated, async (req, res) => {
    try {
      const sessionData = insertSessionSchema.parse({ ...req.body, eventId: req.params.eventId });
      const session = await storage.createSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(400).json({ message: "Failed to create session" });
    }
  });

  app.patch("/api/sessions/:id", isAuthenticated, async (req, res) => {
    try {
      const sessionData = insertSessionSchema.partial().parse(req.body);
      const session = await storage.updateSession(req.params.id, sessionData);
      res.json(session);
    } catch (error) {
      console.error("Error updating session:", error);
      res.status(400).json({ message: "Failed to update session" });
    }
  });

  app.delete("/api/sessions/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteSession(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting session:", error);
      res.status(500).json({ message: "Failed to delete session" });
    }
  });

  // Email campaign routes
  app.get("/api/events/:eventId/emails", isAuthenticated, async (req, res) => {
    try {
      const campaigns = await storage.getEmailCampaigns(req.params.eventId);
      res.json(campaigns);
    } catch (error) {
      console.error("Error fetching email campaigns:", error);
      res.status(500).json({ message: "Failed to fetch email campaigns" });
    }
  });

  app.post("/api/events/:eventId/emails", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const campaignData = insertEmailCampaignSchema.parse({ 
        ...req.body, 
        eventId: req.params.eventId,
        createdBy: userId 
      });
      const campaign = await storage.createEmailCampaign(campaignData);
      res.status(201).json(campaign);
    } catch (error) {
      console.error("Error creating email campaign:", error);
      res.status(400).json({ message: "Failed to create email campaign" });
    }
  });

  // Attendee routes
  app.get("/api/events/:eventId/attendees", isAuthenticated, async (req, res) => {
    try {
      const attendees = await storage.getAttendees(req.params.eventId);
      res.json(attendees);
    } catch (error) {
      console.error("Error fetching attendees:", error);
      res.status(500).json({ message: "Failed to fetch attendees" });
    }
  });

  app.post("/api/events/:eventId/attendees", async (req, res) => {
    try {
      const attendeeData = insertAttendeeSchema.parse({ ...req.body, eventId: req.params.eventId });
      const attendee = await storage.createAttendee(attendeeData);
      res.status(201).json(attendee);
    } catch (error) {
      console.error("Error creating attendee:", error);
      res.status(400).json({ message: "Failed to register attendee" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
