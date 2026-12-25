import { auth } from "@/auth";
import { proxyAgentRequest } from "@/lib/agentProxy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handle(request, context) {
  // Enforce authentication at the API boundary as well as in middleware.
  // This prevents a future middleware matcher change from exposing the proxy.
  const session = await auth();
  if (!session?.user?.email) {
    return Response.json({ detail: "Authentication required." }, { status: 401 });
  }

  const params = await Promise.resolve(context?.params);
  return proxyAgentRequest(request, params?.path ?? []);
}

export const GET = handle;
export const POST = handle;
export const DELETE = handle;
export const OPTIONS = handle;
