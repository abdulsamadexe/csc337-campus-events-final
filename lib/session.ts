import { getServerSession } from "next-auth";
import { auth } from "./auth";
export async function session() {
  return (await getServerSession(auth)) as {
    user: { role: string };
    accessToken: string;
  } | null;
}
