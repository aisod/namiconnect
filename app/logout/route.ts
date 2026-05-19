import { logoutAction } from "@/app/actions";

export async function POST() {
  await logoutAction();
}
