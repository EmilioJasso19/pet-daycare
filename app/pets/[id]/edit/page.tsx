"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { getPetPhotoUrl } from "@/lib/utils";
import { ArrowLeft, Save } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { InputLabel, InputError, GeneralError, DangerButton, PrimaryButton } from "@/components/server/";
import TextInput from "@/components/server/TextInput";
import { use } from "react";

type PetFormData = {
	name: string;
	species: string;
	breed: string;
	sex: string;
	size: string;
	color: string;
	birth_date: string;
	weight_kg: string;
	sterilized: boolean;
	status: string;
	admission_date: string;
	owner_id: string;
};

export default function EditPetForm({ params }: { params: Promise<{ id: string }> }) {
	const { id } = use(params);
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	const [fetchLoading, setFetchLoading] = useState(true);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [generalError, setGeneralError] = useState<string | null>(null);
	const [owners, setOwners] = useState<{ id: string; name: string }[]>([]);
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [currentPhoto, setCurrentPhoto] = useState<string | null>(null);

	const [formData, setFormData] = useState<PetFormData>({
		name: "",
		species: "",
		breed: "",
		sex: "",
		size: "",
		color: "",
		birth_date: "",
		weight_kg: "",
		sterilized: false,
		status: "active",
		admission_date: new Date().toISOString().split("T")[0],
		owner_id: "",
	});

	useEffect(() => {
		const fetchData = async () => {
			try {
				setFetchLoading(true);
				const ownersResponse = await api.get("owners");
				setOwners(ownersResponse.owners);
				const petResponse = await api.get(`pets/${id}`);
				
				setFormData({
					name: petResponse.name || "",
					species: petResponse.species || "",
					breed: petResponse.breed || "",
					sex: petResponse.sex || "",
					size: petResponse.size || "",
					color: petResponse.color || "",
					birth_date: petResponse.birth_date || "",
					weight_kg: petResponse.weight_kg?.toString() || "",
					sterilized: petResponse.sterilized || false,
					status: petResponse.status || "Healthy",
					admission_date: petResponse.admission_date || new Date().toISOString().split("T")[0],
					owner_id: petResponse.owner_id?.toString() || "",
				});

				if (petResponse.photo_path) {
					setCurrentPhoto(getPetPhotoUrl(petResponse.photo_path));
				}

			} catch (error: any) {
				console.error('Error cargando datos:', error);
				setGeneralError(error.message || 'Error al cargar los datos de la mascota');
			} finally {
				setFetchLoading(false);
			}
		};

		fetchData();
	}, [id]);

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
		>
	) => {
		const { name, value, type } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]:
				type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
		}));

		if (errors[name]) {
			setErrors((prev) => ({ ...prev, [name]: "" }));
		}
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0] || null;
		setSelectedFile(file);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setErrors({});
		setGeneralError(null);

		try {
			const formDataToSend = new FormData();
			
			formDataToSend.append('name', formData.name);
			formDataToSend.append('species', formData.species);
			formDataToSend.append('breed', formData.breed);
			formDataToSend.append('sex', formData.sex);
			formDataToSend.append('size', formData.size);
			formDataToSend.append('color', formData.color);
			formDataToSend.append('birth_date', formData.birth_date);
			formDataToSend.append('weight_kg', (parseFloat(formData.weight_kg) || 0).toString());
			formDataToSend.append('sterilized', formData.sterilized ? '1' : '0');
			formDataToSend.append('status', formData.status);
			formDataToSend.append('admission_date', formData.admission_date);
			formDataToSend.append('owner_id', formData.owner_id);
			formDataToSend.append('_method', 'PUT');

			if (selectedFile) {
				formDataToSend.append('photo_path', selectedFile);
			}

			const response = await fetch(`http://localhost:8000/api/pets/${id}`, {
				method: 'POST',
				headers: {
					'Accept': 'application/json',
					'Authorization': `Bearer ${localStorage.getItem('token')}`,
				},
				body: formDataToSend,
			});

			if (!response.ok) {
				const errorText = await response.text();
				throw new Error(`Error ${response.status}: ${errorText}`);
			}

			const result = await response.json();
			router.push(`/pets/${id}/show`);
		} catch (err: any) {
			console.error("Error completo:", err);
			if (err.message && err.message.includes("Error 422")) {
				try {
					const errorData = JSON.parse(err.message.replace("Error 422: ", ""));
					if (errorData.errors) {
						setErrors(errorData.errors);
					} else {
						setGeneralError("Error de validación en los datos");
					}
				} catch {
					setGeneralError(err.message || "Error al actualizar la mascota");
				}
			} else {
				setGeneralError(err.message || "Error al actualizar la mascota");
			}
		} finally {
			setLoading(false);
		}
	};

	if (fetchLoading) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
				<div className="text-center">
					<div className="text-6xl mb-4">🐾</div>
					<p className="text-xl text-gray-700">Cargando mascota...</p>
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
						<div className="flex gap-4 justify-center md:justify-end">
							<Link
								href={`/pets/${id}/show`}
							>
								<PrimaryButton>
                                    <ArrowLeft className="w-5 h-5" />
								    <span>Ver Mascota</span>
                                </PrimaryButton>
							</Link>
							<Link
								href="/"
							>
								<DangerButton>
                                    <span>Cancelar</span>
								</DangerButton>
							</Link>
						</div>
					</div>
				</div>
			</header>

			<main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
				<div className="bg-white p-4 shadow-sm border border-gray-200 sm:rounded-lg sm:p-8">
					<header className="mb-6">
						<h2 className="text-2xl font-bold text-gray-900">
							Editar Mascota: {formData.name}
						</h2>
						<p className="mt-1 text-sm text-gray-600">
							Actualice los datos de la mascota.
						</p>
					</header>

					{generalError && <GeneralError message={generalError} />}

					<form onSubmit={handleSubmit} className="space-y-6">
						<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
							<div className="space-y-6">
								<div className="bg-gray-50 p-4 rounded-lg">
									<h3 className="text-lg font-medium text-gray-900 mb-4">
										Información Básica
									</h3>

									<div className="space-y-4">
										<div>
											<InputLabel htmlFor="name" value="Nombre" required />
											<TextInput
												id="name"
												name="name"
												value={formData.name}
												onChange={handleChange}
												required
												className="w-full"
												placeholder="Nombre de la mascota"
											/>
											<InputError message={errors.name} className="mt-2" />
										</div>

										<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
											<div>
												<InputLabel
													htmlFor="species"
													value="Especie"
													required
												/>
												<select
													id="species"
													name="species"
													value={formData.species}
													onChange={handleChange}
													required
													className="mt-1 block w-full bg-white text-gray-900 border border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 py-3 px-4"
												>
													<option value="">Seleccionar especie</option>
													<option value="dog">Perro</option>
													<option value="cat">Gato</option>
													<option value="bird">Ave</option>
													<option value="reptile">Reptil</option>
													<option value="rodent">Roedor</option>
													<option value="other">Otro</option>
												</select>
												<InputError message={errors.species} className="mt-2" />
											</div>

											<div>
												<InputLabel htmlFor="breed" value="Raza" required />
												<TextInput
													id="breed"
													name="breed"
													value={formData.breed}
													onChange={handleChange}
													required
													className="w-full"
													placeholder="Raza de la mascota"
												/>
												<InputError message={errors.breed} className="mt-2" />
											</div>
										</div>

										<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
											<div>
												<InputLabel htmlFor="sex" value="Sexo" required />
												<select
													id="sex"
													name="sex"
													value={formData.sex}
													onChange={handleChange}
													required
													className="mt-1 block w-full bg-white text-gray-900 border border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 py-3 px-4"
												>
													<option value="">Seleccionar sexo</option>
													<option value="male">Macho</option>
													<option value="female">Hembra</option>
													<option value="unknown">Desconocido</option>
												</select>
												<InputError message={errors.sex} className="mt-2" />
											</div>

											<div>
												<InputLabel htmlFor="size" value="Tamaño" required />
												<select
													id="size"
													name="size"
													value={formData.size}
													onChange={handleChange}
													required
													className="mt-1 block w-full bg-white text-gray-900 border border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 py-3 px-4"
												>
													<option value="">Seleccionar tamaño</option>
													<option value="toy">Muy pequeño</option>
													<option value="small">Pequeño</option>
													<option value="medium">Mediano</option>
													<option value="large">Grande</option>
													<option value="giant">Muy grande</option>
												</select>
												<InputError message={errors.size} className="mt-2" />
											</div>
										</div>

										<div>
											<InputLabel htmlFor="color" value="Color" required />
											<TextInput
												id="color"
												name="color"
												value={formData.color}
												onChange={handleChange}
												required
												className="w-full"
												placeholder="Color de la mascota"
											/>
											<InputError message={errors.color} className="mt-2" />
										</div>
									</div>
								</div>

								<div className="bg-gray-50 p-4 rounded-lg">
									<h3 className="text-lg font-medium text-gray-900 mb-4">
										Información Médica
									</h3>

									<div className="space-y-4">
										<div>
											<InputLabel
												htmlFor="weight_kg"
												value="Peso (kg)"
												required
											/>
											<TextInput
												id="weight_kg"
												name="weight_kg"
												type="number"
												value={formData.weight_kg}
												onChange={handleChange}
												required
												step="0.1"
												min="0"
												className="w-full"
												placeholder="0.0"
											/>
											<InputError message={errors.weight_kg} className="mt-2" />
										</div>

										<div>
											<InputLabel
												htmlFor="status"
												value="Estado"
												required
											/>
											<select
												id="status"
												name="status"
												value={formData.status}
												onChange={handleChange}
												required
												className="mt-1 block w-full bg-white text-gray-900 border border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 py-3 px-4"
											>
												<option value="active">Activo</option>
												<option value="inactive">Inactivo</option>
												<option value="banned">Baneado</option>
											</select>
											<InputError message={errors.status} className="mt-2" />
										</div>

										<div className="flex items-center">
											<input
												type="checkbox"
												id="sterilized"
												name="sterilized"
												checked={formData.sterilized}
												onChange={handleChange}
												className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
											/>
											<InputLabel
												htmlFor="sterilized"
												value="Esterilizado/Castrado"
												className="ml-2"
											/>
										</div>
										<InputError message={errors.sterilized} className="mt-2" />
									</div>
								</div>
							</div>

							<div className="space-y-6">
								<div className="bg-gray-50 p-4 rounded-lg">
									<h3 className="text-lg font-medium text-gray-900 mb-4">
										Fechas Importantes
									</h3>

									<div className="space-y-4">
										<div>
											<InputLabel
												htmlFor="birth_date"
												value="Fecha de nacimiento"
											/>
											<TextInput
												id="birth_date"
												name="birth_date"
												type="date"
												value={formData.birth_date}
												onChange={handleChange}
												className="w-full"
											/>
											<InputError
												message={errors.birth_date}
												className="mt-2"
											/>
										</div>

										<div>
											<InputLabel
												htmlFor="admission_date"
												value="Fecha de ingreso"
												required
											/>
											<TextInput
												id="admission_date"
												name="admission_date"
												type="date"
												value={formData.admission_date}
												onChange={handleChange}
												required
												className="w-full"
											/>
											<InputError
												message={errors.admission_date}
												className="mt-2"
											/>
										</div>
									</div>
								</div>

								<div className="bg-gray-50 p-4 rounded-lg">
									<h3 className="text-lg font-medium text-gray-900 mb-4">
										Información Adicional
									</h3>

									<div className="space-y-4">
										<div>
											<InputLabel htmlFor="owner_id" value="Dueño" required />
											<select
												id="owner_id"
												name="owner_id"
												value={formData.owner_id || ""}
												onChange={handleChange}
												required
												className="mt-1 block w-full bg-white text-gray-900 border border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 py-3 px-4"
											>
												<option value="">Seleccionar dueño</option>
												{owners.map((owner) => (
													<option key={owner.id} value={owner.id}>
														{owner.name}
													</option>
												))}
											</select>
											<InputError message={errors.owner_id} className="mt-2" />
										</div>

										<div>
											<InputLabel
												htmlFor="photo_path"
												value="Foto de la mascota"
											/>
											
											{currentPhoto && (
												<div className="mb-4">
													<p className="text-sm text-gray-600 mb-2">Foto actual:</p>
													<div className="relative w-32 h-32 rounded-lg overflow-hidden border">
														<img
															src={currentPhoto}
															alt="Foto actual"
															className="object-cover"
															onError={(e) => {
																e.currentTarget.src = '/img/default-pet.jpg';
															}}
														/>
													</div>
												</div>
											)}

											<input
												type="file"
												id="photo_path"
												name="photo_path"
												accept="image/*"
												onChange={handleFileChange}
												className="w-full p-2 sm:p-3 border rounded text-sm"
											/>
											{selectedFile && (
												<p className="text-sm text-green-600 mt-1">
													Nuevo archivo seleccionado: {selectedFile.name}
												</p>
											)}
											<p className="text-xs text-gray-500 mt-1">
												PNG, JPG, JPEG, GIF hasta 10MB
											</p>
											<InputError message={errors.photo_path} className="mt-2" />
										</div>
									</div>
								</div>
							</div>
						</div>

						<div className="flex flex-col sm:flex-row justify-end gap-4 pt-6 border-t border-gray-200">
							<Link
								href={`/pets/${id}/show`}
								className="inline-flex justify-center items-center px-6 py-3 border border-gray-300 shadow-sm text-base font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all"
							>
								Cancelar
							</Link>
							<PrimaryButton
								type="submit"
								disabled={loading}
							>
								{loading ? (
									<>
										<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
										Actualizando mascota...
									</>
								) : (
									<>
										<Save className="w-5 h-5 mr-2" />
										Actualizar Mascota
									</>
								)}
							</PrimaryButton>
						</div>
					</form>
				</div>
			</main>
		</div>
	);
}