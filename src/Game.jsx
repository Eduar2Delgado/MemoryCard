import { useEffect, useState } from 'react';
import './Game.css'
import './PokeballLoader.css'

const CARD_COUNTS = {
  easy: 70,
  medium: 100,
  hard: 120,
};


function getNextRoundCards(allPokemons, clickedIds) {
  // Separamos los disponibles de los ya clicados
  const unclicked = allPokemons.filter((p) => !clickedIds.includes(p.id));
  const clicked = allPokemons.filter((p) => clickedIds.includes(p.id));

  // Si ya no quedan sin clicar, el jugador ganó
  if (unclicked.length === 0) return [];

  // Mezclamos ambos grupos al azar
  const shuffledUnclicked = [...unclicked].sort(() => Math.random() - 0.5);
  const shuffledClicked = [...clicked].sort(() => Math.random() - 0.5);

  let roundSelection = [];

  if (shuffledClicked.length === 0) {
    // Ronda 1: 3 cartas nuevas
    roundSelection = shuffledUnclicked.slice(0, 3);
  } else if (shuffledUnclicked.length === 1) {
    // Última ronda (solo queda 1 nuevo): 1 nuevo + 2 ya clicados
    roundSelection = [shuffledUnclicked[0], ...shuffledClicked.slice(0, 2)];
  } else {
    // Ronda normal: 2 nuevos + 1 ya clicado
    roundSelection = [...shuffledUnclicked.slice(0, 2), shuffledClicked[0]];
  }

  // Barajamos las 3 cartas elegidas para que cambien de orden visual
  return roundSelection.sort(() => Math.random() - 0.5);
}

function Game({ mode, onBack, onUpdateBestScore }){

  const [allPokemons, setAllPokemons] = useState([]);
  const [visiblePokemons, setVisiblePokemons] = useState([]);
  const [clickedIds, setClickedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true); 

  useEffect(() => {
    let ignore = false;

    async function fetchPokemons() {
      setIsLoading(true);
      try {
        const cantidad = CARD_COUNTS[mode] || 6;
        const randomOffset = Math.floor(Math.random() * 150);
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${cantidad}&offset=${randomOffset}`);
        const data = await response.json();

        const formattedPokemons = data.results.map((pokemon) => {
          const id = pokemon.url.split('/').filter(Boolean).pop();
          return {
            id,
            name: pokemon.name,
            image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
          };
        });

        if (!ignore) {
          setAllPokemons(formattedPokemons);
          setVisiblePokemons(getNextRoundCards(formattedPokemons, []));
        }
      } catch (error) {
        if (!ignore) {
          console.error('Error al cargar los Pokémon:', error);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    fetchPokemons();

    return () => {
      ignore = true;
    };
  }, [mode]);

const handleCardClick = (id) =>
{
  if(clickedIds.includes(id))
  {
    alert("¡Perdiste! Ya habías elegido este Pokémon.");
    setClickedIds([]);
    onUpdateBestScore(clickedIds.length);
    onBack();
    return;
  }

  const updatedClicked = [...clickedIds, id];
  setClickedIds(updatedClicked);

  setVisiblePokemons(getNextRoundCards(allPokemons, updatedClicked));
};


    if (isLoading) {
      return (
        <div className="loader-container">
          <div className="pokeball"></div>
          <p className="loader-text">Buscando Pokémon salvajes...</p>
        </div>
      );
    }
    return(
        <>
        <header className='gameHeader'>
        <div className='actions'>
            <button type='button' className='btnSelectedMode' onClick={onBack}>Menú</button>
        </div>
        <div className='gameStatus'>
            <div className='record'>
              <div className='gridModes'>
                <p>Your Score</p>
              </div>
              <div className='gridModes points'>
                <p>{clickedIds.length}</p>
              </div>
            </div>
            <div className='record'>
              <div className='gridModes'>
                <p>Characters Left</p>
              </div>
              <div className='gridModes points'>
                <p>{clickedIds.length}/{allPokemons.length}</p>
              </div>
            </div>
        </div>
        </header>

        <section className='gameContainer'>
            <div className='card-grid'>
            {visiblePokemons.map((pokemon) => (
                <div key={pokemon.id} 
                className='card' 
                onClick={() => handleCardClick(pokemon.id)}>
                  <img src={pokemon.image} alt={pokemon.name} />
                  <p>{pokemon.name}</p>
                </div>
              ))}
            </div>
        </section>
        </>
    )

}

export default Game
