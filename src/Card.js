import React, { useState } from "react";
import "./Card.css";

function Card({ name, image }) {
  // Random values are calculated once using the function form of useState
  const [rotation] = useState(() => Math.random() * 90 - 45);
  const [xOffset] = useState(() => Math.random() * 40 - 20);
  const [yOffset] = useState(() => Math.random() * 40 - 20);

  const cardStyle = {
    transform: `translate(${xOffset}px, ${yOffset}px) rotate(${rotation}deg)`
  };

  return <img className="Card" alt={name} src={image} style={cardStyle} />;
}

export default Card;
