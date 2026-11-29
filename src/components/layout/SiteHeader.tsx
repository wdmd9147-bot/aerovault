"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, Orbit, X } from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";
import { Button } from "@/components/ui/Button";

const NAV = [
  { href: "#mission", label: "Mission" },
  { href: "#propulsion", label: "Propulsion" },
  { href: "#showcase", label: "AV-1" },
  { href: "#platform", label: "Platform" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 md:px-8">
      <nav className="glass mx-auto flex max-w-7xl items-center justify-between rounded-full px-4 py-2.5 md:px-6">
        <Link href="/" className="flex items-center gap-2 font-medium tracking-tight">
          <Orbit className="size-5 text-accent" strokeWidth={1.5} />
          <span>AeroVault</span>
        </Link>

        <ul className="hidden items-center gap-8 text-sm text-muted md:flex">
          {NAV.map((item) => (
            <li key={item.href}>
              <a href={item.href} className="link-underline transition-colors hover:text-fg">
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden md:block">
          <Magnetic>
            <Button href="#contact" variant="primary" icon={<ArrowUpRight className="size-4" />} className="py-2">
              Launch console
            </Button>
          </Magnetic>
        </div>

        <button
          type="button"
          className="md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {open ? (
        <div className="glass mx-auto mt-2 max-w-7xl rounded-3xl p-6 md:hidden">
          <ul className="flex flex-col gap-4 text-lg">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </header>
  );
}
