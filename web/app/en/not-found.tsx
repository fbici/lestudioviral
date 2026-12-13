import Link from "next/link";
export default function EnglishNotFound() {
  return (
    <main className="lux-not-found" id="content">
      <div className="lux-not-found__frame">
        <p className="lux-eyebrow">LE STUDIO VIRAL / PAGE NOT FOUND</p>
        <b className="lux-not-found__code">404</b>
        <div className="lux-not-found__art" aria-hidden="true" />
        <h1>This page got lost in the void.</h1>
        <p>The link may have changed. Let’s find another way.</p>
        <Link className="lux-button" href="/en">
          Back to home ↗
        </Link>
      </div>
    </main>
  );
}
