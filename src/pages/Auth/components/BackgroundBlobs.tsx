export default function BackgroundBlobs() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-36 -top-40 h-[28rem] w-[28rem] rounded-full bg-blue-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-36 h-[30rem] w-[30rem] rounded-full bg-amber-50 blur-3xl"
      />
    </>
  );
}