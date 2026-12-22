import { useId } from "react";
import {
  Wifi,
  BatteryFull,
  Signal,
  MapPin,
  ChevronRight,
  Heart,
  Star,
  Search,
  Compass,
  Ticket,
  UserRound,
  CalendarDays,
  Check,
  Plane,
  Clock3,
} from "lucide-react";

function PinkCity() {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  return (
    <svg className="ma-pink" viewBox="0 0 320 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={id + "sky"} x2="0" y2="1">
          <stop stopColor="#48bfee" />
          <stop offset=".6" stopColor="#fff3c9" />
          <stop offset="1" stopColor="#ff9b76" />
        </linearGradient>
        <g id={id + "arch"}>
          <path fill="#f27751" stroke="#ffda98" d="M-14 0V-28Q-15-36 0-42Q15-36 14-28V0Z" />
          <path fill="#a02f42" stroke="#fed78e" strokeWidth="2" d="M-8-5V-23Q-8-28 0-32Q8-28 8-23V-5Z" />
          <path stroke="#ed7652" strokeWidth="1.6" d="M0-30V-5M-8-17H8" />
          <path fill="#ffae65" d="M-17-28Q-14-42 0-45Q14-42 17-28L0-34Z" />
          <path fill="#862240" d="M-18-2H18V3H-18Z" />
          <circle cy="-46" r="2.4" fill="#ffc764" />
        </g>
      </defs>
      <path fill={"url(#" + id + "sky)"} d="M0 0H320V300H0Z" />
      <circle cx="218" cy="83" r="47" fill="#fff7bb" />
      <path
        fill="#fff9dc"
        d="M5 89Q8 81 27 82Q44 60 63 80Q77 78 95 89ZM220 116Q232 104 253 108Q279 77 302 106L320 116Z"
      />
      <path fill="#db8577" d="M0 165L40 127L98 149L165 122L223 145L289 118L320 137V300H0Z" />
      <path fill="#a2404a" d="M0 193H320V300H0Z" />
      {[4, 3, 2, 1, 0].map((row) => (
        <g key={row} transform={"translate(160 " + (287 - row * 39) + ")"}>
          {Array.from({ length: 11 - row * 2 }, (_, i) => (
            <use key={i} href={"#" + id + "arch"} x={(i - 5 + row) * 32} />
          ))}
        </g>
      ))}
      <path stroke="#fff4bd" strokeWidth="3" d="M0 289H320M0 250H320M47 211H273M80 172H240M113 133H207" />
      <g className="ma-balloon">
        <path fill="#fe6231" d="M50 49a21 21 0 1142 0q0 10-16 27H66Q50 59 50 49" />
        <path fill="#fff1c3" d="M70 29Q51 45 69 76H74Q90 45 70 29" />
        <path d="M66 79H76L74 86H68Z" fill="#723244" />
      </g>
      <g fill="none" stroke="#1f3859" strokeWidth="2" strokeLinecap="round">
        <path d="M119 69q5-1 9 4q4-6 9-6M140 50q4 0 7 3q3-5 8-4M264 60q6-1 9 3q4-5 9-4" />
      </g>
    </svg>
  );
}
export default function Phone({ step }) {
  return (
    <div className="ma-device" aria-hidden="true">
      <div className="ma-metal" />
      <div className="ma-metal" />
      <div className="ma-metal" />
      <div className="ma-metal" />
      <div className="ma-glass">
        <div className="ma-status">
          <b>9:41</b>
          <i />
          <Signal />
          <Wifi />
          <BatteryFull />
        </div>
        <div className="ma-app" key={step}>
          {step === 0 ? (
            <>
              <small>GOOD MORNING</small>
              <b>Where to next?</b>
              <div className="ma-search">
                <Search />
                Search destinations
              </div>
              <div className="ma-cover">
                <PinkCity />
                <Heart fill="white" />
                <strong>Jaipur</strong>
              </div>
              <div className="ma-row">
                <MapPin />
                Rajasthan, India <Star fill="#ffb92d" />
                4.9
              </div>
              <div className="ma-action">
                Explore Jaipur <ChevronRight />
              </div>
            </>
          ) : step === 1 ? (
            <>
              <div className="ma-cover ma-sm">
                <PinkCity />
              </div>
              <small>PINK CITY WALK</small>
              <b>Choose a date</b>
              <div className="ma-dates">
                {["Fri", "Sat", "Sun", "Mon"].map((d, i) => (
                  <span key={d}>
                    {d}
                    <b>{12 + i}</b>
                  </span>
                ))}
              </div>
              <div className="ma-row">
                <Clock3 /> 8:30 AM · 2 hours
              </div>
              <div className="ma-action">
                Reserve my spot <ChevronRight />
              </div>
            </>
          ) : (
            <>
              <div className="ma-done">
                <Check />
              </div>
              <b>You're booked!</b>
              <div className="ma-pass">
                <PinkCity />
                <strong>Pink City Walk</strong>
                <div className="ma-row">
                  <CalendarDays />
                  Sat 13 · 8:30 AM
                </div>
                <div className="ma-code" />
                <small>JAI — 013 — PG</small>
              </div>
            </>
          )}
        </div>
        <div className="ma-tabs">
          <Compass />
          <Heart />
          <Ticket />
          <UserRound />
        </div>
      </div>
      <div className="ma-float">
        <span>{step === 0 ? <Plane /> : step === 1 ? <CalendarDays /> : <Check />}</span>
        {["Jaipur, India", "Time selected", "Pass ready"][step]}
      </div>
    </div>
  );
}
