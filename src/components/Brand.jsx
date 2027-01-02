export default function Brand({ compact = false }) {
  const scale = compact ? "h-[34px] w-[34px]" : "h-[43px] w-[43px]";
  const wordmark = compact ? "text-[18px]" : "text-[21px]";
  return (
    <a href="/" className="flex min-w-0 items-center gap-[10px] tracking-normal text-pg-navy">
      <img src="/pixelgenix-mark.png" alt="" width="44" height="44" className={`block shrink-0 object-contain ${scale}`} />
      <span className="flex min-w-0 flex-col">
        <span className={`whitespace-nowrap font-display font-extrabold leading-[.98] tracking-[-1.25px] text-pg-navy ${wordmark}`}>
          PIXEL<span>Gen<span className="text-pg-cyan">i</span>x</span>
        </span>
        <span className="mt-[5px] flex items-center gap-[6px] whitespace-nowrap font-sans text-[7px] font-semibold leading-[1.1] tracking-[.1px] text-pg-navy">
          <strong className="text-[8px] tracking-[.8px]">IT SOLUTIONS</strong>
          <i aria-hidden="true" className="block h-3 w-px bg-pg-accent" />
          <span className="font-medium text-pg-muted">Design · Develop · Deliver</span>
        </span>
      </span>
      <span className="sr-only"> home</span>
    </a>
  );
}
