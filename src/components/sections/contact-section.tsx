"use client";

import { useState, type FormEvent } from "react";
import { Section } from "./section";
import { Reveal } from "./reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Send, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";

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
      const { error: insertError } = await supabase
        .from("contact_submissions")
        .insert({ name, email, message });
      if (insertError) throw insertError;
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
      description="Questions, ideas or collaboration — the door is open."
    >
      <Reveal>
        <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-8">
          {state === "success" ? (
            <div className="flex flex-col items-center gap-4 py-8 text-center">
              <CheckCircle2 className="size-10 text-primary" />
              <p className="font-display text-2xl text-foreground">
                Message received.
              </p>
              <p className="text-sm text-muted-foreground">
                Thank you for reaching out. Your message has been noted and a
                reply will follow.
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
              <p className="font-display text-2xl text-foreground">
                Something went wrong.
              </p>
              <p className="text-sm text-muted-foreground">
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
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Name</Label>
                <Input
                  id="contact-name"
                  name="name"
                  placeholder="Your name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "contact-name-error" : undefined}
                />
                {errors.name ? (
                  <p id="contact-name-error" className="text-xs text-destructive">
                    {errors.name}
                  </p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-email">Email</Label>
                <Input
                  id="contact-email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "contact-email-error" : undefined}
                />
                {errors.email ? (
                  <p id="contact-email-error" className="text-xs text-destructive">
                    {errors.email}
                  </p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-message">Message</Label>
                <Textarea
                  id="contact-message"
                  name="message"
                  placeholder="What would you like to explore together?"
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "contact-message-error" : undefined}
                />
                {errors.message ? (
                  <p id="contact-message-error" className="text-xs text-destructive">
                    {errors.message}
                  </p>
                ) : null}
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={state === "submitting"}
                className="w-full tracking-wide"
              >
                <Send className="size-4" />
                {state === "submitting" ? "Sending…" : "Send Message"}
              </Button>
            </form>
          )}
        </div>
      </Reveal>
    </Section>
  );
}
