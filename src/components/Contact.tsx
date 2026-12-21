import { useEffect, useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { cars } from "@/data/fleet";
import { BOOKING_URL } from "./Header";
import { Button } from "./ui/button";
import RevealOnScroll from "./RevealOnScroll";

const CITIES = ["Tri-State", "Atlanta", "Miami", "Other City"] as const;
const SERVICES = [
  "Chauffeur Service",
  "Airport Transfer",
  "Private jet",
  "Photoshoot / Content",
  "Special Event / Birthday",
] as const;

interface FormState {
  name: string;
  phone: string;
  email: string;
  date: string;
  hours: string;
  city: string;
  customCity: string;
  service: string;
  vehicle: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const INITIAL_STATE: FormState = {
  name: "",
  phone: "",
  email: "",
  date: "",
  hours: "",
  city: "",
  customCity: "",
  service: SERVICES[0],
  vehicle: "Not sure yet",
  message: "",
};

const Contact = () => {
  const [formState, setFormState] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const vehicleOptions = useMemo(() => {
    const uniqueTitles = Array.from(
      new Set(
        cars.map((car) =>
          car.title.replace(/\s*\((ATL|MIA)\)/gi, "").trim()
        )
      )
    );
    return ["Not sure yet", ...uniqueTitles];
  }, []);

  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  useEffect(() => {
    const handlePrefill = (event: Event) => {
      const detail = (event as CustomEvent<{ service?: string; city?: string; customCity?: string }>).detail;
      if (!detail) return;
      setIsSuccess(false);
      setFormState((prev) => ({
        ...prev,
        ...(detail.service && SERVICES.includes(detail.service as (typeof SERVICES)[number])
          ? { service: detail.service }
          : {}),
        ...(detail.city ? { city: detail.city } : {}),
        ...(detail.customCity !== undefined ? { customCity: detail.customCity } : {}),
      }));
    };

    window.addEventListener("smoove:prefill-contact", handlePrefill);
    return () => window.removeEventListener("smoove:prefill-contact", handlePrefill);
  }, []);

  const handleInputChange = (field: keyof FormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!formState.name.trim()) nextErrors.name = "Please enter your name.";
    if (!formState.phone.trim()) nextErrors.phone = "Please enter a phone number.";
    if (!formState.email.trim()) {
      nextErrors.email = "Please enter an email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!formState.date) nextErrors.date = "Please select a date.";
    const hoursNum = Number(formState.hours);
    if (!formState.hours || Number.isNaN(hoursNum) || hoursNum < 1) {
      nextErrors.hours = "Enter at least 1 hour.";
    }
    if (!formState.city) {
      nextErrors.city = "Please select a city.";
    } else if (formState.city === "Other City" && !formState.customCity.trim()) {
      nextErrors.customCity = "Please enter your city and state.";
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    const payload = {
      name: formState.name.trim(),
      phone: formState.phone.trim(),
      email: formState.email.trim(),
      date: formState.date,
      hours: formState.hours,
      city: formState.city === "Other City" ? formState.customCity.trim() : formState.city,
      service: formState.service,
      vehicle: formState.vehicle,
      message: formState.message.trim(),
    };

    await new Promise((resolve) => setTimeout(resolve, 1000));
    void payload;
    setIsSubmitting(false);
    setIsSuccess(true);
  };

  const handleReset = () => {
    setFormState(INITIAL_STATE);
    setErrors({});
    setIsSuccess(false);
  };

  const inputClass =
    "w-full bg-transparent border-b border-white/20 h-11 px-0 py-2 text-[15px] text-white focus:outline-none focus:border-white placeholder:text-zinc-500 transition-colors rounded-none font-sans";
  const labelClass =
    "block font-heading text-xs uppercase tracking-[0.18em] text-zinc-300 mb-1";
  const errorClass = "text-xs text-[#b3122e] font-sans mt-1";

  if (isSuccess) {
    return (
      <section
        id="contact"
        className="py-20 bg-[#07070a] flex items-center justify-center min-h-[calc(100svh-88px)] overflow-hidden border-b border-white/10"
      >
        <div className="max-w-lg mx-4 text-center text-white">
          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-green-400" />
          </div>
          <h3 className="font-heading uppercase text-4xl sm:text-5xl font-normal text-white mb-4">
            REQUEST RECEIVED.
          </h3>
          <p className="text-zinc-300 font-sans mb-8 text-base leading-relaxed">
            Thank you, {formState.name}. Our team will follow up shortly regarding your{" "}
            {formState.hours}-hour {formState.service.toLowerCase()} in{" "}
            {formState.city === "Other City" ? formState.customCity.trim() : formState.city} on{" "}
            {formState.date} ({formState.vehicle}).
          </p>
          <Button
            type="button"
            onClick={handleReset}
            className="cta-btn bg-[#b3122e] hover:bg-[#8e0e24] text-white px-8 min-h-[48px] rounded-sm uppercase tracking-widest"
          >
            Submit Another Request
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="contact"
      className="py-12 lg:py-16 bg-[#07070a] text-white min-h-[calc(100svh-88px)] flex items-center overflow-hidden border-b border-white/10"
    >
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[40fr_60fr] gap-12 lg:gap-[96px] items-center">
          {/* Left Column */}
          <div>
            <RevealOnScroll delay={0} yOffset={20}>
              <h2 className="font-heading uppercase text-white text-5xl sm:text-6xl lg:text-[60px] leading-[1.0] tracking-[-0.02em]">
                <span className="block">RESERVE YOUR</span>
                <span className="block mt-1">RIDE.</span>
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delay={0.08} yOffset={24}>
              <p className="mt-5 font-sans text-base sm:text-lg text-zinc-400 leading-relaxed max-w-md">
                Tell us when and where. For instant booking,{" "}
                <a
                  href={BOOKING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white underline underline-offset-4 hover:text-[#b3122e] transition-colors"
                >
                  book online
                </a>
                .
              </p>
            </RevealOnScroll>
          </div>

          {/* Right Column: Form */}
          <RevealOnScroll delay={0.08} yOffset={24}>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Name */}
              <div>
                <label htmlFor="contact-name" className={labelClass}>
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="John Smith"
                  className={inputClass}
                  value={formState.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                />
                {errors.name && <p className={errorClass}>{errors.name}</p>}
              </div>

              {/* Phone | Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label htmlFor="contact-phone" className={labelClass}>
                    Phone
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    placeholder="(555) 000-0000"
                    className={inputClass}
                    value={formState.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                  />
                  {errors.phone && <p className={errorClass}>{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className={labelClass}>
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="john@gmail.com"
                    className={inputClass}
                    value={formState.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                  />
                  {errors.email && <p className={errorClass}>{errors.email}</p>}
                </div>
              </div>

              {/* Date | Hours needed */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label htmlFor="contact-date" className={labelClass}>
                    Date
                  </label>
                  <input
                    id="contact-date"
                    type="date"
                    min={todayStr}
                    required
                    className={`${inputClass} [color-scheme:dark]`}
                    value={formState.date}
                    onChange={(e) => handleInputChange("date", e.target.value)}
                  />
                  {errors.date && <p className={errorClass}>{errors.date}</p>}
                </div>

                <div>
                  <label htmlFor="contact-hours" className={labelClass}>
                    Hours needed
                  </label>
                  <input
                    id="contact-hours"
                    type="number"
                    min={1}
                    max={24}
                    step={1}
                    required
                    placeholder="4"
                    className={inputClass}
                    value={formState.hours}
                    onChange={(e) => handleInputChange("hours", e.target.value)}
                  />
                  {errors.hours && <p className={errorClass}>{errors.hours}</p>}
                </div>
              </div>

              {/* City Pills (No Radio Circles, Unselected by Default) */}
              <div className="pt-1">
                <span className={labelClass}>City</span>
                <div className="flex flex-wrap gap-2.5 mt-2" role="group" aria-label="City">
                  {CITIES.map((city) => {
                    const isSelected = formState.city === city;
                    return (
                      <button
                        key={city}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleInputChange("city", city)}
                        className={`px-4 py-2.5 min-h-[42px] rounded-full border text-xs font-heading uppercase tracking-[0.16em] transition-colors ${isSelected
                          ? "border-[#b3122e] text-white bg-white/[0.06]"
                          : "border-white/15 text-zinc-300 bg-transparent hover:border-white/40 hover:text-white"
                          }`}
                      >
                        {city}
                      </button>
                    );
                  })}
                </div>
                {errors.city && <p className={errorClass}>{errors.city}</p>}
                {formState.city === "Other City" && (
                  <div className="mt-3">
                    <label htmlFor="contact-custom-city" className={labelClass}>
                      City &amp; State
                    </label>
                    <input
                      id="contact-custom-city"
                      type="text"
                      required
                      placeholder="e.g. Los Angeles, CA or Dallas, TX"
                      className={inputClass}
                      value={formState.customCity}
                      onChange={(e) => handleInputChange("customCity", e.target.value)}
                    />
                    {errors.customCity && <p className={errorClass}>{errors.customCity}</p>}
                  </div>
                )}
              </div>

              {/* Service | Preferred vehicle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label htmlFor="contact-service" className={labelClass}>
                    Service
                  </label>
                  <select
                    id="contact-service"
                    className={`${inputClass} cursor-pointer`}
                    value={formState.service}
                    onChange={(e) => handleInputChange("service", e.target.value)}
                  >
                    {SERVICES.map((srv) => (
                      <option key={srv} value={srv} className="bg-[#07070a] text-white">
                        {srv}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-vehicle" className={labelClass}>
                    Preferred vehicle
                  </label>
                  <select
                    id="contact-vehicle"
                    className={`${inputClass} cursor-pointer`}
                    value={formState.vehicle}
                    onChange={(e) => handleInputChange("vehicle", e.target.value)}
                  >
                    {vehicleOptions.map((vehicle) => (
                      <option
                        key={vehicle}
                        value={vehicle}
                        className="bg-[#07070a] text-white"
                      >
                        {vehicle}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Message (optional, 3 rows) */}
              <div>
                <label htmlFor="contact-message" className={labelClass}>
                  Message (optional)
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  placeholder="Pickup location, flight details, or special requests..."
                  className="w-full bg-transparent border-b border-white/20 py-2 text-[15px] text-white focus:outline-none focus:border-white placeholder:text-zinc-500 transition-colors rounded-none font-sans resize-none"
                  value={formState.message}
                  onChange={(e) => handleInputChange("message", e.target.value)}
                />
              </div>

              {/* Full-width Submit */}
              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="cta-btn w-full min-h-[48px] h-12 bg-[#b3122e] hover:bg-[#8e0e24] text-white uppercase rounded-sm transition-colors duration-300 shadow-xl"
                >
                  {isSubmitting ? "Sending..." : "REQUEST MY RIDE"}
                </Button>
              </div>
            </form>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
};

export default Contact;
