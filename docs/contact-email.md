# Contact Form Email Delivery

The shared contact form posts to `/api/contact`. The server sends plain-text
messages through Resend to `HOSPITAL.email` (`nnkygch1@gmail.com`). The visitor's
validated email is the reply-to address; the recipient cannot be changed by a
form submission.

## Configuration

1. Configure a sending domain in Resend and verify its DNS records.
2. Set these server environment variables in `.env.local` or the hosting settings:
   - `RESEND_API_KEY`: a Resend API key with permission to send email.
   - `CONTACT_EMAIL_FROM`: a sender on the verified domain, such as
     `NNK Website <contact@your-verified-domain.gr>`.
3. Restart the development server or redeploy after updating the environment.
4. Send a test from the form and check the hospital inbox and Resend delivery log.

Do not expose these settings through `NEXT_PUBLIC_` variables or commit secrets.
The hospital's Gmail address is the recipient, not the sender domain to verify.
No mailbox password is needed.

The interface confirms success only when Resend accepts the email and returns
an email ID. Actual inbox delivery still depends on the recipient's mail server.
Without configuration the API returns 503 and the form retains the entered
message with a clear error. Provider errors also preserve the form for retry.

## Request Controls

The endpoint validates field lengths, email, allowed purposes and the empty
honeypot, rejects cross-origin browser requests and bodies over 16 KiB, and uses
the submission UUID as the provider idempotency key for retries. Traffic is
limited per server instance to three submissions per email and thirty total
per ten minutes. For a deployment with multiple instances, configure a shared
rate limiter or equivalent hosting protection before exposing it publicly.

Run the isolated endpoint tests without sending real email:

```sh
node --test scripts/test-contact-email.mjs
```
