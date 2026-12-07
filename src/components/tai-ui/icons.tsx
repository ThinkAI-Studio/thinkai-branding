import type { LucideIcon, LucideProps } from "lucide-react";
import {
  Activity as LucideActivity,
  AlertTriangle as LucideAlertTriangle,
  ArrowDown as LucideArrowDown,
  ArrowLeft as LucideArrowLeft,
  ArrowRight as LucideArrowRight,
  ArrowUp as LucideArrowUp,
  ArrowUpRight as LucideArrowUpRight,
  BarChart3 as LucideBarChart3,
  Bell as LucideBell,
  Bookmark as LucideBookmark,
  Calendar as LucideCalendar,
  Check as LucideCheck,
  CheckCircle2 as LucideCheckCircle2,
  ChevronDown as LucideChevronDown,
  ChevronLeft as LucideChevronLeft,
  ChevronRight as LucideChevronRight,
  Clock as LucideClock,
  Code2 as LucideCode2,
  Compass as LucideCompass,
  Copy as LucideCopy,
  CornerDownLeft as LucideCornerDownLeft,
  Cpu as LucideCpu,
  CreditCard as LucideCreditCard,
  Crosshair as LucideCrosshair,
  Download as LucideDownload,
  Edit3 as LucideEdit3,
  Eye as LucideEye,
  EyeOff as LucideEyeOff,
  FileText as LucideFileText,
  FileUp as LucideFileUp,
  FolderOpen as LucideFolderOpen,
  Gauge as LucideGauge,
  GitBranch as LucideGitBranch,
  Github as LucideGithub,
  Grid2x2 as LucideGrid2x2,
  HardDrive as LucideHardDrive,
  Home as LucideHome,
  Inbox as LucideInbox,
  KeyRound as LucideKeyRound,
  Layers as LucideLayers,
  LayoutDashboard as LucideLayoutDashboard,
  Linkedin as LucideLinkedin,
  Lock as LucideLock,
  LogOut as LucideLogOut,
  Mail as LucideMail,
  Menu as LucideMenu,
  Monitor as LucideMonitor,
  Moon as LucideMoon,
  Network as LucideNetwork,
  PanelLeftClose as LucidePanelLeftClose,
  PanelLeftOpen as LucidePanelLeftOpen,
  Pause as LucidePause,
  Play as LucidePlay,
  Plug as LucidePlug,
  Plus as LucidePlus,
  Power as LucidePower,
  Radio as LucideRadio,
  RefreshCw as LucideRefreshCw,
  RotateCcw as LucideRotateCcw,
  Search as LucideSearch,
  Send as LucideSend,
  Settings2 as LucideSettings2,
  ShieldAlert as LucideShieldAlert,
  ShieldCheck as LucideShieldCheck,
  Smartphone as LucideSmartphone,
  Sun as LucideSun,
  Terminal as LucideTerminal,
  Trash2 as LucideTrash2,
  Twitter as LucideTwitter,
  User as LucideUser,
  Users as LucideUsers,
  Volume2 as LucideVolume2,
  VolumeX as LucideVolumeX,
  Waves as LucideWaves,
  X as LucideX,
} from "lucide-react";

const STUDIO_STROKE_WIDTH = 1.75;

function withStudioStroke(IconComponent: LucideIcon, name: string): LucideIcon {
  function StudioIcon({ strokeWidth = STUDIO_STROKE_WIDTH, ...props }: LucideProps) {
    return (
      <IconComponent
        strokeWidth={strokeWidth}
        aria-hidden={props["aria-label"] ? undefined : true}
        {...props}
      />
    );
  }
  StudioIcon.displayName = name;
  return StudioIcon as unknown as LucideIcon;
}

export type { LucideIcon, LucideProps };

