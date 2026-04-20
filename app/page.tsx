import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import SmartCardsApp from "./SmartCardsApp";

export default async function Page() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <SmartCardsApp />;
}
