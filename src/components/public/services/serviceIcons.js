import {
  Activity, BarChart3, Briefcase, Camera, Clapperboard, Code2, Globe, Instagram, Laptop, Mail, MapPin, Megaphone,
  MousePointerClick, Palette, Search, ShoppingBag, Smartphone, Sparkles, Target, TrendingUp, Users, Video,
} from "lucide-react";

export const SERVICE_ICONS = {
  Search, Instagram, Megaphone, MapPin, Target, MousePointerClick, Video, Sparkles, Activity, BarChart3, Briefcase,
  Camera, Clapperboard, Code2, Globe, Laptop, Mail, Palette, ShoppingBag, Smartphone, TrendingUp, Users,
};
export const SERVICE_TONES = ["amber", "rose", "violet", "blue", "indigo", "cyan", "red", "emerald"];
export const serviceIcon = name => SERVICE_ICONS[name] || Sparkles;
