export async function POST(req) {

  try {

    const { username, password } = await req.json();

    if (
      username !== process.env.ADMIN_USERNAME ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return Response.json(
        {
          message:"Kullanıcı adı veya şifre hatalı."
        },
        {
          status:401
        }
      );
    }

    const response = Response.json({
      success:true,
      message:"Admin girişi başarılı."
    });

    response.headers.set(
      "Set-Cookie",
      `edeler_admin_token=${process.env.ADMIN_SESSION_SECRET}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`
    );

    return response;

  } catch(error){

    return Response.json(
      {
        message:"Giriş yapılamadı."
      },
      {
        status:500
      }
    );

  }

}