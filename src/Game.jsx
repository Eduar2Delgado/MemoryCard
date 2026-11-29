import { useEffect, useState } from 'react';
import './game.css'

const CARD_COUNTS = {
  easy: 70,
  medium: 100,
  hard: 120,
};


function Game({ mode, onBack }){
    const [pokemons, setPokemons] = useState([]);

    useEffect(() => {
    async function fetchPokemons() {
      const cantidad = CARD_COUNTS[mode] || 6;
      const randomOffset = Math.floor(Math.random() * 150);
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${cantidad}&offset=${randomOffset}`);
      const data = await response.json();
      setPokemons(data.results);
    }

    fetchPokemons();
    }, [mode]);

    console.log(pokemons);

    return(
        <>
        <section className='container'>
            <button type='button' onClick={onBack}>Volver al menú</button>
            <div className='card-grid'>
                
            </div>
        </section>
        </>
    )

}

export default Game
