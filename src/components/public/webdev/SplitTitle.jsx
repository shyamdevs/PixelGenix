export default function SplitTitle({ lines }) {
  return lines.map((line, row) => (
    <span className="lw-line" key={row} aria-hidden="true">
      {Array.from(line, (char, index) => (
        <span
          className="lw-cw"
          key={index}
          style={{ "--i": index + row * 5 }}
          onPointerEnter={(event) => {
            if (
              char === " " ||
              matchMedia("(prefers-reduced-motion: reduce)").matches
            )
              return;
            const reel = event.currentTarget.querySelector(".lw-r");
            if (!reel.getAnimations().length) {
              reel.animate(
                [
                  { transform: "translateY(0)" },
                  { transform: "translateY(-120%)" },
                ],
                { duration: 530, easing: "cubic-bezier(.3,0,.15,1)" },
              );
            }
          }}
        >
          <span className="lw-c">
            <span className="lw-r">
              {char}
              <i>{char}</i>
            </span>
          </span>
        </span>
      ))}
    </span>
  ));
}
