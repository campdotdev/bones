import { useState } from "react";
import { ArrowUpRightIcon, HeartIcon, StarIcon } from "hairline-icons";
import { Button } from "@/components/ui/button";
import { fields, Photo, type Props } from "./shared";

export function StayDetails({ state, step = 1 }: Props) {
  const { partial, ready } = fields(state);
  const [saved, setSaved] = useState(false);
  const hasPrice = ready || (partial && step >= 2);
  return (
    <article className="example-card stay">
      <Photo
        data-field="Cover photo"
        src={ready ? "mountains" : undefined}
        alt="A cabin on Lago di Braies"
      />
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
            {partial && "Lago di Braies"}
          </h2>
          <div className="rating">
            <StarIcon size={13} variant="solid" />{" "}
            <span data-field="Rating" data-bone-width="4ch">
              {partial && "4.96"}
            </span>
          </div>
        </div>
        <p data-field="Location" className="muted" data-bone-width="23ch">
          {partial && "Private cabin · South Tyrol"}
        </p>
        <div className="mt-3" data-check="Nightly rate">
          <strong>
            <span data-field="Nightly rate" data-bone-width="5ch">
              {hasPrice && "$284"}
            </span>
          </strong>{" "}
          per night
        </div>
      </div>
    </article>
  );
}

export function SalesOverview({ state, step = 1 }: Props) {
  const { partial, ready } = fields(state);
  const hasChange = ready || (partial && step >= 2);
  const trend =
    "M0 90 Q18 63 36 70 T72 60 T108 51 T144 43 T180 32 T216 44 T252 33 T288 20 T324 27 T360 19 T396 15 L420 4";
  return (
    <section className="example-card">
      <div className="between">
        <h3>Net sales</h3>
        <span className="muted">Last 7 days</span>
      </div>
      <div className="between mt-2 mb-5">
        <div className="sales-total">
          <span data-field="Revenue" data-bone-width="7ch">
            {partial && "$24,780"}
          </span>
        </div>
        <span data-field="Change" className="sales-change" data-bone-width="6ch">
          {hasChange && (
            <>
              <ArrowUpRightIcon size={16} />
              18.2%
            </>
          )}
        </span>
      </div>
      <div data-field="Sales chart" className="plot sales-plot" data-bone="block">
        {ready && (
          <svg
            viewBox="0 0 420 110"
            preserveAspectRatio="none"
            role="img"
            aria-label="Net sales rose 18.2% this week"
          >
            <path d="M0 25H420 M0 55H420 M0 85H420" stroke="var(--line)" strokeDasharray="4 4" />
            <path d={trend + " V110 H0Z"} fill="currentColor" opacity=".10" />
            <path
              d={trend}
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

export function ProductShelf({ state, step = 1 }: Props) {
  const { partial, ready } = fields(state);
  const products = [
    ["headphones", "Studio Pro", "$249"],
    ["camera", "Alpha 7R", "$1,899"],
  ];
  return (
    <section className="example-card stack">
      <div className="between">
        <h3>New arrivals</h3>
        <span className="muted">2 items</span>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {products.map(([id, name, price], i) => (
          <div key={id} className="shelf-item">
            <Photo
              data-field="Product photo"
              src={ready || (partial && i === 0 && step >= 2) ? id : undefined}
              alt={name}
            />
            <h3 data-field="Name" data-bone-width="9ch">
              {partial && name}
            </h3>
            <span data-field="Price" className="muted" data-bone-width="5ch">
              {partial && price}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function RestaurantAvailability({ state, step = 1 }: Props) {
  const { partial, ready } = fields(state);
  const [choice, setChoice] = useState("");
  const restaurants = [
    ["Olive & Vine", "Italian", "6:15", "7:00", "8:30"],
    ["Juniper", "French", "5:30", "6:45", "8:00"],
  ];
  return (
    <section className="example-card stack">
      <div className="between">
        <h3>Tables for two</h3>
        <span className="muted">Tonight</span>
      </div>
      {restaurants.map(([name, cuisine, ...times], i) => {
        const available = ready || (partial && step >= 2 && i === 0);
        return (
          <section key={name} data-check={name}>
            <div className="between">
              <h3 data-field="Restaurant" data-bone-width="11ch">
                {partial && name}
              </h3>
              <span data-field="Cuisine" className="muted" data-bone-width="6ch">
                {partial && cuisine}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {times.map((time) => (
                <div data-field="Time slot" key={time} className="time-slot" data-bone="block">
                  {available && (
                    <Button
                      size="sm"
                      variant="outline"
                      aria-pressed={choice === time}
                      aria-label={name + " at " + time + " PM"}
                      onClick={() => setChoice(choice === time ? "" : time)}
                    >
                      {time}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </section>
  );
}
