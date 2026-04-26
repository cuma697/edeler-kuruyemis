export async function POST() {
  const response = Response.json({
    success: true,
    message: "Çıkış yapıldı.",
  });

  response.headers.set(
    "Set-Cookie",
    "edeler_admin_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
  );

  return response;
}