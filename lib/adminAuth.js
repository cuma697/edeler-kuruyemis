import { cookies } from "next/headers";

export async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("edeler_admin_token")?.value;

  return token && token === process.env.ADMIN_SESSION_SECRET;
}

export async function requireAdmin() {
  const ok = await isAdmin();

  if (!ok) {
    return Response.json(
      { message: "Yetkisiz admin işlemi." },
      { status: 401 }
    );
  }

  return null;
}