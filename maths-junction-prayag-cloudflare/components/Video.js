"use client";
import { useState } from "react";
import { ytId } from "@/lib/util";

// Shows only a picture first; the heavy YouTube player loads after a tap (saves data on phones).
export default function Video({ url, title, meta }) {
  const [on, setOn] = useState(false);
  const id = ytId(url);
  return (
    <div className="vcard">
      {!id ? (
        <a className="ch" href={url} target="_blank" rel="noopener noreferrer">▶ Open on YouTube</a>
      ) : on ? (
        <iframe className="video" title={title} allowFullScreen allow="autoplay; encrypted-media; picture-in-picture"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} />
      ) : (
        <button className="video" aria-label={`Play ${title}`} onClick={() => setOn(true)}
          style={{ backgroundImage: `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)` }}><span>▶</span></button>
      )}
      <p>{title}</p>
      {meta && <small>{meta}</small>}
    </div>
  );
}
