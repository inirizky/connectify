"use client";

import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Clock3,
  GraduationCap,
  ShieldCheck,
  UserRound,
  Wifi,
} from "lucide-react";

import { Button } from "@/components/ui/button";

/** Tile posisi dalam % container; warna = aksen role (ROLE_ACCENT). */
const NODES = [
  { id: "mahasiswa", icon: GraduationCap, x: 16, y: 22, color: "bg-sky-500 text-white" },
  { id: "dosen", icon: BookOpen, x: 22, y: 74, color: "bg-violet-500 text-white" },
  { id: "admin", icon: ShieldCheck, x: 76, y: 20, color: "bg-emerald-500 text-white" },
  { id: "tamu", icon: UserRound, x: 74, y: 72, color: "bg-amber-500 text-white" },
  { id: "durasi", icon: Clock3, x: 91, y: 48, color: "bg-card border text-muted-foreground" },
] as const;

const CENTER = { x: 50, y: 50 };

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="pb-20 pt-8 lg:pt-14">
        {/* Graf koneksi: garis menggambar, tile muncul bertahap, pusat terakhir. */}
        <div
          aria-hidden
          className="relative mx-auto h-[260px] w-full max-w-3xl origin-center scale-[0.9] sm:h-72 sm:scale-100"
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            {NODES.map((n, i) => (
              <g key={n.id}>
                <motion.line
                  x1={CENTER.x}
                  y1={CENTER.y}
                  x2={n.x}
                  y2={n.y}
                  stroke="currentColor"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                  className="text-border"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.35 + i * 0.08, ease: EASE }}
                />
                <motion.circle
                  cx={(CENTER.x + n.x) / 2}
                  cy={(CENTER.y + n.y) / 2}
                  r="1"
                  fill="var(--brand)"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.75 + i * 0.08, ease: EASE }}
                />
              </g>
            ))}
          </svg>

          {NODES.map((n, i) => {
            const Icon = n.icon;
            return (
              <motion.div
                key={n.id}
                className={`absolute flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl shadow-sm ${n.color}`}
                style={{ left: `${n.x}%`, top: `${n.y}%` }}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 22, delay: 0.15 + i * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <Icon className="h-6 w-6" />
              </motion.div>
            );
          })}

          <motion.div
            className="absolute flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[1.75rem] bg-brand text-brand-foreground shadow-lg"
            style={{ left: `${CENTER.x}%`, top: `${CENTER.y}%` }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.75 }}
          >
            <Wifi className="h-10 w-10" />
          </motion.div>
        </div>

        <div className="mx-auto mt-8 max-w-3xl text-center md:mt-12">
          <motion.h1
            className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
          >
            Terhubung ke kampus,
            <span className="block text-brand">terpantau setiap sesi.</span>
          </motion.h1>
          <motion.p
            className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
          >
            Portal autentikasi WiFi kampus dengan monitoring session login untuk
            mahasiswa, dosen, tamu, dan admin. Satu dasbor, seluruh aktivitas terlihat.
          </motion.p>
          <motion.div
            className="mt-8 flex flex-col items-center gap-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: EASE }}
          >
            <Button
              asChild
              size="lg"
              className="rounded-full bg-brand px-8 text-brand-foreground hover:bg-brand/90"
            >
              <Link href="/login">
                Masuk ke Portal <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <p className="font-mono text-xs text-muted-foreground">
              NIM / NIP / kode tamu + password
            </p>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
