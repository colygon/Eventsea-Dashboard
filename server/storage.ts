import {
  users,
  events,
  sponsors,
  speakers,
  eventSessions,
  emailCampaigns,
  attendees,
  type User,
  type UpsertUser,
  type Event,
  type InsertEvent,
  type Sponsor,
  type InsertSponsor,
  type Speaker,
  type InsertSpeaker,
  type Session,
  type InsertSession,
  type EmailCampaign,
  type InsertEmailCampaign,
  type Attendee,
  type InsertAttendee,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Event operations
  getEvents(organizerId: string): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event>;
  deleteEvent(id: string): Promise<void>;
  getEventStats(organizerId: string): Promise<{
    activeEvents: number;
    totalAttendees: number;
    totalSponsors: number;
    totalRevenue: string;
  }>;

  // Sponsor operations
  getSponsors(eventId: string): Promise<Sponsor[]>;
  getSponsor(id: string): Promise<Sponsor | undefined>;
  createSponsor(sponsor: InsertSponsor): Promise<Sponsor>;
  updateSponsor(id: string, sponsor: Partial<InsertSponsor>): Promise<Sponsor>;
  deleteSponsor(id: string): Promise<void>;

  // Speaker operations
  getSpeakers(eventId: string): Promise<Speaker[]>;
  getSpeaker(id: string): Promise<Speaker | undefined>;
  createSpeaker(speaker: InsertSpeaker): Promise<Speaker>;
  updateSpeaker(id: string, speaker: Partial<InsertSpeaker>): Promise<Speaker>;
  deleteSpeaker(id: string): Promise<void>;

  // Session operations
  getSessions(eventId: string): Promise<Session[]>;
  getSession(id: string): Promise<Session | undefined>;
  createSession(session: InsertSession): Promise<Session>;
  updateSession(id: string, session: Partial<InsertSession>): Promise<Session>;
  deleteSession(id: string): Promise<void>;

  // Email campaign operations
  getEmailCampaigns(eventId: string): Promise<EmailCampaign[]>;
  getEmailCampaign(id: string): Promise<EmailCampaign | undefined>;
  createEmailCampaign(campaign: InsertEmailCampaign): Promise<EmailCampaign>;
  updateEmailCampaign(id: string, campaign: Partial<InsertEmailCampaign>): Promise<EmailCampaign>;
  deleteEmailCampaign(id: string): Promise<void>;

  // Attendee operations
  getAttendees(eventId: string): Promise<Attendee[]>;
  getAttendee(id: string): Promise<Attendee | undefined>;
  createAttendee(attendee: InsertAttendee): Promise<Attendee>;
  updateAttendee(id: string, attendee: Partial<InsertAttendee>): Promise<Attendee>;
  deleteAttendee(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Event operations
  async getEvents(organizerId: string): Promise<Event[]> {
    return await db.select().from(events)
      .where(eq(events.organizerId, organizerId))
      .orderBy(desc(events.createdAt));
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event> {
    const [updatedEvent] = await db
      .update(events)
      .set({ ...event, updatedAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    return updatedEvent;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  async getEventStats(organizerId: string): Promise<{
    activeEvents: number;
    totalAttendees: number;
    totalSponsors: number;
    totalRevenue: string;
  }> {
    const [eventCount] = await db
      .select({ count: count() })
      .from(events)
      .where(eq(events.organizerId, organizerId));

    const [attendeeCount] = await db
      .select({ count: sql<number>`sum(${events.registeredCount})` })
      .from(events)
      .where(eq(events.organizerId, organizerId));

    const [sponsorCount] = await db
      .select({ count: count() })
      .from(sponsors)
      .innerJoin(events, eq(sponsors.eventId, events.id))
      .where(eq(events.organizerId, organizerId));

    const [revenueSum] = await db
      .select({ sum: sql<string>`sum(${sponsors.amount})` })
      .from(sponsors)
      .innerJoin(events, eq(sponsors.eventId, events.id))
      .where(eq(events.organizerId, organizerId));

    return {
      activeEvents: eventCount.count,
      totalAttendees: attendeeCount.count || 0,
      totalSponsors: sponsorCount.count,
      totalRevenue: revenueSum.sum || "0",
    };
  }

  // Sponsor operations
  async getSponsors(eventId: string): Promise<Sponsor[]> {
    return await db.select().from(sponsors)
      .where(eq(sponsors.eventId, eventId))
      .orderBy(desc(sponsors.createdAt));
  }

  async getSponsor(id: string): Promise<Sponsor | undefined> {
    const [sponsor] = await db.select().from(sponsors).where(eq(sponsors.id, id));
    return sponsor;
  }

  async createSponsor(sponsor: InsertSponsor): Promise<Sponsor> {
    const [newSponsor] = await db.insert(sponsors).values(sponsor).returning();
    return newSponsor;
  }

  async updateSponsor(id: string, sponsor: Partial<InsertSponsor>): Promise<Sponsor> {
    const [updatedSponsor] = await db
      .update(sponsors)
      .set({ ...sponsor, updatedAt: new Date() })
      .where(eq(sponsors.id, id))
      .returning();
    return updatedSponsor;
  }

  async deleteSponsor(id: string): Promise<void> {
    await db.delete(sponsors).where(eq(sponsors.id, id));
  }

  // Speaker operations
  async getSpeakers(eventId: string): Promise<Speaker[]> {
    return await db.select().from(speakers)
      .where(eq(speakers.eventId, eventId))
      .orderBy(desc(speakers.createdAt));
  }

  async getSpeaker(id: string): Promise<Speaker | undefined> {
    const [speaker] = await db.select().from(speakers).where(eq(speakers.id, id));
    return speaker;
  }

  async createSpeaker(speaker: InsertSpeaker): Promise<Speaker> {
    const [newSpeaker] = await db.insert(speakers).values(speaker).returning();
    return newSpeaker;
  }

  async updateSpeaker(id: string, speaker: Partial<InsertSpeaker>): Promise<Speaker> {
    const [updatedSpeaker] = await db
      .update(speakers)
      .set({ ...speaker, updatedAt: new Date() })
      .where(eq(speakers.id, id))
      .returning();
    return updatedSpeaker;
  }

  async deleteSpeaker(id: string): Promise<void> {
    await db.delete(speakers).where(eq(speakers.id, id));
  }

  // Session operations
  async getSessions(eventId: string): Promise<Session[]> {
    return await db.select().from(eventSessions)
      .where(eq(eventSessions.eventId, eventId))
      .orderBy(eventSessions.startTime);
  }

  async getSession(id: string): Promise<Session | undefined> {
    const [session] = await db.select().from(eventSessions).where(eq(eventSessions.id, id));
    return session;
  }

  async createSession(session: InsertSession): Promise<Session> {
    const [newSession] = await db.insert(eventSessions).values(session).returning();
    return newSession;
  }

  async updateSession(id: string, session: Partial<InsertSession>): Promise<Session> {
    const [updatedSession] = await db
      .update(eventSessions)
      .set({ ...session, updatedAt: new Date() })
      .where(eq(eventSessions.id, id))
      .returning();
    return updatedSession;
  }

  async deleteSession(id: string): Promise<void> {
    await db.delete(eventSessions).where(eq(eventSessions.id, id));
  }

  // Email campaign operations
  async getEmailCampaigns(eventId: string): Promise<EmailCampaign[]> {
    return await db.select().from(emailCampaigns)
      .where(eq(emailCampaigns.eventId, eventId))
      .orderBy(desc(emailCampaigns.createdAt));
  }

  async getEmailCampaign(id: string): Promise<EmailCampaign | undefined> {
    const [campaign] = await db.select().from(emailCampaigns).where(eq(emailCampaigns.id, id));
    return campaign;
  }

  async createEmailCampaign(campaign: InsertEmailCampaign): Promise<EmailCampaign> {
    const [newCampaign] = await db.insert(emailCampaigns).values(campaign).returning();
    return newCampaign;
  }

  async updateEmailCampaign(id: string, campaign: Partial<InsertEmailCampaign>): Promise<EmailCampaign> {
    const [updatedCampaign] = await db
      .update(emailCampaigns)
      .set({ ...campaign, updatedAt: new Date() })
      .where(eq(emailCampaigns.id, id))
      .returning();
    return updatedCampaign;
  }

  async deleteEmailCampaign(id: string): Promise<void> {
    await db.delete(emailCampaigns).where(eq(emailCampaigns.id, id));
  }

  // Attendee operations
  async getAttendees(eventId: string): Promise<Attendee[]> {
    return await db.select().from(attendees)
      .where(eq(attendees.eventId, eventId))
      .orderBy(desc(attendees.registeredAt));
  }

  async getAttendee(id: string): Promise<Attendee | undefined> {
    const [attendee] = await db.select().from(attendees).where(eq(attendees.id, id));
    return attendee;
  }

  async createAttendee(attendee: InsertAttendee): Promise<Attendee> {
    const [newAttendee] = await db.insert(attendees).values(attendee).returning();
    return newAttendee;
  }

  async updateAttendee(id: string, attendee: Partial<InsertAttendee>): Promise<Attendee> {
    const [updatedAttendee] = await db
      .update(attendees)
      .set(attendee)
      .where(eq(attendees.id, id))
      .returning();
    return updatedAttendee;
  }

  async deleteAttendee(id: string): Promise<void> {
    await db.delete(attendees).where(eq(attendees.id, id));
  }
}

export const storage = new DatabaseStorage();
