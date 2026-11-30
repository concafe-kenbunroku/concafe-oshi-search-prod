import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Shop = {
  id: string;
  name: string;
  area: string;
  style: string;
  smoking_policy: string;
  min_budget: number;
  price_system: string | null;
  description: string | null;
  official_url: string | null;
};

export type Cast = {
  id: string;
  shop_id: string;
  name: string;
  area: string;
  style: string;
  smoking_policy: string;
  min_budget: number;
  tags: string[] | null;
  hobbies: string | null;
  talk_themes: string | null;
  profile: string | null;
  x_url: string | null;
  image_url: string | null;
};

export type CastWithShop = Cast & {
  shops: Shop | null;
};

export type ApprovedReview = {
  id: string;
  cast_id: string;
  nickname: string;
  rating: number;
  comment: string;
  created_at: string;
};