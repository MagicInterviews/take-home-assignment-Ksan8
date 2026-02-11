"use server";

import { getRoleForUserId, UserRole } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/server";

async function redirectAfterAuth(
  client: Awaited<ReturnType<typeof createClient>>,
  userId: string
) {
  (await cookies()).set("x-authenticated", "true");
  revalidatePath("/", "layout");

  if (!userId) {
    redirect("/error");
  }

  const role = await getRoleForUserId(client, userId);

  if (role === UserRole.ADMIN) redirect("/admin");
  if (role === UserRole.TEACHER) redirect("/tools");

  redirect("/admin");
}

export async function login(formData: FormData) {
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const client = await createClient();
  const { data: authData, error } = await client.auth.signInWithPassword(data);
  const userId = authData?.user?.id;

  if (error || !userId) {
    redirect("/error");
  }

  await redirectAfterAuth(client, userId);
}

export async function signup(formData: FormData) {
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const client = await createClient();
  const { data: authData, error } = await client.auth.signUp(data);
  const userId = authData?.user?.id;

  if (error || !userId) {
    redirect("/error");
  }

  await redirectAfterAuth(client, userId);
}
