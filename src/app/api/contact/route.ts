import { NextResponse } from "next/server";
import { z } from "zod";
import { logActivity } from "@/lib/logger";

const contactSchema = z.object({
    name: z.string().min(1).max(100),
    email: z.string().email().max(200),
    message: z.string().min(1).max(2000),
});

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const parsed = contactSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
        }

        const { name, email, message } = parsed.data;

        await logActivity(
            "CONTACT_MESSAGE",
            `Contact message from ${name} (${email})`,
            { name, email, message }
        );

        return NextResponse.json({ success: true }, { status: 201 });
    } catch (error) {
        console.error("Contact form error:", error);
        return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
    }
}
