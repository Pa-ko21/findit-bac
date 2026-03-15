// ─────────────────────────────────────────────
// types/index.ts  — All FindIt data types
// ─────────────────────────────────────────────

export type ItemStatus = 'open' | 'claimed' | 'returned'

export type ItemCategory =
  | 'Electronics'
  | 'Clothing'
  | 'Documents'
  | 'Accessories'
  | 'Keys'
  | 'Bag / Backpack'
  | 'Other'

export type CampusLocation =
  | 'Library'
  | 'Cafeteria'
  | 'Main Building - Block A'
  | 'Main Building - Block B'
  | 'Parking Lot'
  | 'Sports Grounds'
  | 'Computer Lab'
  | 'Lecture Hall 1'
  | 'Lecture Hall 2'
  | 'Common Room'
  | 'Other'

// Matches the `items` table in Supabase
export interface Item {
  id: string                  // uuid
  created_at: string          // timestamp
  name: string
  category: ItemCategory
  location: CampusLocation
  description: string | null
  photo_url: string | null    // Supabase Storage URL
  status: ItemStatus
  verify_question: string     // Hidden until claim attempt
  poster_id: string           // FK → profiles.id
  poster?: Profile            // Joined from profiles
}

// Matches the `profiles` table in Supabase
export interface Profile {
  id: string                  // matches auth.users.id
  full_name: string
  email: string
  institution: string         // e.g. "BAC"
  avatar_url: string | null
  created_at: string
}

// Matches the `claims` table in Supabase
export interface Claim {
  id: string
  created_at: string
  item_id: string
  claimant_id: string         // FK → profiles.id
  answer: string              // Their answer to verify_question
  status: 'pending' | 'approved' | 'rejected'
  item?: Item
  claimant?: Profile
}

// Matches the `messages` table in Supabase
export interface Message {
  id: string
  created_at: string
  item_id: string
  sender_id: string
  content: string
  sender?: Profile
}

// Matches the `conversations` view in Supabase
export interface Conversation {
  item_id: string
  item_name: string
  other_user_id: string
  other_user_name: string
  last_message: string
  last_message_at: string
}
