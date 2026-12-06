
"use client";

import React, { useState, useRef } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import Link from "next/link";
import { FaGithub, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { supabase } from "@/../lib/supabase/client"; // Adjust to your Supabase client path

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
    recaptchaToken: null,
  });

  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const recaptchaRef = useRef(null);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleCaptchaChange(token) {
    setForm((prev) => ({
      ...prev,
      recaptchaToken: token,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setStatus(null);

    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    // Client-side validation
    if (!name || !email || !message) {
      setStatus({
        type: "error",
        message: "Please fill in all fields.",
      });
      return;
    }

    if (
        name.length > 120 ||
        email.length > 254 ||
        message.length > 5000
    ) {
      setStatus({
        type: "error",
        message: "One or more fields are too long.",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setStatus({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    if (!form.recaptchaToken) {
      setStatus({
        type: "error",
        message: "Please complete the reCAPTCHA.",
      });
      return;
    }

    setLoading(true);

    try {
      // Call Supabase Edge Function
      const { data, error } = await supabase.functions.invoke(
          "contact",
          {
            body: {
              name,
              email,
              message,
              token: form.recaptchaToken,
            },
          }
      );

      if (error) {
        let errorMessage = error.message;

        // Read error details returned by the Edge Function
        if (error.context instanceof Response) {
          const details = await error.context
              .json()
              .catch(() => null);

          errorMessage = details?.error || errorMessage;
        }

        throw new Error(errorMessage);
      }

      if (data?.success !== true) {
        throw new Error("Failed to send message.");
      }

      setStatus({
        type: "success",
        message:
            "Thanks for reaching out! I'll get back to you soon.",
      });

      // Clear form after successful submission
      setForm({
        name: "",
        email: "",
        message: "",
        recaptchaToken: null,
      });
    } catch (error) {
      console.error("Contact form error:", error);

      setStatus({
        type: "error",
        message:
            error.message ||
            "Something went wrong. Please try again later.",
      });
    } finally {
      setLoading(false);

      // Reset CAPTCHA after every attempt
      recaptchaRef.current?.reset();

      setForm((prev) => ({
        ...prev,
        recaptchaToken: null,
      }));
    }
  }

  const socials = [
    {
      href: "https://github.com/jasir3124",
      icon: <FaGithub />,
      label: "GitHub",
    },
    {
      href: "https://linkedin.com/in/jasir-limani-702663178",
      icon: <FaLinkedinIn />,
      label: "LinkedIn",
    },
    {
      href: "https://twitter.com/Jasir28616447",
      icon: <FaXTwitter />,
      label: "Twitter / X",
    },
  ];

  return (
      <main
          aria-labelledby="contact-heading"
          className="px-6 sm:px-10 lg:px-20 py-16"
      >
        {/* Heading */}
        <div className="flex items-center gap-4 mb-12">
          <h1
              id="contact-heading"
              className="text-5xl font-Japanenglish text-maroon tracking-wide"
          >
            Contact
          </h1>

          <div
              className="flex-1 h-0.5 bg-gold max-w-[120px]"
              aria-hidden="true"
          />
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
          {/* Contact Information */}
          <div className="space-y-8">
            <p className="text-lg md:text-xl font-sans leading-relaxed">
              Whether you want to collaborate, ask a question, or
              just say hi — I'm here.
            </p>

            {/* Email */}
            <div>
              <h2 className="text-xl font-semibold text-maroon mb-2 font-Japanenglish">
                Email
              </h2>

              <a
                  href="mailto:jasirlimani12@gmail.com"
                  className="text-gold hover:underline font-sans"
              >
                jasirlimani12@gmail.com
              </a>
            </div>

            {/* Social Links */}
            <div>
              <h2 className="text-xl font-semibold text-maroon mb-3 font-Japanenglish">
                Socials
              </h2>

              <div className="flex gap-4">
                {socials.map(({ href, icon, label }) => (
                    <Link
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group p-3 rounded-full border border-maroon text-maroon hover:text-gold hover:border-gold transition-all duration-300"
                        aria-label={label}
                    >
                  <span className="text-2xl block group-hover:scale-110 transition-transform">
                    {icon}
                  </span>
                    </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <form
              onSubmit={handleSubmit}
              className="space-y-6"
              noValidate
          >
            {/* Name */}
            <div>
              <label
                  htmlFor="name"
                  className="block text-maroon font-semibold mb-1 font-Japanenglish"
              >
                Name
              </label>

              <input
                  type="text"
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={120}
                  autoComplete="name"
                  disabled={loading}
                  className="w-full border-2 border-black/10 rounded-md px-4 py-2 font-sans focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 transition-colors disabled:opacity-60"
                  required
              />
            </div>

            {/* Email */}
            <div>
              <label
                  htmlFor="email"
                  className="block text-maroon font-semibold mb-1 font-Japanenglish"
              >
                Email
              </label>

              <input
                  type="email"
                  id="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  maxLength={254}
                  autoComplete="email"
                  disabled={loading}
                  className="w-full border-2 border-black/10 rounded-md px-4 py-2 font-sans focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 transition-colors disabled:opacity-60"
                  required
              />
            </div>

            {/* Message */}
            <div>
              <label
                  htmlFor="message"
                  className="block text-maroon font-semibold mb-1 font-Japanenglish"
              >
                Message
              </label>

              <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  maxLength={5000}
                  disabled={loading}
                  className="w-full border-2 border-black/10 rounded-md px-4 py-2 font-sans resize-y focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 transition-colors disabled:opacity-60"
                  required
              />
            </div>

            {/* Status Message */}
            {status && (
                <p
                    role={status.type === "error" ? "alert" : "status"}
                    aria-live="polite"
                    className={`text-sm font-semibold font-sans ${
                        status.type === "success"
                            ? "text-green-700"
                            : "text-red-700"
                    }`}
                >
                  {status.message}
                </p>
            )}

            {/* Google reCAPTCHA */}
            <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={
                  process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
                }
                onChange={handleCaptchaChange}
                onExpired={() => handleCaptchaChange(null)}
                onErrored={() => handleCaptchaChange(null)}
            />

            {/* Submit Button */}
            <button
                type="submit"
                disabled={loading}
                className="bg-maroon text-white px-6 py-3 font-Japanenglish tracking-widest hover:bg-gold hover:text-maroon transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        </section>
      </main>
  );
}
