import { RevealOnScroll, StaggerContainer, StaggerItem } from "./RevealOnScroll";
import { BOOKING_URL } from "./Header";

interface PolicyRow {
  id: string;
  figure: string;
  title: string;
  body: string;
}

const POLICY_ROWS: PolicyRow[] = [
  {
    id: "deposit",
    figure: "50%",
    title: "Deposit",
    body: "Non-refundable, required to reserve. Balance due at least 5 hours before pickup. Zelle, Apple Pay and Cash App only.",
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
      <div className="w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <RevealOnScroll delay={0} yOffset={20}>
          <h2 className="text-white leading-[1.0] tracking-[-0.02em] mb-12 md:mb-16">
            <span className="font-heading uppercase text-4xl sm:text-5xl md:text-6xl">
              BEFORE YOU{" "}
            </span>
            <span className="about-statement italic lowercase text-[42px] sm:text-[54px] md:text-[66px]">
              ride.
            </span>
          </h2>
        </RevealOnScroll>

        {/* Stacked Rows */}
        <StaggerContainer staggerDelay={0.08} className="border-t border-white/[0.12]">
          {POLICY_ROWS.map((row) => (
            <StaggerItem
              key={row.id}
              yOffset={20}
              className="flex flex-col md:flex-row md:items-center gap-3 md:gap-10 py-8 border-b border-white/[0.12]"
            >
              <div className="md:w-[220px] flex-shrink-0">
                <span className="about-statement text-[72px] leading-none font-normal text-white block">
                  {row.figure}
                </span>
              </div>

              <div className="flex-1">
                <h3 className="font-heading text-xl sm:text-2xl font-normal text-white uppercase tracking-wide">
                  {row.title}
                </h3>
                <p className="mt-1.5 text-sm sm:text-base text-zinc-400 font-sans leading-relaxed">
                  {row.body}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* End CTA */}
        <RevealOnScroll delay={0.1} yOffset={20} className="mt-12 md:mt-14 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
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
        </RevealOnScroll>
      </div>
    </section>
  );
};

export default Policies;
