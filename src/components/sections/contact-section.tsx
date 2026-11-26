"use client";

import { useState, type FormEvent } from "react";
import { Section } from "./section";
import { Reveal } from "./reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";

type FormState = "idle" | "submitting" | "success" | "error";

interface Errors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactSection() {
  const [state, setState] = useState<FormState>("idle");
  const [errors, setErrors] = useState<Errors>({});

  function validate(name: string, email: string, message: string): Errors {
    const next: Errors = {};
    if (!name.trim()) next.name = "Please enter your name.";
    if (!email.trim()) {
      next.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!message.trim()) next.message = "Please enter a message.";
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "");
    const email = String(data.get("email") ?? "");
    const message = String(data.get("message") ?? "");

    const nextErrors = validate(name, email, message);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setState("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) throw new Error("Failed");
      setState("success");
      form.reset();
    } catch {
      setState("error");
    }
  }

  return (
    <Section
      id="contact"
      eyebrow="Contact"
      title="Start a Conversation"
      description="Questions, advisory inquiries, or collaboration — send a note directly."
    >
      <Reveal>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 sm:p-7 lg:col-span-5">
            <div className="space-y-3">
              <h3 className="font-display text-2xl font-semibold text-foreground">
                Direct Advisory &amp; Collaboration
              </h3>
              <p className="text-base leading-[1.68] text-muted-foreground">
                Use this form for partnerships, consulting inquiries, mentorship, or
                ecosystem questions. Messages are stored reliably in PostgreSQL.
              </p>
            </div>
            <div className="mt-6 space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
              <p>
                <span className="font-semibold text-foreground">Bug Reports &amp; Ideas:</span>{" "}
                For feature requests or defect reports, use the Feedback Studio above so
                an engineering ticket is automatically tracked.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 sm:p-7 lg:col-span-7">
            {state === "success" ? (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <CheckCircle2 className="size-10 text-gold" />
                <p className="mx-auto font-display text-2xl font-semibold text-foreground">
                  Message received.
                </p>
                <p className="mx-auto text-base text-muted-foreground">
                  Thank you for reaching out. Your inquiry has been stored cleanly
                  and a reply will follow.
                </p>
                <Button
                  variant="outline"
                  onClick={() => setState("idle")}
                  className="mt-2"
                >
                  Send another message
                </Button>
              </div>
            ) : state === "error" ? (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <AlertCircle className="size-10 text-destructive" />
                <p className="mx-auto font-display text-2xl font-semibold text-foreground">
                  Something went wrong.
                </p>
                <p className="mx-auto text-base text-muted-foreground">
                  Your message could not be sent right now. Please try again in a
                  moment.
                </p>
                <Button
                  variant="outline"
                  onClick={() => setState("idle")}
                  className="mt-2"
                >
                  Try again
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-name">Name</Label>
                    <Input
                      id="contact-name"
                      name="name"
                      placeholder="Your name"
                      aria-invalid={Boolean(errors.name)}
                    />
                    {errors.name ? (
                      <p className="text-xs text-destructive">{errors.name}</p>
                    ) : null}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-email">Email</Label>
                    <Input
                      id="contact-email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                    />
                    {errors.email ? (
                      <p className="text-xs text-destructive">{errors.email}</p>
                    ) : null}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-message">Message</Label>
                  <Textarea
                    id="contact-message"
                    name="message"
                    rows={3}
                    placeholder="What would you like to explore together?"
                    aria-invalid={Boolean(errors.message)}
                  />
                  {errors.message ? (
                    <p className="text-xs text-destructive">{errors.message}</p>
                  ) : null}
                </div>
                <Button
                  type="submit"
                  size="lg"
                  disabled={state === "submitting"}
                  className="w-full sm:w-auto"
                >
                  <Send className="size-4" />
                  {state === "submitting" ? "Sending..." : "Send Message"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
