import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import nodemailer from "nodemailer";

export async function POST(req) {
  try {
    const body = await req.json();
    const email = body.email;

    if (!email) {
      return Response.json(
        { message: "E-posta zorunludur." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return Response.json({
        ok: true,
        message: "Eğer e-posta kayıtlıysa şifre sıfırlama bağlantısı gönderildi.",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");

    await prisma.passwordResetToken.create({
      data: {
        email,
        token,
        expiresAt: new Date(Date.now() + 1000 * 60 * 30),
      },
    });

    const resetUrl = `${process.env.APP_URL}/sifre-yenile?token=${token}`;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Edeler Kuruyemiş" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Şifre Sıfırlama",
      html: `
        <h2>Edeler Kuruyemiş</h2>
        <p>Şifrenizi yenilemek için aşağıdaki bağlantıya tıklayın:</p>
        <a href="${resetUrl}">${resetUrl}</a>
        <p>Bu bağlantı 30 dakika geçerlidir.</p>
      `,
    });

    return Response.json({
      ok: true,
      message: "Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.",
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Mail gönderilemedi." },
      { status: 500 }
    );
  }
}