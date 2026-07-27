import { getChatGPTUser } from "./chatgpt-auth";
import CareerApp from "./CareerApp";

export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await getChatGPTUser();
  return <CareerApp initialUser={user ? { email: user.email, displayName: user.displayName } : null} />;
}
