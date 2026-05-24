import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const email    = formData.get('email')?.toString().trim()

  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
  }

  // TODO: integrate with your email provider (Mailchimp, Brevo, etc.)
  // Example: await addEmailToMailchimp(email)
  console.log('[Newsletter] New subscriber:', email)

  return NextResponse.redirect(new URL('/?newsletter=ok', req.url))
}
