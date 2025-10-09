// src/routes/user/Home.jsx
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

// Import slider images (adjust paths if needed)
import bus1 from "../../images/bus1.png";
import bus2 from "../../images/bus2.png";
import bus3 from "../../images/bus3.png";
import bus4 from "../../images/bus4.png";
import bus5 from "../../images/bus5.png";

const slides = [
  { src: bus1, alt: "Express coach on highway" },
  { src: bus2, alt: "City bus approaching stop" },
  { src: bus3, alt: "Intercity bus terminal" },
  { src: bus4, alt: "Low-floor electric bus" },
  { src: bus5, alt: "Night service bus" },
];

function useAutoplaySlider(length, { interval = 3500, pauseOnHover = true } = {}) {
  const [index, setIndex] = useState(0);
  const hoverRef = useRef(false);
  useEffect(() => {
    const id = setInterval(() => {
      if (pauseOnHover && hoverRef.current) return;
      setIndex((i) => (i + 1) % length);
    }, interval);
    return () => clearInterval(id);
  }, [length, interval, pauseOnHover]);

  const api = {
    index,
    setIndex,
    onMouseEnter: () => (hoverRef.current = true),
    onMouseLeave: () => (hoverRef.current = false),
  };
  return api;
}

export default function Home() {
  const slider = useAutoplaySlider(slides.length, { interval: 3500 });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Decorative gradient blob */}
        <div className="pointer-events-none absolute -top-20 -right-24 h-80 w-80 rounded-full blur-3xl opacity-30 bg-gradient-to-br from-blue-500 via-indigo-500 to-cyan-400 dark:opacity-20" />
        <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:pt-20 sm:pb-12 lg:flex lg:items-center lg:gap-10">
          {/* Copy */}
          <div className="lg:w-1/2 text-center lg:text-left">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              Ride smarter with real‑time bus tracking
            </h1>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
              Live locations, accurate ETA, and cleaner commutes powered by modern transit tech.
            </p>
            <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-3">
              <Link
                to="/search"
                className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 bg-blue-600 text-white shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                Search Buses
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7-7 7M21 12H3" />
                </svg>
              </Link>

            </div>

            {/* Feature chips */}
            <div className="mt-6 flex flex-wrap justify-center lg:justify-start gap-2">
              <span className="px-3 py-1 rounded-full text-sm bg-blue-50 text-blue-700 ring-1 ring-blue-100 dark:bg-blue-900/30 dark:text-blue-200 dark:ring-blue-800">
                Live GPS
              </span>
              <span className="px-3 py-1 rounded-full text-sm bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-200 dark:ring-emerald-800">
                ETA Accuracy
              </span>
              <span className="px-3 py-1 rounded-full text-sm bg-fuchsia-50 text-fuchsia-700 ring-1 ring-fuchsia-100 dark:bg-fuchsia-900/30 dark:text-fuchsia-200 dark:ring-fuchsia-800">
                Smart Alerts
              </span>
            </div>
          </div>

          {/* Slider */}
          <div className="mt-10 lg:mt-0 lg:w-1/2">
            <div
              onMouseEnter={slider.onMouseEnter}
              onMouseLeave={slider.onMouseLeave}
              className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl ring-1 ring-gray-200 shadow-lg dark:ring-gray-800 bg-gray-100 dark:bg-gray-800"
            >
              {/* Slides track */}
              <div
                className="flex h-full w-full transition-transform duration-700 ease-in-out"
                style={{ transform: `translateX(-${slider.index * 100}%)` }}
              >
                {slides.map((s, i) => (
                  <div key={i} className="relative min-w-full h-full">
                    <img
                      src={s.src}
                      alt={s.alt}
                      className="h-full w-full object-contain bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900"
                      loading={i === 0 ? "eager" : "lazy"}
                    />
                    {/* subtle overlay for contrast */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                  </div>
                ))}
              </div>

              {/* Controls */}
              <button
                aria-label="Previous slide"
                onClick={() =>
                  slider.setIndex((slider.index - 1 + slides.length) % slides.length)
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 grid place-items-center h-10 w-10 rounded-full bg-white/80 backdrop-blur ring-1 ring-gray-200 hover:bg-white dark:bg-gray-800/70 dark:ring-gray-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-900 dark:text-gray-100" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                aria-label="Next slide"
                onClick={() => slider.setIndex((slider.index + 1) % slides.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center h-10 w-10 rounded-full bg-white/80 backdrop-blur ring-1 ring-gray-200 hover:bg-white dark:bg-gray-800/70 dark:ring-gray-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-900 dark:text-gray-100" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>

              {/* Dots */}
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => slider.setIndex(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    className={`h-2.5 w-2.5 rounded-full transition-all ${i === slider.index
                      ? "w-6 bg-blue-600"
                      : "bg-gray-300 dark:bg-gray-600"
                      }`}
                  />
                ))}
              </div>

              {/* Badge */}
              <div className="absolute top-3 left-3">
                <span className="rounded-md bg-white/80 px-2 py-1 text-xs font-medium text-gray-900 ring-1 ring-gray-200 backdrop-blur dark:bg-gray-800/70 dark:text-gray-100 dark:ring-gray-700">
                  Live preview
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Feature
            title="Realtime tracking"
            desc="Follow buses on the map with second‑level updates for confident boarding."
            icon={
              <path d="M3 12h18M12 3v18M7 7l10 10M17 7L7 17" />
            }
          />
          <Feature
            title="Accurate ETA"
            desc="Arrival predictions blend historic patterns with live traffic signals."
            icon={
              <path d="M12 8v5l3 3M12 2a10 10 0 100 20 10 10 0 000-20z" />
            }
          />
          <Feature
            title="Smart alerts"
            desc="Get notified for delays, crowding, and platform changes in real time."
            icon={
              <path d="M15 17h5l-1.4-1.4A2 2 0 0118 14V9a6 6 0 10-12 0v5a2 2 0 01-.6 1.4L4 17h5m6 0v1a3 3 0 11-6 0v-1" />
            }
          />
        </div>
      </section>
    </div>
  );
}

function Feature({ title, desc, icon }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-800">
      <div className="flex items-start gap-4">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white shadow">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {icon}
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{desc}</p>
        </div>
      </div>
    </div>
  );
}
