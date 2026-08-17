export type DateVote = {
  id: string;
  dateOptionId: string;
  guestId: string;
  guestName: string;
  availability: "yes" | "no" | "maybe";
};

export type DateOption = {
  id: string;
  date: string;
  time: string | null;
  votes: DateVote[];
};

export type Guest = {
  id: string;
  guestId: string;
  name: string;
  rsvpStatus: "invited" | "going" | "maybe" | "declined";
  headcount: number;
  dietaryRestrictions: string | null;
};

export type FoodItem = {
  id: string;
  category: "appetizer" | "main" | "side" | "dessert" | "drink" | "other";
  name: string;
  quantityNote: string | null;
  dietaryTags: string | null;
  claimedByGuestId: string | null;
  claimedByName: string | null;
  status: "unclaimed" | "claimed";
};

export type ThemeVote = {
  id: string;
  themeOptionId: string;
  guestId: string;
};

export type ThemeOption = {
  id: string;
  name: string;
  description: string | null;
  suggestedByGuestId: string;
  suggestedByName: string;
  votes: ThemeVote[];
};

export type GameVote = {
  id: string;
  gameId: string;
  guestId: string;
};

export type Game = {
  id: string;
  name: string;
  description: string | null;
  suggestedByGuestId: string;
  suggestedByName: string;
  scheduledTime: string | null;
  status: "suggested" | "scheduled";
  votes: GameVote[];
};

export type ExpenseSplit = {
  id: string;
  expenseId: string;
  guestId: string;
  guestName: string;
  amountOwedCents: number;
  isSettled: boolean;
};

export type Expense = {
  id: string;
  paidByGuestId: string;
  paidByName: string;
  description: string;
  amountCents: number;
  category: string | null;
  createdAt: string;
  splits: ExpenseSplit[];
};

export type EventData = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  status: "polling" | "finalized" | "completed";
  finalizedDateId: string | null;
  finalizedThemeId: string | null;
  dressCode: string | null;
  dateOptions: DateOption[];
  guests: Guest[];
  foodItems: FoodItem[];
  themeOptions: ThemeOption[];
  games: Game[];
  expenses: Expense[];
};
