import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import MainHeader from "../components/MainHeader";
/*
  Home.jsx
  Page d’accueil premium dark mode pour Beatstore
  Dev style: clean, scalable, production-ready
*/

const beatsMock = [
  {
    id: 1,
    title: "Midnight Trap",
    genre: "Trap",
    bpm: 140,
    image:
      "https://images.unsplash.com/photo-1511379938547-c1f69419868d",
  },
  {
    id: 2,
    title: "Soul Vibes",
    genre: "R&B",
    bpm: 92,
    image:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f",
  },
  {
    id: 3,
    title: "Drill Energy",
    genre: "Drill",
    bpm: 145,
    image:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4",
  },
];

export default function Home() {
  return (
    <MainHeader/>
  );
}