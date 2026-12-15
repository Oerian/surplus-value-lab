import { play } from "./sound";
import { useEffect, useRef } from "react";
import type { Turn } from "./engine/city";
const tau = 2 * Math.PI;
// Interpolate a motor's angular speed without restarting the animation on every slider input.
export function useMotor(r: Turn, paused: boolean, sound: boolean) {
  const audible = useRef(sound);
  audible.current = sound;
  const svg = useRef<SVGSVGElement>(null);
  const target = useRef(1);
  target.current = r.stopped
    ? 0
    : 1 /
      (2.5 -
        r.policy.equipment * 0.016 +
        (r.event?.title === "窑炉检修" ? 0.8 : 0));
  const state = useRef({ phase: 0.25, rate: target.current });
  useEffect(() => {
    const node = svg.current!;
    const wheels = node.querySelectorAll<SVGGElement>(".spin");
    const line = node.querySelector<SVGGElement>(".carry")!;
    const stations = [...node.querySelectorAll<SVGGElement>(".station")].map(
      (g) => ({
        piston: g.querySelector<SVGGElement>(".press")!,
        pin: g.querySelector<SVGCircleElement>(".pin")!,
        rod: g.querySelector<SVGLineElement>(".rod")!,
        form: g.querySelector<SVGGElement>(".form")!,
        flash: g.querySelector<SVGGElement>(".impact")!,
      }),
    );
    let id = 0,
      time = performance.now();
    function frame(now: number) {
      const dt = Math.min(0.05, (now - time) / 1000);
      time = now;
      const s = state.current;
      s.rate += (target.current - s.rate) * (1 - Math.exp(-dt * 6));
      const previous = s.phase;
      if (!paused) s.phase = (s.phase + dt * s.rate) % 1;
      const u = s.phase;
      if (
        audible.current &&
        previous < 0.63 &&
        u >= 0.63 &&
        !document.hidden &&
        (!document.querySelector("dialog[open]") ||
          node.closest("dialog[open]"))
      )
        play("press");
      // The belt indexes by one cup while the ram is clear of the die.
      const f = Math.min(1, Math.max(0, (u - 0.02) / 0.38));
      line.setAttribute(
        "transform",
        "translate(" + 54 * f * f * (3 - 2 * f) + " 0)",
      );
      wheels.forEach((w, i) =>
        w.setAttribute(
          "transform",
          "rotate(" + 360 * (u - (i === 2 ? 0.12 : 0)) + ")",
        ),
      );
      stations.forEach(({ pin, piston, rod, form, flash }, i) => {
        const p = (u + 1 - 0.12 * i) % 1,
          ang = (p - 0.63) * tau;
        const x = -20 - 12 * Math.sin(ang),
          y = 75 + 12 * Math.cos(ang);
        const travel = 12 * (1 + Math.cos(ang));
        pin.setAttribute("cx", String(x));
        pin.setAttribute("cy", String(y));
        rod.setAttribute("x1", String(x));
        rod.setAttribute("y1", String(y));
        rod.setAttribute("y2", String(91 + travel));
        piston.setAttribute("transform", "translate(0 " + travel + ")");
        // 真实冲压工艺：下压前为平铁片坯料，冲压下止点(0.63)成型，回程露出完整杯坯并在进料段送出
        let sx = 1,
          sy = 0.22,
          tx = 0,
          op = 1;
        if (p < 0.08) {
          // 刚成型的杯子随传送带向右送出，新铁片进料
          tx = (p / 0.08) * 18;
          sy = 1;
          op = Math.max(0, 1 - p / 0.08);
        } else if (p < 0.56) {
          // 新金属薄片平滑送入模腔并定位等待冲压
          const feedIn = Math.min(1, (p - 0.08) / 0.18);
          tx = -16 * (1 - feedIn);
          sy = 0.2;
          op = feedIn;
        } else if (p < 0.66) {
          // 冲头下压合模拉深成型
          const t = (p - 0.56) / 0.1;
          sy = 0.2 + 0.8 * t;
          op = 1;
        } else {
          // 冲头回升，露出刚成型的完整搪瓷杯坯
          sy = 1;
          op = 1;
        }
        form.setAttribute(
          "transform",
          `translate(${tx.toFixed(1)} 136)scale(${sx} ${sy.toFixed(2)})`,
        );
        form.style.opacity = op.toFixed(2);
        flash.style.opacity = String(Math.max(0, 1 - Math.abs(p - 0.637) * 26));
      });
      if (!paused) id = requestAnimationFrame(frame);
    }
    frame(time);
    return () => cancelAnimationFrame(id);
  }, [paused]);
  return svg;
}
export function Linkage() {
  return (
    <>
      <path d="M5 64V99M21 64V99" stroke="#121212" strokeWidth="4" />
      <path d="M-42 115h13v20h-13z" stroke="#161616" fill="#f4f1ea" />
      <circle className="signal" cx="-35" cy="121" r="3" fill="#C8232C" />
      <path d="M-38 129h6" stroke="#1a1a1a" strokeWidth="2" />
      <g className="form">
        <path
          d="M2 0H23L26 -21H0Z"
          fill="#f4f1ea"
          stroke="#181818"
          strokeWidth="2"
        />
        <path d="M0 -20h26" stroke="#c8232c" strokeWidth="3" />
      </g>
      <g className="impact" stroke="#c48b28" strokeWidth="2">
        <path d="M32 132l9 -4M30 129l5 -8M-7 132l-6 -3M-4 130l-3 -7" />
      </g>
      <line
        className="rod"
        x2="13"
        y2="90"
        stroke="#c48b28"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle
        className="pin"
        r="4"
        fill="#f4f1ea"
        stroke="#1a1a1a"
        strokeWidth="2"
      />
      <path d="M-20 155H27M-20 178H27" stroke="#f4f1ea" opacity=".5" />
      {[-18, 0, 18].map((x) => (
        <circle key={x} cx={x} cy="168" r="2" fill="#f4f1ea" />
      ))}
    </>
  );
}
export function HarborRig({
  backlog,
  over = false,
}: {
  backlog: number;
  over?: boolean;
}) {
  const height = Math.min(2, Math.floor((backlog + 2) / 5)),
    drop = 128 - height * 25;
  return (
    <g
      style={
        {
          "--lift": drop + "px",
          "--cable": (drop - 62) / 100,
        } as React.CSSProperties
      }
    >
      <circle
        className={over ? "portLamp alert" : "portLamp"}
        cx="374"
        cy="54"
        r="3.5"
        fill={over ? "#c8232c" : "#c48b28"}
        stroke="#1a1a1a"
        strokeWidth="1.2"
      />
      <g className="carriage">
        <rect
          x="-14"
          y="39"
          width="28"
          height="12"
          fill="#c8232c"
          stroke="#1a1a1a"
          strokeWidth="2"
        />
        <circle cx="-8" cy="42" r="3" />
        <circle cx="8" cy="42" r="3" />
        <g className="cable" stroke="#1a1a1a" strokeWidth="2">
          <path d="M-5 49V149M5 49V149" />
        </g>
        <g className="hook">
          <path
            d="M-15 0L0 -13L15 0"
            fill="none"
            stroke="#1a1a1a"
            strokeWidth="2"
          />
          <circle cy="-13" r="4" />
          <g className="rigCargo" stroke="#1a1a1a" strokeWidth="2">
            <path fill={over ? "#c8232c" : "#c48b28"} d="M-15 0H15V24H-15Z" />
            <path d="M-14 0L14 24M-14 24L14 0M-15 4H15M-15 20H15" />
            <path stroke="#f4f1ea" strokeWidth="5" d="M-7 12H7" />
          </g>
        </g>
      </g>
    </g>
  );
}