export const Activity = withStudioStroke(LucideActivity, "Activity");
export const AlertTriangle = withStudioStroke(LucideAlertTriangle, "AlertTriangle");
export const ArrowDown = withStudioStroke(LucideArrowDown, "ArrowDown");
export const ArrowLeft = withStudioStroke(LucideArrowLeft, "ArrowLeft");
export const ArrowRight = withStudioStroke(LucideArrowRight, "ArrowRight");
export const ArrowUp = withStudioStroke(LucideArrowUp, "ArrowUp");
export const ArrowUpRight = withStudioStroke(LucideArrowUpRight, "ArrowUpRight");
export const BarChart3 = withStudioStroke(LucideBarChart3, "BarChart3");
export const Bell = withStudioStroke(LucideBell, "Bell");
export const Bookmark = withStudioStroke(LucideBookmark, "Bookmark");
export const Calendar = withStudioStroke(LucideCalendar, "Calendar");
export const Check = withStudioStroke(LucideCheck, "Check");
export const CheckCircle2 = withStudioStroke(LucideCheckCircle2, "CheckCircle2");
export const ChevronDown = withStudioStroke(LucideChevronDown, "ChevronDown");
export const ChevronLeft = withStudioStroke(LucideChevronLeft, "ChevronLeft");
export const ChevronRight = withStudioStroke(LucideChevronRight, "ChevronRight");
export const Clock = withStudioStroke(LucideClock, "Clock");
export const Code2 = withStudioStroke(LucideCode2, "Code2");
export const Compass = withStudioStroke(LucideCompass, "Compass");
export const Copy = withStudioStroke(LucideCopy, "Copy");
export const CornerDownLeft = withStudioStroke(LucideCornerDownLeft, "CornerDownLeft");
export const Cpu = withStudioStroke(LucideCpu, "Cpu");
export const CreditCard = withStudioStroke(LucideCreditCard, "CreditCard");
export const Crosshair = withStudioStroke(LucideCrosshair, "Crosshair");
export const Download = withStudioStroke(LucideDownload, "Download");
export const Edit3 = withStudioStroke(LucideEdit3, "Edit3");
export const Eye = withStudioStroke(LucideEye, "Eye");
export const EyeOff = withStudioStroke(LucideEyeOff, "EyeOff");
export const FileText = withStudioStroke(LucideFileText, "FileText");
export const FileUp = withStudioStroke(LucideFileUp, "FileUp");
export const FolderOpen = withStudioStroke(LucideFolderOpen, "FolderOpen");
export const Gauge = withStudioStroke(LucideGauge, "Gauge");
export const GitBranch = withStudioStroke(LucideGitBranch, "GitBranch");
export const Github = withStudioStroke(LucideGithub, "Github");
export const Grid2x2 = withStudioStroke(LucideGrid2x2, "Grid2x2");
export const HardDrive = withStudioStroke(LucideHardDrive, "HardDrive");
export const Home = withStudioStroke(LucideHome, "Home");
export const Inbox = withStudioStroke(LucideInbox, "Inbox");
export const KeyRound = withStudioStroke(LucideKeyRound, "KeyRound");
export const Layers = withStudioStroke(LucideLayers, "Layers");
export const LayoutDashboard = withStudioStroke(LucideLayoutDashboard, "LayoutDashboard");
export const Linkedin = withStudioStroke(LucideLinkedin, "Linkedin");
export const Lock = withStudioStroke(LucideLock, "Lock");
export const LogOut = withStudioStroke(LucideLogOut, "LogOut");
export const Mail = withStudioStroke(LucideMail, "Mail");
export const Menu = withStudioStroke(LucideMenu, "Menu");
export const Monitor = withStudioStroke(LucideMonitor, "Monitor");
export const Moon = withStudioStroke(LucideMoon, "Moon");
export const Network = withStudioStroke(LucideNetwork, "Network");
export const PanelLeftClose = withStudioStroke(LucidePanelLeftClose, "PanelLeftClose");
export const PanelLeftOpen = withStudioStroke(LucidePanelLeftOpen, "PanelLeftOpen");
export const Pause = withStudioStroke(LucidePause, "Pause");
export const Play = withStudioStroke(LucidePlay, "Play");
export const Plug = withStudioStroke(LucidePlug, "Plug");
export const Plus = withStudioStroke(LucidePlus, "Plus");
export const Power = withStudioStroke(LucidePower, "Power");
export const Radio = withStudioStroke(LucideRadio, "Radio");
export const RefreshCw = withStudioStroke(LucideRefreshCw, "RefreshCw");
export const RotateCcw = withStudioStroke(LucideRotateCcw, "RotateCcw");
export const Search = withStudioStroke(LucideSearch, "Search");
export const Send = withStudioStroke(LucideSend, "Send");
export const Settings2 = withStudioStroke(LucideSettings2, "Settings2");
export const ShieldAlert = withStudioStroke(LucideShieldAlert, "ShieldAlert");
export const ShieldCheck = withStudioStroke(LucideShieldCheck, "ShieldCheck");
export const Smartphone = withStudioStroke(LucideSmartphone, "Smartphone");
export const Sun = withStudioStroke(LucideSun, "Sun");
export const Terminal = withStudioStroke(LucideTerminal, "Terminal");
export const Trash2 = withStudioStroke(LucideTrash2, "Trash2");
export const Twitter = withStudioStroke(LucideTwitter, "Twitter");
export const User = withStudioStroke(LucideUser, "User");
export const Users = withStudioStroke(LucideUsers, "Users");
export const Volume2 = withStudioStroke(LucideVolume2, "Volume2");
export const VolumeX = withStudioStroke(LucideVolumeX, "VolumeX");
export const Waves = withStudioStroke(LucideWaves, "Waves");
export const X = withStudioStroke(LucideX, "X");
