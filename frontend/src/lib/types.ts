export type Lang = "uz" | "ru" | "en";

export interface LocationItem {
  id: number;
  region: string;
  district: string;
  neighborhood: string;
  latitude?: number | null;
  longitude?: number | null;
  label: string;
  offers_count?: number;
}

export interface CategoryItem {
  id: number;
  name_uz: string;
  name_ru: string;
  name_en: string;
  icon: string;
  offers_count?: number;
}

export interface SkillItem {
  id: number;
  category: number;
  category_name_uz: string;
  category_name_ru: string;
  category_name_en: string;
  name_uz: string;
  name_ru: string;
  name_en: string;
}

export interface UserSkillItem {
  id: number;
  skill: number;
  skill_detail: SkillItem;
  proficiency: "beginner" | "intermediate" | "expert";
}

export interface ProfileData {
  id: number;
  full_name: string;
  bio: string;
  avatar: string;
  location: number | null;
  location_detail: LocationItem | null;
  preferred_language: Lang;
  is_verified: boolean;
}

export interface UserSummary {
  id: number;
  email?: string;
  phone?: string;
  role: "user" | "verified_user" | "moderator" | "admin";
  full_name: string;
  avatar: string;
  is_verified: boolean;
  location_label: string;
  rating_avg: number;
  reviews_count: number;
}

export interface UserDetail {
  id: number;
  email: string;
  phone: string;
  role: "user" | "verified_user" | "moderator" | "admin";
  is_email_verified: boolean;
  is_active: boolean;
  created_at: string;
  profile: ProfileData | null;
  skills: UserSkillItem[];
  balance_minutes: number;
  balance_credits: number;
  rating_avg: number;
  reviews_count: number;
  completed_exchanges_count: number;
}

export interface PublicUserDetail {
  id: number;
  role: "user" | "verified_user" | "moderator" | "admin";
  profile: ProfileData | null;
  skills: UserSkillItem[];
  rating_avg: number;
  reviews_count: number;
  completed_exchanges_count: number;
}

export interface OfferItem {
  id: number;
  user: number;
  user_detail: UserSummary;
  category: number;
  category_detail: CategoryItem;
  location: number | null;
  location_detail: LocationItem | null;
  title: string;
  description: string;
  duration_minutes: number;
  credits: number;
  service_mode: "online" | "offline" | "both";
  available_times: string;
  status: "active" | "paused" | "closed";
  created_at: string;
}

export interface HelpRequestItem {
  id: number;
  offer: number;
  offer_detail: OfferItem;
  requester: number;
  requester_detail: UserSummary;
  provider: number;
  provider_detail: UserSummary;
  scheduled_at: string;
  status: "pending" | "accepted" | "rejected" | "cancelled" | "completed";
  message: string;
  exchange_id: number | null;
  created_at: string;
}

export interface ExchangeItem {
  id: number;
  request: number;
  offer_id: number;
  offer_title: string;
  scheduled_at: string;
  provider: number;
  provider_detail: UserSummary;
  receiver: number;
  receiver_detail: UserSummary;
  actual_minutes: number;
  actual_credits: number;
  provider_confirmed: boolean;
  receiver_confirmed: boolean;
  status: "in_progress" | "completed" | "disputed" | "cancelled";
  completed_at: string | null;
  created_at: string;
  has_my_review: boolean;
}

export interface TransactionItem {
  id: number;
  from_wallet: number | null;
  to_wallet: number;
  from_user_name: string;
  from_user_email: string | null;
  to_user_name: string;
  to_user_email: string;
  exchange: number | null;
  amount_minutes: number;
  amount_credits: number;
  transaction_type: "exchange" | "starter_bonus" | "gift" | "sponsorship" | "adjustment";
  status: "pending" | "completed" | "failed" | "disputed";
  idempotency_key: string;
  note: string;
  direction: "in" | "out" | "neutral";
  created_at: string;
}

export interface WalletOverview {
  wallet: {
    id: number;
    balance_minutes: number;
    balance_credits: number;
    updated_at: string;
  };
  total_earned_minutes: number;
  total_spent_minutes: number;
  transactions: TransactionItem[];
}

export interface ReviewItem {
  id: number;
  exchange: number;
  offer_title: string;
  reviewer: number;
  reviewer_detail: UserSummary;
  reviewee: number;
  reviewee_detail: UserSummary;
  rating: number;
  comment: string;
  created_at: string;
}

export interface ReportItem {
  id: number;
  reporter: number;
  reporter_detail: UserSummary;
  reported_user: number;
  reported_user_detail: UserSummary;
  offer: number | null;
  offer_title: string | null;
  reason: string;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  created_at: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface PublicStats {
  users_count: number;
  active_offers_count: number;
  completed_exchanges_count: number;
  total_minutes_shared: number;
  total_hours_shared: number;
}

export interface AdminStats {
  users_count: number;
  verified_users_count: number;
  active_offers_count: number;
  total_offers_count: number;
  completed_exchanges_count: number;
  in_progress_exchanges_count: number;
  open_reports_count: number;
  total_minutes_circulated: number;
}
