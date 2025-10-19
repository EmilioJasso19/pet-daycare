"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { PetCard } from "@/components/client";
import { DangerButton, PrimaryButton } from "@/components/server/";
import { Search, Plus, Filter } from "lucide-react";
import Image from "next/image";
import { api, logout, isAuthenticated, removeToken } from "@/lib/api";

type Pet = {
	id: number;
	owner_id: number;
	name: string;
	species: string;
	breed: string;
	sex: string;
	size: string;
	color: string;
	birth_date: string;
	weight_kg: number;
	sterilized: boolean;
	photo_path?: string;
	status: string;
	admission_date: string;
	last_visit_at?: string;
};

export default function Home() {
	const [searchTerm, setSearchTerm] = useState("");
	const [filterSpecies, setFilterSpecies] = useState<string>("all");
	const [pets, setPets] = useState<Pet[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const fetchPets = useCallback(async () => {
		try {
			setLoading(true);
			const data = await api.get("pets");
			setPets(data);
		} catch (err: any) {
			console.error("Error fetching pets:", err);
			if (err.message.includes("401")) {
				removeToken();
				window.location.href = "/login";
				return;
			}
			setError("Error al cargar las mascotas");
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		if (!isAuthenticated()) {
			window.location.href = "/login";
			return;
		}
	}, []);

	useEffect(() => {
		if (!isAuthenticated()) return;
		fetchPets();
	}, [fetchPets]);

	const handleLogout = async () => {
		await logout();
	};

	const handlePetDeleted = useCallback(() => {
		fetchPets();
	}, [fetchPets]);

	const uniqueSpecies = useMemo(() => {
		const species = pets.map((pet) => pet.species);
		return Array.from(new Set(species)).sort();
	}, [pets]);

	const filteredPets = useMemo(() => {
		return pets.filter((pet) => {
			const matchesSearch =
				pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
				pet.breed.toLowerCase().includes(searchTerm.toLowerCase());
			const matchesSpecies =
				filterSpecies === "all" ||
				pet.species.toLowerCase() === filterSpecies.toLowerCase();
			return matchesSearch && matchesSpecies;
		});
	}, [pets, searchTerm, filterSpecies]);

	if (loading) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
				<div className="text-center">
					<div className="text-6xl mb-4">🐾</div>
					<p className="text-xl text-gray-700">Cargando mascotas...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
				<div className="text-center">
					<div className="text-6xl mb-4">😿</div>
					<p className="text-xl text-gray-700">{error}</p>
					<button
						onClick={() => window.location.reload()}
						className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg"
					>
						Reintentar
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
			<header className="bg-white shadow-sm border-b border-gray-100">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
					<div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
						<div className="flex flex-col items-center md:flex-row md:items-center gap-3">
							<Image
								src="/img/doguito.svg"
								alt="Logo"
								width={40}
								height={40}
								className="object-contain"
							/>
							<div>
								<h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
									🐾 Guardería de Mascotas
								</h1>
								<p className="text-gray-600 mt-1">
									Cuidando a tus mejores amigos
								</p>
							</div>
						</div>
						<div className="flex items-center gap-4">
							<a href="/pets/create">
								<PrimaryButton>
									<Plus className="w-5 h-5" />
									<span>Agregar Mascota</span>
								</PrimaryButton>
							</a>
							<DangerButton onClick={handleLogout}>Cerrar Sesión</DangerButton>
						</div>
					</div>
				</div>
			</header>

			<main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
				<div className="mb-8 space-y-4">
					<div className="flex flex-col sm:flex-row gap-4">
						<div className="flex-1 relative">
							<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
							<input
								type="text"
								placeholder="Buscar por nombre o raza..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
							/>
						</div>

						<div className="relative">
							<Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
							<select
								value={filterSpecies}
								onChange={(e) => setFilterSpecies(e.target.value)}
								className="pl-10 pr-10 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white appearance-none cursor-pointer"
							>
								<option value="all">Todas las especies</option>
								{uniqueSpecies.map((species) => (
									<option key={species} value={species.toLowerCase()}>
										{species}
									</option>
								))}
							</select>
						</div>
					</div>
				</div>

				{filteredPets.length > 0 ? (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
						{filteredPets.map((pet) => (
							<PetCard
								key={pet.id}
								{...pet}
								onPetDeleted={handlePetDeleted}
							/>
						))}
					</div>
				) : (
					<div className="text-center py-16">
						<div className="text-6xl mb-4">🐾</div>
						<h3 className="text-xl font-semibold text-gray-700 mb-2">
							No se encontraron mascotas
						</h3>
						<p className="text-gray-500">
							{pets.length === 0
								? "No hay mascotas registradas"
								: "Intenta ajustar tus filtros de búsqueda"}
						</p>
					</div>
				)}
			</main>
		</div>
	);
}
