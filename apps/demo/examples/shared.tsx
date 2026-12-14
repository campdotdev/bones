import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

export const states = ["Loading", "Partial", "Loaded", "Refreshing", "Empty", "Error"] as const;
export type State = (typeof states)[number];
export type Props = { state: State };

export function fields(state: State) {
  const ready = state === "Loaded" || state === "Refreshing";
  return { ready, partial: ready || state === "Partial" };
}

export const people = [
  { name: "Olivia Martin", id: "maya", email: "olivia@example.com", amount: "$1,999.00" },
  { name: "Jackson Lee", id: "noah", email: "jackson@example.com", amount: "$349.00" },
  { name: "Isabella Nguyen", id: "elia", email: "isabella@example.com", amount: "$129.00" },
  { name: "William Chen", id: "leo", email: "william@example.com", amount: "$499.00" },
];

export type Person = (typeof people)[number];

export function Portrait({ person }: { person?: Person }) {
  return (
    <Avatar data-bone="block">
      {person && (
        <>
          <AvatarImage alt="" src={`/photos/${person.id}.webp`} />
          <AvatarFallback>
            {person.name
              .split(" ")
              .map((word) => word[0])
              .join("")}
          </AvatarFallback>
        </>
      )}
    </Avatar>
  );
}

export function Identity({ person, detail }: { person?: Person; detail?: string }) {
  return (
    <div className="identity">
      <Portrait person={person} />
      <div className="byline">
        <span data-bone-width="12ch">{person?.name}</span>
        <span data-bone-width="17ch">{detail}</span>
      </div>
    </div>
  );
}

export function Photo({ src, alt }: { src?: string; alt: string }) {
  return (
    <div className="photo" data-bone="block">
      {src && <img src={`/photos/${src}.webp`} alt={alt} />}
    </div>
  );
}
