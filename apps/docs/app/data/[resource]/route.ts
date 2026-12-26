import { responses } from "@/examples/data";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(responses).map((name) => ({ resource: name + ".json" }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ resource: string }> },
) {
  const { resource } = await params;
  const name = resource.slice(0, -".json".length) as keyof typeof responses;
  if (!Object.hasOwn(responses, name)) return new Response(null, { status: 404 });
  return Response.json(responses[name]);
}
