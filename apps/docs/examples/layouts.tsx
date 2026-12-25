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
import { fields, Identity, people, Photo, Portrait, type Props } from "./shared";

const products = [
  ["headphones", "Studio headphones", "$249"],
  ["watch", "Classic watch", "$180"],
  ["camera", "Digital camera", "$849"],
  ["speaker", "Portable speaker", "$135"],
  ["music-player", "Music player", "$149"],
];

export function Storefront({ state }: Props) {
  const { ready, partial } = fields(state);
  const [cart, setCart] = useState<string[]>([]);
  return (
    <div className="stack">
      <div className="between">
        <h2>New arrivals</h2>
        <Badge variant="secondary">
          <ShoppingBagIcon size={16} /> Bag ({cart.length})
        </Badge>
      </div>
      <div className="products">
        {products.map(([id, title, price], i) => {
          const available = ready || (partial && i < 2);
          return (
            <Card key={id} className="product" data-check={`Product ${i + 1}`}>
              <Photo data-field="Product photo" src={available ? id : undefined} alt={title} />
              <h3 data-field="Product name" data-bone-width="13ch">
                {available && title}
              </h3>
              <span data-field="Price" data-bone-width="4ch">
                {available && price}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={!available}
                onClick={() =>
                  setCart(cart.includes(id) ? cart.filter((item) => item !== id) : [...cart, id])
                }
              >
                {cart.includes(id) ? "Remove" : "Add to bag"}
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function Feed({ state }: Props) {
  const { partial, ready } = fields(state);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <Card className="example-card stack">
      <Identity
        data-field="Author"
        person={partial ? people[0] : undefined}
        detail={partial ? "Yesterday at 4:38 PM" : undefined}
      />
      <p data-field="Caption" data-bone-lines="2">
        {partial &&
          "Out of office for a few days. A quiet morning on the lake before the next leg of the trip."}
      </p>
      <Photo data-field="Photo" src={ready ? "lake" : undefined} alt="A boat on an alpine lake" />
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

const subjects = ["New project brief", "Flight itinerary", "Design review", "A few notes"];
export function Inbox({ state }: Props) {
  const { partial, ready } = fields(state);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<number>();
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
      {people.map((person, i) => {
        const visible = ready || (partial && i < 2);
        if (visible && !(person.name + subjects[i]).toLowerCase().includes(query.toLowerCase()))
          return null;
        return (
          <div key={person.id} data-check={`Message ${i + 1}`}>
            <div className="between">
              <Identity
                data-field="Sender and subject"
                person={visible ? person : undefined}
                detail={visible ? subjects[i] : undefined}
              />
              <Button
                variant="outline"
                size="sm"
                disabled={!visible}
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? undefined : i)}
              >
                {open === i ? "Close" : "Read"}
              </Button>
            </div>
            {visible && open === i && (
              <p className="mt-3">
                {
                  [
                    "The team is ready to start on Monday. Will you join us?",
                    "We land at noon and leave for the lake at two.",
                    "Can we make the table headings easier to read?",
                    "Thanks for sending your sketches over. I like the second one.",
                  ][i]
                }
              </p>
            )}
          </div>
        );
      })}
      {ready &&
        !people.some((p, i) =>
          (p.name + subjects[i]).toLowerCase().includes(query.toLowerCase()),
        ) && <p>No matching messages.</p>}
    </Card>
  );
}

export function Profile({ state }: Props) {
  const { partial, ready } = fields(state);
  const [follow, setFollow] = useState(false);
  return (
    <Card className="example-card stack profile">
      <Photo
        data-field="Cover photo"
        src={ready ? "mountains" : undefined}
        alt="Cabin by the water"
      />
      <div className="between">
        <Portrait data-field="Avatar" person={partial ? people[0] : undefined} />
        <Button size="sm" disabled={!partial} onClick={() => setFollow(!follow)}>
          {follow ? "Following" : "Follow"}
        </Button>
      </div>
      <div>
        <h2 data-field="Name">{partial && people[0].name}</h2>
        <span data-field="Handle" className="muted">
          {partial && "@olivia"}
        </span>
      </div>
      <p data-field="Biography" data-bone-lines="2" data-bone-reserve>
        {ready &&
          "Designer and photographer based in Lisbon. Keeping a field journal of quiet places."}
      </p>
      <div className="row" data-check="Profile stats">
        <strong>
          <span data-field="Posts" data-bone-width="3ch">
            {ready && "148"}
          </span>{" "}
          posts
        </strong>
        <strong>
          <span data-field="Followers" data-bone-width="3ch">
            {ready && (follow ? "925" : "924")}
          </span>{" "}
          followers
        </strong>
      </div>
    </Card>
  );
}

export function Settings({ state }: Props) {
  const { partial, ready } = fields(state);
  const [saved, setSaved] = useState(false);
  return (
    <Card className="example-card stack">
      <h2>Account settings</h2>
      <Identity
        data-field="Account"
        person={partial ? people[1] : undefined}
        detail={partial ? "Personal workspace" : undefined}
      />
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
              {ready && (
                <Input
                  type={i ? "email" : "text"}
                  required
                  defaultValue={i ? people[1].email : people[1].name}
                />
              )}
            </div>
          </label>
        ))}
        <label className="row">
          <input type="checkbox" defaultChecked />
          Weekly digest
        </label>
        <Button disabled={!ready} data-check="Submit">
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

export function Article({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <article className="example-card story stack">
      <div className="muted">Field notes · No. 18</div>
      <h2 data-field="Headline" data-bone-lines="2" data-check="Headline">
        {partial && "A slower route through the Alps"}
      </h2>
      <Identity
        data-field="Author"
        person={partial ? people[2] : undefined}
        detail={partial ? "May 19 · 4 min read" : undefined}
      />
      <Photo
        data-field="Cover"
        src={ready ? "mountains" : undefined}
        alt="A timber cabin among pines on the lakeshore"
      />
      <p data-field="Introduction" data-bone-lines="3">
        {ready &&
          "There’s a small wooden cabin where the trail meets the lake. We arrived just before sunrise, when the only sound was a pair of boots on the gravel."}
      </p>
      <p data-field="Paragraph" data-bone-lines="3" data-check="Second paragraph">
        {ready &&
          "The longer route takes another hour. It follows the water around the bend, past a stand of pine trees and up to the ridge."}
      </p>
    </article>
  );
}

export function Orders({ state }: Props) {
  const { partial, ready } = fields(state);
  const [reverse, setReverse] = useState(false);
  const rows = reverse ? [...people].reverse() : people;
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
          {rows.map((person, i) => (
            <TableRow key={person.id} data-check={`Order ${i + 1}`}>
              <TableCell>
                <span data-field="Order number" data-bone-width="6ch">
                  {partial && "#" + (1024 + people.indexOf(person))}
                </span>
              </TableCell>
              <TableCell>
                <span data-field="Customer" data-bone-width="12ch">
                  {partial && person.name}
                </span>
              </TableCell>
              <TableCell>
                <Badge data-field="Status" variant="secondary" data-bone-width="4ch">
                  {ready && (person.id === "leo" ? "Pending" : "Paid")}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <span data-field="Amount" data-bone-width="6ch">
                  {ready && person.amount}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
