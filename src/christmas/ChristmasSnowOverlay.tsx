const SNOWFLAKES = [
  { left: '6%', size: '5px', delay: '0s', duration: '13s', opacity: 0.45 },
  { left: '14%', size: '3px', delay: '-4s', duration: '16s', opacity: 0.35 },
  { left: '22%', size: '4px', delay: '-9s', duration: '14s', opacity: 0.4 },
  { left: '31%', size: '6px', delay: '-2s', duration: '18s', opacity: 0.32 },
  { left: '40%', size: '3px', delay: '-11s', duration: '15s', opacity: 0.42 },
  { left: '48%', size: '4px', delay: '-6s', duration: '17s', opacity: 0.38 },
  { left: '57%', size: '5px', delay: '-1s', duration: '14s', opacity: 0.4 },
  { left: '65%', size: '3px', delay: '-8s', duration: '19s', opacity: 0.34 },
  { left: '74%', size: '4px', delay: '-5s', duration: '15s', opacity: 0.44 },
  { left: '82%', size: '6px', delay: '-12s', duration: '18s', opacity: 0.3 },
  { left: '90%', size: '4px', delay: '-3s', duration: '14s', opacity: 0.4 },
  { left: '95%', size: '3px', delay: '-10s', duration: '16s', opacity: 0.35 },
] as const;

export function ChristmasSnowOverlay() {
  return (
    <div className="christmas-snow-layer" aria-hidden="true">
      {SNOWFLAKES.map((flake, index) => (
        <span
          key={index}
          className="christmas-snowflake"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            opacity: flake.opacity,
          }}
        />
      ))}
    </div>
  );
}
