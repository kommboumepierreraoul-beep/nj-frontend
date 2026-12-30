import { __iconNode as banknote } from "lucide-react/icons/banknote";
import { __iconNode as bell } from "lucide-react/icons/bell";
import { __iconNode as chevronDown } from "lucide-react/icons/chevron-down";
import { __iconNode as chevronRight } from "lucide-react/icons/chevron-right";
import { __iconNode as circleDollarSign } from "lucide-react/icons/circle-dollar-sign";
import { __iconNode as circleHelp } from "lucide-react/icons/circle-help";
import { __iconNode as circleUser } from "lucide-react/icons/circle-user";
import { __iconNode as creditCard } from "lucide-react/icons/credit-card";
import { __iconNode as fileText } from "lucide-react/icons/file-text";
import { __iconNode as folderOpen } from "lucide-react/icons/folder-open";
import { __iconNode as history } from "lucide-react/icons/history";
import { __iconNode as hourglass } from "lucide-react/icons/hourglass";
import { __iconNode as layoutDashboard } from "lucide-react/icons/layout-dashboard";
import { __iconNode as listChecks } from "lucide-react/icons/list-checks";
import { __iconNode as menu } from "lucide-react/icons/menu";
import { __iconNode as moon } from "lucide-react/icons/moon";
import { __iconNode as packageBox } from "lucide-react/icons/package";
import { __iconNode as pencil } from "lucide-react/icons/pencil";
import { __iconNode as plus } from "lucide-react/icons/plus";
import { __iconNode as receipt } from "lucide-react/icons/receipt";
import { __iconNode as receiptText } from "lucide-react/icons/receipt-text";
import { __iconNode as search } from "lucide-react/icons/search";
import { __iconNode as settings } from "lucide-react/icons/settings";
import { __iconNode as shieldCheck } from "lucide-react/icons/shield-check";
import { __iconNode as shoppingCart } from "lucide-react/icons/shopping-cart";
import { __iconNode as trash2 } from "lucide-react/icons/trash-2";
import { __iconNode as trendingUp } from "lucide-react/icons/trending-up";
import { __iconNode as truck } from "lucide-react/icons/truck";
import { __iconNode as users } from "lucide-react/icons/users";
import { __iconNode as x } from "lucide-react/icons/x";

const ICONS: Record<string, [string, Record<string, string>][]> = {
  "banknote": banknote,
  "bell": bell,
  "chevron-down": chevronDown,
  "chevron-right": chevronRight,
  "circle-dollar-sign": circleDollarSign,
  "circle-help": circleHelp,
  "circle-user": circleUser,
  "credit-card": creditCard,
  "file-text": fileText,
  "folder-open": folderOpen,
  "history": history,
  "hourglass": hourglass,
  "layout-dashboard": layoutDashboard,
  "list-checks": listChecks,
  "menu": menu,
  "moon": moon,
  "package": packageBox,
  "pencil": pencil,
  "plus": plus,
  "receipt": receipt,
  "receipt-text": receiptText,
  "search": search,
  "settings": settings,
  "shield-check": shieldCheck,
  "shopping-cart": shoppingCart,
  "trash-2": trash2,
  "trending-up": trendingUp,
  "truck": truck,
  "users": users,
  "x": x,
};

/** Icône lucide en texte : l'écran de la simulation est écrit en HTML. */
export const ic = (name: string, size = 18) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]
    .map(([tag, attributes]) => `<${tag} ${Object.entries(attributes).filter(([k]) => k !== "key").map(([k, v]) => `${k}="${v}"`).join(" ")}/>`)
    .join("")}</svg>`;
