// Data shapes returned by the API (must match the Mongoose models on the server).

export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface TemplateStyles {
  primaryColor: string;
  fontHeading: string;
  background: string;
}

export interface Template {
  _id: string;
  name: string;
  description: string;
  layout: "classic" | "modern";
  previewImage: string | null;
  styles: TemplateStyles;
}

export interface Invitation {
  _id: string;
  userId: string;
  // The API sends the full template object here (Mongoose "populate")
  templateId: Template;
  styleOverrides: { primaryColor?: string };
  coupleNames: string;
  date: string;
  venue: string;
  message: string;
  slug: string;
  createdAt: string;
}

export type MealChoice = "Chicken" | "Beef" | "Fish" | "Vegetarian";
export const MEAL_CHOICES: MealChoice[] = ["Chicken", "Beef", "Fish", "Vegetarian"];

export interface RsvpResponse {
  _id: string;
  invitationId: string;
  guestName: string;
  attending: boolean;
  guestCount: number;
  mealChoice: MealChoice | null;
  message: string;
  createdAt: string;
}

// The fields an invitation design needs to render (used by the live preview too)
export interface InvitationContent {
  coupleNames: string;
  date: string;
  venue: string;
  message: string;
}
