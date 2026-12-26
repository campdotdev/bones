import { useState } from "react";
import { ArrowUpRightIcon, HeartIcon, StarIcon } from "hairline-icons";
import { Button } from "@/components/ui/button";
import { Photo } from "./shared";

export function StayDetails({
  stay,
  quote,
}: {
  stay?: { name: string; location: string; rating: number; cover?: string };
  quote?: { nightlyRate: string };
}) {
  const [saved, setSaved] = useState(false);
  return (
    <article className="example-card stay">
      <Photo data-field="Cover photo" src={stay?.cover} alt="A cabin on Lago di Braies" />
      <button
        className="save-stay"
        aria-pressed={saved}
        aria-label="Save stay"
        onClick={() => setSaved(!saved)}
      >
        <HeartIcon size={16} variant={saved ? "solid" : "outline"} />
      </button>
      <div className="stay-info">
        <div className="between">
          <h2 data-field="Name" data-bone-width="12ch">
            {stay?.name}
          </h2>
          <div className="rating">
            <StarIcon size={13} variant="solid" />{" "}
            <span data-field="Rating" data-bone-width="4ch">
              {stay?.rating}
            </span>
          </div>
        </div>
        <p data-field="Location" className="muted" data-bone-width="23ch">
          {stay?.location}
        </p>
        <div className="mt-3" data-check="Nightly rate">
          <strong>
            <span data-field="Nightly rate" data-bone-width="5ch">
              {quote?.nightlyRate}
            </span>
          </strong>{" "}
          per night
        </div>
      </div>
    </article>
  );
}

export function SalesOverview({
  weeklySales,
  growth,
  trend,
}: {
  weeklySales?: { total: string };
  growth?: { change: string };
  trend?: { path: string };
}) {
  return (
    <section className="example-card">
      <div className="between">
        <h3>Net sales</h3>
        <span className="muted">Last 7 days</span>
      </div>
      <div className="between mt-2 mb-5">
        <div className="sales-total">
          <span data-field="Revenue" data-bone-width="7ch">
            {weeklySales?.total}
          </span>
        </div>
        <span data-field="Change" className="sales-change" data-bone-width="6ch">
          {growth && (
            <>
              <ArrowUpRightIcon size={16} />
              {growth.change}
            </>
          )}
        </span>
      </div>
      <div data-field="Sales chart" className="plot sales-plot" data-bone="block">
        {trend && (
          <svg
            viewBox="0 0 420 110"
            preserveAspectRatio="none"
            role="img"
            aria-label={
              growth
                ? `Net sales rose ${growth.change} this week`
                : "Net sales over the last seven days"
            }
          >
            <path d="M0 25H420 M0 55H420 M0 85H420" stroke="var(--line)" strokeDasharray="4 4" />
            <path d={trend.path + " V110 H0Z"} fill="currentColor" opacity=".10" />
            <path
              d={trend.path}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
      </div>
      <div className="ticks" data-check="Weekdays">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
    </section>
  );
}

export function ProductShelf({
  arrivals,
}: {
  arrivals?: { id: string; name: string; price: string; photo?: string }[];
}) {
  const rows = arrivals ?? [undefined, undefined];
  return (
    <section className="example-card stack">
      <div className="between">
        <h3>New arrivals</h3>
        <span className="muted">{rows.length} items</span>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {rows.map((product, i) => (
          <div key={product?.id ?? i} className="shelf-item">
            <Photo data-field="Product photo" src={product?.photo} alt={product?.name ?? ""} />
            <h3 data-field="Name" data-bone-width="9ch">
              {product?.name}
            </h3>
            <span data-field="Price" className="muted" data-bone-width="5ch">
              {product?.price}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function RestaurantAvailability({
  restaurants,
  availability,
}: {
  restaurants?: { id: string; name: string; cuisine: string }[];
  availability?: Record<string, string[]>;
}) {
  const [choice, setChoice] = useState("");
  const rows = restaurants ?? [undefined, undefined];
  return (
    <section className="example-card stack">
      <div className="between">
        <h3>Tables for two</h3>
        <span className="muted">Tonight</span>
      </div>
      {rows.map((restaurant, i) => {
        const times = restaurant && availability?.[restaurant.id];
        return (
          <section key={restaurant?.id ?? i} data-check={"Restaurant " + i}>
            <div className="between">
              <h3 data-field="Restaurant" data-bone-width="11ch">
                {restaurant?.name}
              </h3>
              <span data-field="Cuisine" className="muted" data-bone-width="6ch">
                {restaurant?.cuisine}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(times ?? [undefined, undefined, undefined]).map((time, index) => {
                const slot = restaurant?.id + "-" + time;
                return (
                  <div
                    data-field="Time slot"
                    key={time ?? index}
                    className="time-slot"
                    data-bone="block"
                  >
                    {time && restaurant && (
                      <Button
                        size="sm"
                        variant="outline"
                        aria-pressed={choice === slot}
                        aria-label={restaurant.name + " at " + time + " PM"}
                        onClick={() => setChoice(choice === slot ? "" : slot)}
                      >
                        {time}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </section>
  );
}
