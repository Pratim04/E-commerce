import React from "react";

const colors = {
  Bestseller: "bg-brand-bestsellerBg border-brand-bestsellerBorder text-brand-gold",
  New:        "bg-brand-newBg border-brand-newBorder text-brand-btn",
  Limited:    "bg-[#2C1F30] border-[#4A2E52] text-[#9B59B6]",
  Trending:   "bg-brand-trendingBg border-brand-trendingBorder text-brand-success",
};

export default function BadgePill({ text }) {
  const c = colors[text] || colors.New;
  return (
    <span
      className={`text-[9px] font-bold tracking-[0.1em] px-[7px] py-0.5 rounded-[3px] border uppercase font-body ${c}`}
    >
      {text}
    </span>
  );
}