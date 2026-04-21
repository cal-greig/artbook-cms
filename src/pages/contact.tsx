// src/pages/contact.tsx
import { FormEvent, useState } from "react";

export default function ContactPage() {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const form = e.currentTarget;
    const body = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
    };
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Something went wrong.");
      } else {
        setSuccess(true);
        form.reset();
      }
    } catch {
      setError("Could not send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section style={{ maxWidth: "640px" }}>
      <h1 style={{ margin: "0 0 0.5rem" }}>Get in Touch</h1>
      <p style={{ margin: "0 0 2rem" }}>
        Enquiries about artwork, commissions, or the children&apos;s book project are welcome.
      </p>

      {success ? (
        <div className="success-banner">
          <strong>Message sent — thank you!</strong>
          <p style={{ margin: "0.25rem 0 0" }}>
            I&apos;ll get back to you as soon as I can.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1.25rem" }}>
          <label className="form-label">
            Name
            <input type="text" name="name" required />
          </label>

          <label className="form-label">
            Email
            <input type="email" name="email" required />
          </label>

          <label className="form-label">
            Message
            <textarea name="message" rows={6} required />
          </label>

          {error && (
            <p className="form-error" style={{ margin: 0 }}>{error}</p>
          )}

          <button type="submit" disabled={submitting} className="btn-primary"
            style={{ justifySelf: "start" }}>
            {submitting ? "Sending…" : "Send Message"}
          </button>
        </form>
      )}

      {/* Privacy notice — UK GDPR requirement */}
      <div className="notice-box" style={{ marginTop: "2.5rem" }}>
        <strong className="text-charcoal">Privacy notice</strong>
        <p style={{ margin: "0.4rem 0 0" }}>
          Your name and email address are stored securely and used only to respond to your
          message. They are not shared with any third parties, used for marketing, or
          processed for any other purpose. Messages are kept for up to 12 months and then
          deleted. You have the right to request access to or deletion of your data at any
          time — just email me directly and I will action it promptly.
        </p>
      </div>
    </section>
  );
}
