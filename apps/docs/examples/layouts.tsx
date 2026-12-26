import { useState } from "react";
import {
  ArrowUpDownIcon,
  BookmarkIcon,
  CheckIcon,
  HeartIcon,
  ShoppingBagIcon,
} from "hairline-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Identity, Photo, Portrait, type Person } from "./shared";

type Product = { id: string; title: string; price: string };

export function Storefront({ featured, products }: { featured?: Product[]; products?: Product[] }) {
  const [cart, setCart] = useState<string[]>([]);
  const rows = [
    ...(featured ?? [undefined, undefined]),
    ...(products ?? [undefined, undefined, undefined]),
  ];
  return (
    <div className="stack">
      <div className="between">
        <h2>New arrivals</h2>
        <Badge variant="secondary">
          <ShoppingBagIcon size={16} /> Bag ({cart.length})
        </Badge>
      </div>
      <div className="products">
        {rows.map((product, i) => {
          const id = product?.id;
          return (
            <Card key={id ?? i} className="product" data-check={`Product ${i + 1}`}>
              <Photo data-field="Product photo" src={id} alt={product?.title ?? ""} />
              <h3 data-field="Product name" data-bone-width="13ch">
                {product?.title}
              </h3>
              <span data-field="Price" data-bone-width="4ch">
                {product?.price}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={!id}
                onClick={() =>
                  id &&
                  setCart(cart.includes(id) ? cart.filter((item) => item !== id) : [...cart, id])
                }
              >
                {id && cart.includes(id) ? "Remove" : "Add to bag"}
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function Feed({
  post,
}: {
  post?: { author: Person; date: string; caption: string; photo?: string };
}) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <Card className="example-card stack">
      <Identity data-field="Author" person={post?.author} detail={post?.date} />
      <p data-field="Caption" data-bone-lines="2">
        {post?.caption}
      </p>
      <Photo data-field="Photo" src={post?.photo} alt="A boat on an alpine lake" />
      <div className="between" data-check="Post actions">
        <Button variant="ghost" size="sm" aria-pressed={liked} onClick={() => setLiked(!liked)}>
          <HeartIcon size={16} variant={liked ? "solid" : "outline"} />
          {liked ? "Liked" : "Like"}
        </Button>
        <Button variant="ghost" size="sm" aria-pressed={saved} onClick={() => setSaved(!saved)}>
          <BookmarkIcon size={16} variant={saved ? "solid" : "outline"} />
          {saved ? "Saved" : "Save"}
        </Button>
      </div>
    </Card>
  );
}

type Message = { id: number; sender: Person; subject: string; body: string };

export function Inbox({ unread, earlier }: { unread?: Message[]; earlier?: Message[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<number>();
  const rows = [...(unread ?? [undefined, undefined]), ...(earlier ?? [undefined, undefined])];
  const matches = rows.filter(
    (message) =>
      !message ||
      (message.sender.name + " " + message.subject).toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <Card className="example-card stack">
      <h2>Inbox</h2>
      <Input
        aria-label="Search mail"
        type="search"
        placeholder="Search mail"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {matches.map((message, i) => (
        <div key={message?.id ?? "row-" + i} data-check={`Message ${i + 1}`}>
          <div className="between">
            <Identity
              data-field="Sender and subject"
              person={message?.sender}
              detail={message?.subject}
            />
            <Button
              variant="outline"
              size="sm"
              disabled={!message}
              aria-expanded={!!message && open === message.id}
              onClick={() => setOpen(open === message?.id ? undefined : message?.id)}
            >
              {message && open === message.id ? "Close" : "Read"}
            </Button>
          </div>
          {message && open === message.id && <p className="mt-3">{message.body}</p>}
        </div>
      ))}
      {matches.length === 0 && <p>No matching messages.</p>}
    </Card>
  );
}

export function Profile({
  user,
  profile,
}: {
  user?: Person & { handle: string };
  profile?: { cover: string; bio: string; posts: number; followers: number };
}) {
  const [follow, setFollow] = useState(false);
  return (
    <Card className="example-card stack profile">
      <Photo data-field="Cover photo" src={profile?.cover} alt="Cabin by the water" />
      <div className="between">
        <Portrait data-field="Avatar" person={user} />
        <Button size="sm" disabled={!user} onClick={() => setFollow(!follow)}>
          {follow ? "Following" : "Follow"}
        </Button>
      </div>
      <div>
        <h2 data-field="Name">{user?.name}</h2>
        <span data-field="Handle" className="muted">
          {user?.handle}
        </span>
      </div>
      <p data-field="Biography" data-bone-lines="2" data-bone-reserve>
        {profile?.bio}
      </p>
      <div className="row" data-check="Profile stats">
        <strong>
          <span data-field="Posts" data-bone-width="3ch">
            {profile?.posts}
          </span>{" "}
          posts
        </strong>
        <strong>
          <span data-field="Followers" data-bone-width="3ch">
            {profile && profile.followers + (follow ? 1 : 0)}
          </span>{" "}
          followers
        </strong>
      </div>
    </Card>
  );
}

export function Settings({
  account,
  settings,
}: {
  account?: Person & { workspace: string };
  settings?: { name: string; email: string };
}) {
  const [saved, setSaved] = useState(false);
  return (
    <Card className="example-card stack">
      <h2>Account settings</h2>
      <Identity data-field="Account" person={account} detail={account?.workspace} />
      <form
        className="stack"
        onChange={() => setSaved(false)}
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
        }}
      >
        {["Display name", "Email address"].map((label, i) => (
          <label className="stack gap-2" key={label}>
            {label}
            <div data-field="Input" className="input-frame" data-bone="block">
              {settings && (
                <Input
                  type={i ? "email" : "text"}
                  required
                  defaultValue={i ? settings.email : settings.name}
                />
              )}
            </div>
          </label>
        ))}
        <label className="row">
          <input type="checkbox" defaultChecked />
          Weekly digest
        </label>
        <Button disabled={!settings} data-check="Submit">
          {saved ? (
            <>
              <CheckIcon size={16} />
              Saved locally
            </>
          ) : (
            "Save changes"
          )}
        </Button>
      </form>
    </Card>
  );
}

export function Article({
  headline,
  article,
}: {
  headline?: { title: string; author: Person; date: string };
  article?: { cover: string; intro: string; paragraph: string };
}) {
  return (
    <article className="example-card story stack">
      <div className="muted">Field notes · No. 18</div>
      <h2 data-field="Headline" data-bone-lines="2" data-check="Headline">
        {headline?.title}
      </h2>
      <Identity data-field="Author" person={headline?.author} detail={headline?.date} />
      <Photo
        data-field="Cover"
        src={article?.cover}
        alt="A timber cabin among pines on the lakeshore"
      />
      <p data-field="Introduction" data-bone-lines="3">
        {article?.intro}
      </p>
      <p data-field="Paragraph" data-bone-lines="3" data-check="Second paragraph">
        {article?.paragraph}
      </p>
    </article>
  );
}

export function Orders({
  orders,
  payments,
}: {
  orders?: { id: number; customer: string }[];
  payments?: Record<number, { status: string; amount: string }>;
}) {
  const [reverse, setReverse] = useState(false);
  const rows = orders ? [...orders] : Array.from<undefined>({ length: 4 });
  if (reverse) rows.reverse();
  return (
    <Card className="example-card stack">
      <h2>Transactions</h2>
      <Table className="orders">
        <TableHeader>
          <TableRow>
            <TableHead aria-sort={reverse ? "descending" : "ascending"}>
              <button className="row" onClick={() => setReverse(!reverse)}>
                Order <ArrowUpDownIcon size={16} />
              </button>
            </TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((order, i) => (
            <TableRow key={order?.id ?? i} data-check={`Order ${i + 1}`}>
              <TableCell>
                <span data-field="Order number" data-bone-width="6ch">
                  {order && "#" + order.id}
                </span>
              </TableCell>
              <TableCell>
                <span data-field="Customer" data-bone-width="12ch">
                  {order?.customer}
                </span>
              </TableCell>
              <TableCell>
                <Badge data-field="Status" variant="secondary" data-bone-width="4ch">
                  {order && payments?.[order.id]?.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <span data-field="Amount" data-bone-width="6ch">
                  {order && payments?.[order.id]?.amount}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
