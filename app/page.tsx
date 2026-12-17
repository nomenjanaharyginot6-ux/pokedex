"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const API = "https://pokeapi.co/api/v2/pokemon";
const IMG = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";

type Pokemon = { id: string; name: string };
type Detail = {
    height: number;
    weight: number;
    types: { type: { name: string } }[];
};

export default function Home() {
    const [pokemons, setPokemons] = useState<Pokemon[]>([]);
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState<Pokemon | null>(null);
    const [detail, setDetail] = useState<Detail | null>(null);

    useEffect(() => {
        fetch(`${API}?limit=100`)
            .then((res) => res.json())
            .then((data) =>
                setPokemons(
                    data.results.map((p: { name: string; url: string }) => ({
                        id: p.url.split("/")[6],
                        name: p.name,
                    }))
                )
            )
            .catch(console.log);
    }, []);

    function openPokemon(pokemon: Pokemon) {
        setSelected(pokemon);
        setDetail(null);
        fetch(`${API}/${pokemon.id}`)
            .then((res) => res.json())
            .then(setDetail)
            .catch(console.log);
    }

    const filtered = pokemons.filter(
        (p) => p.name.includes(search.toLowerCase()) || p.id === search
    );

    return (
        <div className="container">
            <header className="header">
                <h1>Pokédex</h1>
                <p>Les 100 premiers pokémons, directement depuis PokéAPI</p>
            </header>

            <input
                className="search-bar"
                placeholder="Rechercher (nom ou numéro)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <div className="pokemon-grid">
                {filtered.map((pokemon) => (
                    <button
                        key={pokemon.id}
                        className="pokemon-card"
                        onClick={() => openPokemon(pokemon)}
                    >
                        <span className="pokemon-id">#{pokemon.id.padStart(3, "0")}</span>
                        <Image
                            src={`${IMG}${pokemon.id}.png`}
                            alt={pokemon.name}
                            width={96}
                            height={96}
                            className="pokemon-image"
                        />
                        <h3 className="pokemon-name">{pokemon.name}</h3>
                    </button>
                ))}
            </div>

            {selected && (
                <div className="modal-overlay" onClick={() => setSelected(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <Image
                            src={`${IMG}other/official-artwork/${selected.id}.png`}
                            alt={selected.name}
                            width={160}
                            height={160}
                        />
                        <h2 className="pokemon-name">{selected.name}</h2>
                        {detail ? (
                            <>
                                <p>Types : {detail.types.map((t) => t.type.name).join(", ")}</p>
                                <p>Taille : {detail.height / 10} m</p>
                                <p>Poids : {detail.weight / 10} kg</p>
                            </>
                        ) : (
                            <p>Chargement...</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}