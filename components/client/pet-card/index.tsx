"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, Edit, Trash2, X, Weight, Ruler, Heart } from "lucide-react";
import { getPetPhotoUrl, calculateAge, statusColors } from "@/lib/utils";
import { api } from "@/lib/api";

interface PetCardProps {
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
	onPetDeleted?: () => void;
}

export const PetCard = ({
	id,
	name,
	species,
	breed,
	sex,
	size,
	color,
	birth_date,
	weight_kg,
	sterilized,
	photo_path,
	status,
	admission_date,
	last_visit_at,
	onPetDeleted,
}: PetCardProps) => {
	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [deleting, setDeleting] = useState(false);
	const photo = photo_path || "/products/toys/toy_1.jpg";

	const handleDelete = async () => {
		try {
			setDeleting(true);
			await api.delete(`pets/${id}`);
			setShowDeleteModal(false);
			
			if (onPetDeleted) {
				onPetDeleted();
			}
		} catch (error) {
			console.error("Error al eliminar:", error);
			alert("Error al eliminar la mascota");
		} finally {
			setDeleting(false);
		}
	};

	return (
		<>
			<div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 w-full max-w-sm">
				<div className="relative h-48 overflow-hidden bg-gradient-to-br from-blue-50 to-purple-50">
					<img
						src={getPetPhotoUrl(photo)}
						alt={`${name}'s photo`}
						className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
					/>
					<div className="absolute top-3 right-3">
						<span
							className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[status]}`}
						>
							{status}
						</span>
					</div>
				</div>

				<div className="p-4">
					<div className="mb-3">
						<h3 className="text-xl font-bold text-gray-800 mb-1">{name}</h3>
						<p className="text-sm text-gray-500">
							{breed} • {calculateAge(birth_date)}
						</p>
					</div>

					<div className="grid grid-cols-2 gap-2 mb-4">
						<div className="flex items-center text-sm text-gray-600">
							<span className="mr-1">🐾</span>
							<span>{species}</span>
						</div>
						<div className="flex items-center text-sm text-gray-600">
							<Weight className="w-3.5 h-3.5 mr-1" />
							<span>{weight_kg} kg</span>
						</div>
						<div className="flex items-center text-sm text-gray-600">
							<Ruler className="w-3.5 h-3.5 mr-1" />
							<span>{size}</span>
						</div>
						<div className="flex items-center text-sm text-gray-600">
							{sex === "Male" || sex === "Macho" ? "♂️" : "♀️"}
							<span className="ml-1">{sex}</span>
						</div>
					</div>

					{sterilized ? (
						<div className="flex items-center text-xs text-purple-600 bg-purple-50 rounded-lg px-2 py-1 mb-3 w-fit">
							<Heart className="w-3 h-3 mr-1" />
							<span>Esterilizado</span>
						</div>
					) : (
						<div className="flex items-center text-xs text-red-600 bg-red-50 rounded-lg px-2 py-1 mb-3 w-fit">
							<Heart className="w-3 h-3 mr-1" />
							<span>No Esterilizado</span>
						</div>
					)}

					<div className="flex gap-2 pt-3 border-t border-gray-100">
						<a
							href={`/pets/${id}/show`}
							className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
						>
							<Eye className="w-4 h-4" />
							<span>Ver</span>
						</a>
						<Link
							href={`/pets/${id}/edit`}
							className="flex items-center justify-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
						>
							<Edit className="w-4 h-4" />
						</Link>
						<button
							onClick={() => setShowDeleteModal(true)}
							className="flex items-center justify-center px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
						>
							<Trash2 className="w-4 h-4" />
						</button>
					</div>
				</div>
			</div>

			{showDeleteModal && (
				<div className="fixed inset-0 z-50 flex items-center justify-center">
					<div 
						className="absolute inset-0 backdrop-blur-[5px]"
						onClick={() => setShowDeleteModal(false)}
					/>
					
					<div className="relative bg-white rounded-2xl max-w-md w-full mx-4 p-6 shadow-2xl border border-gray-200">
						<button
							onClick={() => setShowDeleteModal(false)}
							className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors"
						>
							<X className="w-5 h-5" />
						</button>

						<div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
							<Trash2 className="w-6 h-6 text-red-600" />
						</div>

						<h3 className="text-xl font-bold text-gray-900 text-center mb-2">
							¿Eliminar mascota?
						</h3>

						<p className="text-gray-600 text-center mb-6">
							¿Estás seguro de que deseas eliminar a <strong className="text-gray-900">{name}</strong>?
							Esta acción no se puede deshacer.
						</p>

						<div className="flex gap-3">
							<button
								onClick={() => setShowDeleteModal(false)}
								disabled={deleting}
								className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
							>
								Cancelar
							</button>
							<button
								onClick={handleDelete}
								disabled={deleting}
								className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
							>
								{deleting ? (
									<>
										<div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
										Eliminando...
									</>
								) : (
									<>
										<Trash2 className="w-4 h-4" />
										Eliminar
									</>
								)}
							</button>
						</div>
					</div>
				</div>
			)}
		</>
	);
};