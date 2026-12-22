import { BOOKING_URL } from "./Header";
import ScrollFade from "./ScrollFade";

interface PolicyRow {
  id: string;
  figure: string;
  title: string;
  body: string;
  highlighted?: boolean;
}

const POLICY_ROWS: PolicyRow[] = [
  {
    id: "deposit",
    figure: "50%",
    title: "Deposit",
    body: "Non-refundable, required to reserve. Balance due at least 5 hours before pickup. Zelle, Apple Pay and Cash App only.",
    highlighted: true,
  },
  {
    id: "cancellations",
    figure: "Credit",
    title: "Cancellations",
    body: "Deposits can be credited to a future booking with advance notice. Last-minute cancellations or late final payment forfeit the deposit.",
  },
  {
    id: "overtime",
    figure: "+1 hr",
    title: "Overtime",
    body: "All bookings are time-based. Running over adds a full hour. Plan for traffic, as time isn't adjusted for delays.",
  },
  {
    id: "booking-fees",
    figure: "$20",
    title: "Booking fees",
    body: "$20 for bookings within 24 hours of pickup. $20 more if cash must be collected in person.",
  },
  {
    id: "tolls-distance",
    figure: "$9",
    title: "Tolls and distance",
    body: "$9 congestion and toll surcharge for trips to or through New York City. Long-distance and interstate trips have added mileage and tolls, quoted at booking.",
  },
  {
    id: "smoking",
    figure: "$180",
    title: "No smoking or vaping",
    body: "A $180 deep-cleaning and sanitization fee applies.",
  },
];

const Policies = () => {
  const handleContactClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById("contact");
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="policies"
      className="py-20 md:py-28 bg-black text-white overflow-hidden border-b border-white/10"
    >
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <ScrollFade delayMs={0} durationMs={600} distancePx={24}>
          <h2 className="font-heading uppercase text-white text-4xl sm:text-5xl md:text-6xl leading-[1.0] tracking-[-0.02em] mb-12 md:mb-14">
            BEFORE YOU RIDE.
          </h2>
        </ScrollFade>

        {/* Structured 2-Column Editorial Grid on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4">
          {POLICY_ROWS.map((row, index) => {
            const isKeyRule = Boolean(row.highlighted);
            return (
              <ScrollFade
                key={row.id}
                delayMs={(index % 2) * 80}
                durationMs={600}
                distancePx={24}
                className="h-full"
              >
                <div
                  className={`group relative h-full flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-6 p-5 sm:px-8 sm:py-7 lg:py-8 border border-white/[0.08] transition-colors duration-200 ${
                    isKeyRule
                      ? "bg-[#b3122e]"
                      : "bg-[#0b0b0b] hover:bg-[#b3122e]"
                  }`}
                >
                  {/* 2px Brand Red Top Accent Line */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-[#b3122e]"
                  />

                  <div className="sm:w-[152px] flex-shrink-0">
                    <span
                      className={`font-heading uppercase text-[44px] sm:text-[50px] leading-none font-normal block whitespace-nowrap transition-colors duration-200 ${
                        isKeyRule
                          ? "text-white"
                          : "text-[#b3122e] group-hover:text-white"
                      }`}
                    >
                      {row.figure}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-heading text-xl sm:text-2xl font-normal text-white uppercase tracking-wide transition-colors duration-200">
                      {row.title}
                    </h3>
                    <p
                      className={`mt-1.5 text-sm sm:text-[15px] font-sans leading-relaxed transition-colors duration-200 ${
                        isKeyRule
                          ? "text-white"
                          : "text-[#b5b5b5] group-hover:text-white"
                      }`}
                    >
                      {row.body}
                    </p>
                  </div>
                </div>
              </ScrollFade>
            );
          })}
        </div>

        {/* End CTA */}
        <ScrollFade
          delayMs={100}
          durationMs={600}
          distancePx={20}
          className="mt-12 md:mt-14 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6"
        >
          <p className="text-sm sm:text-base text-zinc-400 font-sans">
            Custom route or corporate booking?{" "}
            <a
              href="#contact"
              onClick={handleContactClick}
              className="text-white underline underline-offset-4 hover:text-[#b3122e] transition-colors"
            >
              Contact us.
            </a>
          </p>

          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-btn inline-flex items-center justify-center min-h-[48px] px-8 py-3.5 bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase rounded-sm shadow-xl transition-colors duration-300 flex-shrink-0"
          >
            BOOK NOW
          </a>
        </ScrollFade>
      </div>
    </section>
  );
};

export default Policies;
