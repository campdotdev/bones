import {
  LayoutDashboard,
  Store,
  MessagesSquare,
  Inbox,
  CircleUser,
  Settings2,
  Newspaper,
  Table2,
  Type,
  Users,
  Tags,
  PanelsTopLeft,
  ListCollapse,
  Images,
  SlidersHorizontal,
  PanelTop,
  Layers,
  TextCursorInput,
  LayoutGrid,
  Languages,
  Contrast,
  Space,
  SquareDashed,
  Braces,
  Scaling,
  type LucideIcon,
} from "lucide-react";
import * as dashboards from "@/examples/dashboard";
import * as layouts from "@/examples/layouts";
import * as components from "@/examples/components";
import * as edges from "@/examples/edge-cases";
const examples = { ...dashboards, ...layouts, ...components, ...edges };
export const groups = ["Layouts", "Components", "Edge cases"] as const;
export type Level = "Automatic" | "Configured" | "Adapted" | "Unsupported";
export type FileName = "dashboard" | "layouts" | "components" | "edge-cases";
export type Example = {
  id: string;
  name: string;
  group: (typeof groups)[number];
  icon: LucideIcon;
  level: Level;
  reserve?: boolean;
  note: string;
  file: FileName;
  component: keyof typeof examples;
  render: (typeof examples)[keyof typeof examples];
};
function example(
  file: FileName,
  name: string,
  icon: LucideIcon,
  component: Example["component"],
  level: Level,
  note: string,
  options: Pick<Example, "reserve"> = {},
): Example {
  return {
    id: name.toLowerCase().replaceAll(" ", "-"),
    name,
    group: file === "components" ? groups[1] : file === "edge-cases" ? groups[2] : groups[0],
    icon,
    component,
    ...options,
    render: examples[component],
    level,
    note,
    file,
  };
}
export const catalog = [
  example(
    "dashboard",
    "Dashboard",
    LayoutDashboard,
    "Dashboard",
    "Configured",
    "Keep chart and avatar boxes in place while values and sales arrive separately.",
  ),
  example(
    "layouts",
    "Storefront",
    Store,
    "Storefront",
    "Configured",
    "Product images reserve a square. Try a narrow grid and a partially loaded catalog.",
  ),
  example(
    "layouts",
    "Social feed",
    MessagesSquare,
    "Feed",
    "Configured",
    "The caption uses data-bone-lines alone. Try a wide preview to see two bars give way to one line of text.",
  ),
  example(
    "layouts",
    "Inbox",
    Inbox,
    "Inbox",
    "Configured",
    "Search a list where individual senders and messages arrive at different times.",
  ),
  example(
    "layouts",
    "Profile",
    CircleUser,
    "Profile",
    "Configured",
    "The portrait overlaps the cover. Load the profile name before the bio and follower count.",
  ),
  example(
    "layouts",
    "Settings",
    Settings2,
    "Settings",
    "Adapted",
    "Inputs need sized wrappers. The weekly digest checkbox stays available during loading.",
  ),
  example(
    "layouts",
    "Article",
    Newspaper,
    "Article",
    "Configured",
    "The region uses data-bone-reserve. The headline keeps two lines and the paragraphs keep three, or five below 390px.",
    { reserve: true },
  ),
  example(
    "layouts",
    "Data table",
    Table2,
    "Orders",
    "Adapted",
    "Each cell has a text field. Try sorting while amounts and badges are pending.",
  ),
  example(
    "components",
    "Typography",
    Type,
    "Typography",
    "Configured",
    "Only the paragraph uses data-bone-reserve. Its minimum height stays in place when the text arrives.",
  ),
  example(
    "components",
    "Avatars",
    Users,
    "Avatars",
    "Configured",
    "Mark the avatar as a block and mount the image and fallback when data arrives.",
  ),
  example(
    "components",
    "Badges",
    Tags,
    "Badges",
    "Automatic",
    "These shadcn badges are spans. Narrow the preview to see which labels wrap.",
  ),
  example(
    "components",
    "Cards",
    PanelsTopLeft,
    "Cards",
    "Configured",
    "The title uses a text marker. A line count on the description gives the shadcn slot its own bars.",
  ),
  example(
    "components",
    "Accordion and dialog",
    ListCollapse,
    "Disclosures",
    "Configured",
    "Expand a section or open the dialog. The controls work while their content loads.",
  ),
  example(
    "components",
    "Media",
    Images,
    "Media",
    "Configured",
    "Each photo stays busy until its image decodes. A failed request shows the image description.",
  ),
  example(
    "components",
    "Form controls",
    SlidersHorizontal,
    "Controls",
    "Automatic",
    "Try typing and switching formats. The form stays usable while the row count loads.",
  ),
  example(
    "components",
    "Navigation",
    PanelTop,
    "Navigation",
    "Automatic",
    "Switch tabs while the breadcrumb and selected panel are still waiting on data.",
  ),
  example(
    "edge-cases",
    "Nested requests",
    Layers,
    "Nested",
    "Configured",
    "Resolve the inner request independently. Even a loaded parent can have a busy child.",
  ),
  example(
    "edge-cases",
    "Mixed content",
    TextCursorInput,
    "Mixed",
    "Adapted",
    "Split a value from its currency sign. Zero is content. Status and opted-out fields stay clear.",
  ),
  example(
    "edge-cases",
    "Flex and grid",
    LayoutGrid,
    "Wrapping",
    "Configured",
    "The status badge sizes itself around a 75% bar. Narrow the frame to test shrinking text and wrapping labels.",
  ),
  example(
    "edge-cases",
    "Long text and RTL",
    Languages,
    "Languages",
    "Configured",
    "Check German compounds, right-to-left Arabic, and truncated filenames at narrow widths.",
  ),
  example(
    "edge-cases",
    "Mixed themes",
    Contrast,
    "Surfaces",
    "Automatic",
    "The same markup inherits a different text color on each surface. Check contrast across themes.",
  ),
  example(
    "edge-cases",
    "Whitespace",
    Space,
    "EmptyFields",
    "Unsupported",
    "A space or a child prevents :empty from matching. Put the changing value in its own empty span.",
  ),
  example(
    "edge-cases",
    "Unmarked slots",
    SquareDashed,
    "Slots",
    "Unsupported",
    "Bones skips unmarked divs. Compare the original shadcn card with two small markup changes.",
  ),
  example(
    "edge-cases",
    "Pseudo-elements",
    Braces,
    "PseudoElements",
    "Unsupported",
    "Bones and the currency sign both use ::before. A separate field lets both appear.",
  ),
  example(
    "edge-cases",
    "Type and spacing",
    Scaling,
    "Density",
    "Configured",
    "Test border-box sizing, large type, and text that exceeds its reserved height.",
  ),
];
