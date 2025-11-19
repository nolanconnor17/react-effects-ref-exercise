import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import Card from "./Card";
import "./Deck.css";

const API_BASE_URL = "https://deckofcardsapi.com/api/deck";


function Deck() {
  const [deckInfo, setDeckInfo] = useState(null);
  const [cards, setCards] = useState([]);
  const [shuffling, setShuffling] = useState(false);
  const [isAutoDrawing, setIsAutoDrawing] = useState(false);
  
  
  const autoDrawInterval = useRef(null);

  // Load a new shuffled deck
  useEffect(() => {
    async function loadDeck() {
      const response = await axios.get(`${API_BASE_URL}/new/shuffle/`);
      setDeckInfo(response.data);
    }
    loadDeck();
  }, []);

  // Cleanup: clear the interval
  useEffect(() => {
    return () => {
      if (autoDrawInterval.current) {
        clearInterval(autoDrawInterval.current);
      }
    };
  }, []);

  // Draw one card from the deck
  async function drawCard() {
    if (!deckInfo) return;

    try {
      const response = await axios.get(
        `${API_BASE_URL}/${deckInfo.deck_id}/draw/`
      );

      // Check if deck is empty
      if (response.data.remaining === 0) {
        alert("Error: no cards remaining!");
        // Stop auto-drawing
        if (isAutoDrawing) {
          stopAutoDrawing();
        }
        return;
      }

      const card = response.data.cards[0];
      
      // Add the new card
      setCards(prevCards => [
        ...prevCards,
        {
          id: card.code,
          name: `${card.value} of ${card.suit}`,
          image: card.image
        }
      ]);

      // Update the remaining
      setDeckInfo(prevDeck => ({
        ...prevDeck,
        remaining: response.data.remaining
      }));
    } catch (error) {
      alert("Could not draw a card.");
    }
  }

  // Start auto-drawing cards (one per second)
  function startAutoDrawing() {
    setIsAutoDrawing(true);
    // Set up interval to draw a card every second
    autoDrawInterval.current = setInterval(drawCard, 1000);
  }

  // Stop auto-drawing cards
  function stopAutoDrawing() {
    setIsAutoDrawing(false);
    // Clear
    if (autoDrawInterval.current) {
      clearInterval(autoDrawInterval.current);
      autoDrawInterval.current = null;
    }
  }

  // Switching between starting and stopping auto
  function toggleAutoDrawing() {
    if (isAutoDrawing) {
      stopAutoDrawing();
    } else {
      startAutoDrawing();
    }
  }

  // Shuffle the deck
  async function shuffleDeck() {
    if (!deckInfo) return;

    setShuffling(true);

    // Stop auto if it's running
    if (isAutoDrawing) {
      stopAutoDrawing();
    }

    try {
      await axios.get(`${API_BASE_URL}/${deckInfo.deck_id}/shuffle/`);
      
      // Clear all cards
      setCards([]);
      
      // Reset remaining
      setDeckInfo(prevDeck => ({
        ...prevDeck,
        remaining: 52
      }));
    } catch (error) {
      alert("Could not shuffle the deck.");
    }

    setShuffling(false);
  }

  return (
    <div className="Deck">
      <h1 className="Deck-title">Card Dealer</h1>

      {deckInfo && (
        <div>
          <button
            className="Deck-button"
            onClick={toggleAutoDrawing}
            disabled={shuffling}
          >
            {isAutoDrawing ? "Stop Drawing" : "Start Drawing"}
          </button>
          <button
            className="Deck-button"
            onClick={shuffleDeck}
            disabled={shuffling}
          >
            {shuffling ? "Shuffling..." : "Shuffle Deck"}
          </button>
        </div>
      )}

      <div className="Deck-cardarea">
        {cards.map(card => (
          <Card key={card.id} name={card.name} image={card.image} />
        ))}
      </div>
    </div>
  );
}

export default Deck;
