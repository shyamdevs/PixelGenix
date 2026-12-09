import { Briefcase, Camera, Clapperboard, Code2, Film, GraduationCap, Globe, Layers, LayoutGrid, Megaphone, MonitorPlay, Music, Palette, Rocket, Sparkles, TrendingUp, Users, Video } from "lucide-react";

/** Icons an admin can give a Videos-page sidebar menu (or upload their own image instead). Saved on the menu as the key. */
export const VIDEO_ICONS = { Film, Clapperboard, MonitorPlay, Video, Camera, Layers, Sparkles, Globe, Code2, Palette, Megaphone, TrendingUp, Rocket, Briefcase, GraduationCap, Users, Music, LayoutGrid };
export const VIDEO_ICON_KEYS = Object.keys(VIDEO_ICONS);
export const DEFAULT_MENU_ICONS = ["Film", "Clapperboard", "MonitorPlay", "Video", "Layers", "Sparkles"];

/** Icon component of a sidebar menu: the one the admin picked, else a default that rotates with the menu's position. */
export const menuIconOf = (menu, index = 0) => VIDEO_ICONS[menu?.icon] || VIDEO_ICONS[DEFAULT_MENU_ICONS[index % DEFAULT_MENU_ICONS.length]];

/** Round logo at the top of the sidebar: the admin's upload, else the Pixelgenix mark that ships in /public. */
export const DEFAULT_SIDEBAR_LOGO = "/pixelgenix-mark.png";
