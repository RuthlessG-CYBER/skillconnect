export type User = { id: string; name: string; roles: string[]; avatarUrl?: string; title?: string };
export type AuthResponse = { user: User; token: string };

export type ProfileSummary = {
  id: string;
  userId: string;
  title: string;
  bio: string;
  avatarUrl: string;
  city: string;
  country: string;
  professionalType: string;
  experienceMonths: number;
  hourlyRate: number | null;
  availability: string;
  published: boolean;
  user: { id: string; name: string };
  categories: { categoryId: string; category: { id: string; name: string } }[];
  skills: { skillId: string; proficiency: string; skill: { id: string; name: string } }[];
  tools: { toolId: string; proficiency: string; tool: { id: string; name: string } }[];
  contacts: { id: string; kind: string; value: string; visibility: string }[];
  socials: { id: string; platform: string; url: string; visibility: string }[];
  portfolios: {
    id: string;
    title: string;
    description: string;
    imageUrl: string;
    projectUrl: string;
  }[];
};

export type Metadata = {
  categories: { id: string; name: string }[];
  skills: { id: string; name: string }[];
  tools: { id: string; name: string }[];
};

export type Conversation = {
  id: string;
  updatedAt: string;
  members: { userId: string; user: User; lastReadAt?: string | null }[];
  messages: Message[];
};

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  clientId: string;
  content: string;
  createdAt: string;
};

export type Block = { blockerId: string; blockedId: string; blocked: User };

export type Report = {
  id: string;
  reporterId: string;
  reportedId: string;
  reason: string;
  status: string;
  createdAt: string;
};
