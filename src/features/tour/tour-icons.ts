import {
  Books,
  BookmarkSimple,
  CalendarBlank,
  ChartBar,
  ChartLineUp,
  CheckCircle,
  ClipboardText,
  Flame,
  FolderSimple,
  GearSix,
  Heart,
  Key,
  Keyboard,
  LinkSimple,
  MagnifyingGlass,
  Notebook,
  PencilSimpleLine,
  PlusCircle,
  ShieldCheck,
  SquaresFour,
  Swap,
  Target,
  Trophy,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import type { TourId } from "./tour-state";

/** One icon per step, in the order of the steps in the dictionary (a test keeps the counts equal). */
export const TOUR_ICONS: Record<TourId, readonly Icon[]> = {
  ecosystem: [ShieldCheck],
  notes: [Notebook, PencilSimpleLine, Keyboard, FolderSimple, MagnifyingGlass],
  streak: [Flame, Target, CheckCircle, CalendarBlank],
  statistics: [ChartBar, ChartLineUp, CalendarBlank],
  post: [UsersThree, PencilSimpleLine, Heart, BookmarkSimple],
  circle: [UsersThree, PlusCircle, Key, GearSix],
  leaderboard: [Trophy, LinkSimple, Swap, CalendarBlank],
  projects: [Books, SquaresFour, MagnifyingGlass, ClipboardText],
};
