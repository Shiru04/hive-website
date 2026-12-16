import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload } from "payload";
import config from "@payload-config";

export const dynamic = "force-dynamic";

/**
 * Draft preview for the Payload admin ("Preview" button on a post).
 * Only a signed-in CMS user gets draft mode; anyone else is sent to the
 * published page. ?disable=1 turns draft mode off again.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path") || "/";
  const target = path.startsWith("/") && !path.startsWith("//") ? path : "/";
  const draft = await draftMode();

  if (searchParams.get("disable")) {
    draft.disable();
    redirect(target);
  }

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });
  if (user) draft.enable();
  redirect(target);
}
